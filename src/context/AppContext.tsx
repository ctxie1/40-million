import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  AppState,
  AvatarIconId,
  ChatChannel,
  ChatMessage,
  ChatMessageReply,
  CheckinScene,
  CourseMilestone,
  CourseSettings,
  CustomAvatarItem,
  GroupReviewSubmission,
  GroupRosterItem,
  ReceivedPayload,
  ScreenId,
  StudentAccountProfile,
  UserRole,
} from '../types';
import { ALIAS_RANDOM_POOL, INITIAL_STATE, MIDTERM_ISSUE_OPTIONS } from '../data/seedData';

const STORAGE_KEY = 'cocalm_app_state_v1';
const TAB_ACCOUNT_KEY = 'cocalm_tab_account_id';
const TAB_ROLE_KEY = 'cocalm_tab_role';
const SYNC_CHANNEL_NAME = 'cocalm_sync_v1';
const MAX_ACCOUNTS_PER_GROUP = 4;

export interface MatchingResult {
  groupId: string;
  groupLabel: string;
  groupTopic: string;
  members: string[];
  peerAliases: string[];
  isReassigned: boolean;
}

interface NavigateOptions {
  scene?: CheckinScene;
  channel?: ChatChannel;
  backTo?: ScreenId;
}

interface AppContextValue {
  state: AppState;
  currentScreen: ScreenId;
  checkinInitialScene: CheckinScene;
  chatInitialChannel: ChatChannel;
  backTarget: ScreenId;
  receivedPayload: ReceivedPayload | null;
  assignedGroup: GroupRosterItem | null;
  assignedGroupPeers: StudentAccountProfile[];
  savedStudentAccounts: StudentAccountProfile[];
  navigate: (screen: ScreenId, options?: NavigateOptions) => void;
  showReceived: (payload: ReceivedPayload) => void;
  loginAs: (role: UserRole, studentName?: string, accountId?: string) => void;
  switchStudentAccount: (accountId: string) => void;
  updateStudentName: (studentName: string) => void;
  saveAlias: (
    alias: string,
    avatarIcon: AvatarIconId,
    options?: {
      studentName?: string;
      avatarImage?: string | null;
      customAvatars?: CustomAvatarItem[];
    }
  ) => void;
  addCheckin: (entry: {
    scene: CheckinScene;
    score: number;
    feelings: string[];
    note: string;
  }) => void;
  submitSelPreference: (pref: {
    topic: string;
    timeCommitment: string;
    roles: string[];
  }) => MatchingResult;
  toggleTaskClaim: (taskId: string) => void;
  toggleBusyDay: (monthKey: string, day: number) => void;
  scheduleCalendarTask: (monthKey: string, day: number, weekday: string, title: string) => void;
  sendChatMessage: (
    channel: ChatChannel,
    text: string,
    asRole?: 'student' | 'teacher',
    replyTo?: ChatMessageReply
  ) => void;
  submitHelpRequest: (issues: string[], supportTitle: string, detail: string) => void;
  submitMidtermSurvey: (score: number, selectedIssues: string[], note: string) => void;
  submitGroupReview: (review: Omit<GroupReviewSubmission, 'submittedAt'>) => void;
  applyHelpRequest: (requestId: string) => void;
  nudgeGroup: (groupId: string) => void;
  addMilestone: (milestone: Omit<CourseMilestone, 'id' | 'shortDate' | 'tag'>) => void;
  removeMilestone: (id: string) => void;
  publishSchedule: () => void;
  updateCourseSettings: (partial: Partial<CourseSettings>) => void;
  publishRules: (settings: Partial<CourseSettings>) => void;
  toggleThemeEnabled: (themeId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function normalizeAccountId(rawAccount?: string, rawNickname?: string): string {
  const acc = rawAccount?.trim().toLowerCase();
  if (acc) return acc;
  const nick = rawNickname?.trim().toLowerCase();
  if (nick) return `local:${nick}`;
  return 'student-guest';
}

function pickInitialAlias(existingAccounts: Record<string, StudentAccountProfile>): string {
  const used = new Set(Object.values(existingAccounts).map((a) => a.alias));
  const available = ALIAS_RANDOM_POOL.filter((item) => !used.has(item));
  const pool = available.length > 0 ? available : ALIAS_RANDOM_POOL;
  return pool[Math.floor(Math.random() * pool.length)] || '奶油小羊 #04';
}

function loadTabAccountId(): string {
  try {
    return sessionStorage.getItem(TAB_ACCOUNT_KEY) || '';
  } catch {
    return '';
  }
}

function saveTabSession(accountId: string, role: UserRole) {
  try {
    sessionStorage.setItem(TAB_ACCOUNT_KEY, accountId);
    sessionStorage.setItem(TAB_ROLE_KEY, role);
  } catch {
    // Ignore storage errors
  }
}

function loadTabRole(): UserRole | null {
  try {
    const r = sessionStorage.getItem(TAB_ROLE_KEY);
    return r === 'student' || r === 'teacher' ? r : null;
  } catch {
    return null;
  }
}

function assignGroupIdForTopic(
  groups: GroupRosterItem[],
  accounts: Record<string, StudentAccountProfile>,
  accountId: string,
  topic: string
): string {
  const regularGroups = groups.filter((g) => !g.isBuffer);
  if (regularGroups.length === 0) return 'grp-1';

  const topicMatches = regularGroups.filter((g) => g.topic === topic);
  const pool = topicMatches.length > 0 ? topicMatches : regularGroups;

  const existing = accounts[accountId]?.assignedGroupId;
  if (existing && pool.some((g) => g.id === existing)) {
    return existing;
  }

  const realCountByGroup: Record<string, number> = {};
  Object.values(accounts).forEach((acc) => {
    if (acc.accountId === accountId || !acc.assignedGroupId) return;
    realCountByGroup[acc.assignedGroupId] = (realCountByGroup[acc.assignedGroupId] || 0) + 1;
  });

  // 優先分配至同主題且未滿額的第一個組別，讓同主題的不同帳號能穩健進入同一組溝通
  const underCap = pool.find((g) => (realCountByGroup[g.id] || 0) < MAX_ACCOUNTS_PER_GROUP);
  if (underCap) return underCap.id;

  // 若全部滿額，分配至真實帳號人數最少的組別
  return [...pool].sort(
    (a, b) => (realCountByGroup[a.id] || 0) - (realCountByGroup[b.id] || 0)
  )[0].id;
}

function hydrateGroupsWithAccounts(
  groups: GroupRosterItem[],
  accounts: Record<string, StudentAccountProfile>
): GroupRosterItem[] {
  const realAliasesByGroup: Record<string, string[]> = {};
  Object.values(accounts).forEach((acc) => {
    if (!acc.assignedGroupId || !acc.alias) return;
    const list = realAliasesByGroup[acc.assignedGroupId] || [];
    if (!list.includes(acc.alias)) {
      list.push(acc.alias);
    }
    realAliasesByGroup[acc.assignedGroupId] = list;
  });

  return groups.map((group) => {
    if (group.isBuffer) return group;
    const realAliases = realAliasesByGroup[group.id] || [];
    if (realAliases.length === 0) return group;

    const mergedMembers = [...group.members];
    realAliases.forEach((alias) => {
      if (!mergedMembers.includes(alias)) {
        mergedMembers.push(alias);
      }
    });
    const baseStatusPrefix = group.statusText.split('·')[0]?.trim() || '進行中';
    return {
      ...group,
      members: mergedMembers,
      statusText: `${baseStatusPrefix} · ${mergedMembers.length} 位組員`,
    };
  });
}

function applyAccountProfile(base: AppState, profile: StudentAccountProfile | undefined): AppState {
  if (!profile) return base;
  const activeGroupId = profile.assignedGroupId;
  const groupMessages =
    activeGroupId && base.groupMessagesByGroup[activeGroupId]
      ? base.groupMessagesByGroup[activeGroupId]
      : activeGroupId
      ? []
      : [];
  return {
    ...base,
    activeAccountId: profile.accountId,
    assignedGroupId: profile.assignedGroupId,
    studentName: profile.studentName,
    alias: profile.alias,
    avatarIcon: profile.avatarIcon,
    avatarImage: profile.avatarImage,
    customAvatars: profile.customAvatars,
    hasOnboarded: profile.hasOnboarded,
    selPreference: profile.selPreference,
    groupMessages,
  };
}

function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const tabAccountId = loadTabAccountId();
      const tabRole = loadTabRole();
      return {
        ...INITIAL_STATE,
        activeAccountId: tabAccountId || '',
        role: tabRole || INITIAL_STATE.role,
      };
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    const baseGroups =
      parsed.groups && parsed.groups.length >= INITIAL_STATE.groups.length
        ? parsed.groups
        : INITIAL_STATE.groups.map((seedGroup) => {
            const prev = parsed.groups?.find((g) => g.id === seedGroup.id);
            return prev ? { ...seedGroup, nudged: prev.nudged } : seedGroup;
          });

    const accounts: Record<string, StudentAccountProfile> =
      parsed.accounts && typeof parsed.accounts === 'object' ? { ...parsed.accounts } : {};

    // 相容舊版單一帳號資料：若舊資料已完成設定但尚未建立 accounts，自動遷移
    if (Object.keys(accounts).length === 0 && parsed.hasOnboarded) {
      const legacyId = 'default-student';
      const legacyAssigned =
        parsed.assignedGroupId ?? (parsed.selPreference?.submitted ? 'grp-1' : null);
      accounts[legacyId] = {
        accountId: legacyId,
        studentName: parsed.studentName || '',
        alias: parsed.alias || '霧茶貓頭鷹',
        avatarIcon: parsed.avatarIcon || 'spa',
        avatarImage: parsed.avatarImage ?? null,
        customAvatars: Array.isArray(parsed.customAvatars) ? parsed.customAvatars : [],
        hasOnboarded: true,
        assignedGroupId: legacyAssigned,
        selPreference: {
          ...INITIAL_STATE.selPreference,
          ...(parsed.selPreference || {}),
        },
      };
    }

    const groupMessagesByGroup: Record<string, ChatMessage[]> = {
      ...INITIAL_STATE.groupMessagesByGroup,
      ...(parsed.groupMessagesByGroup || {}),
    };

    const tabAccountId = loadTabAccountId();
    const tabRole = loadTabRole();
    const effectiveAccountId =
      tabAccountId && accounts[tabAccountId]
        ? tabAccountId
        : parsed.activeAccountId && accounts[parsed.activeAccountId]
        ? parsed.activeAccountId
        : Object.keys(accounts)[0] || '';

    const merged: AppState = {
      ...INITIAL_STATE,
      ...parsed,
      role: tabRole || parsed.role || INITIAL_STATE.role,
      activeAccountId: effectiveAccountId,
      accounts,
      groupMessagesByGroup,
      avatarImage: parsed.avatarImage ?? null,
      customAvatars: Array.isArray(parsed.customAvatars) ? parsed.customAvatars : [],
      courseSettings: {
        ...INITIAL_STATE.courseSettings,
        ...(parsed.courseSettings || {}),
        themes:
          parsed.courseSettings?.themes && parsed.courseSettings.themes.length > 0
            ? parsed.courseSettings.themes
            : INITIAL_STATE.courseSettings.themes,
      },
      selPreference: {
        ...INITIAL_STATE.selPreference,
        ...(parsed.selPreference || {}),
      },
      groups: baseGroups,
      helpRequests: parsed.helpRequests
        ? parsed.helpRequests.map((req) =>
            req.id === 'hr-1' && req.detail.includes('期中調查已有')
              ? { ...req, detail: INITIAL_STATE.helpRequests[0].detail }
              : req
          )
        : INITIAL_STATE.helpRequests,
    };

    return effectiveAccountId && accounts[effectiveAccountId]
      ? applyAccountProfile(merged, accounts[effectiveAccountId])
      : merged;
  } catch {
    return INITIAL_STATE;
  }
}

function persistSharedState(next: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('role-login');
  const [checkinInitialScene, setCheckinInitialScene] = useState<CheckinScene>('grouping');
  const [chatInitialChannel, setChatInitialChannel] = useState<ChatChannel>('teacher');
  const [backTarget, setBackTarget] = useState<ScreenId>('student-home');
  const [receivedPayload, setReceivedPayload] = useState<ReceivedPayload | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const activeAccountIdRef = useRef(state.activeAccountId);
  const roleRef = useRef(state.role);

  useEffect(() => {
    activeAccountIdRef.current = state.activeAccountId;
  }, [state.activeAccountId]);

  useEffect(() => {
    roleRef.current = state.role;
  }, [state.role]);

  const notifyOtherTabs = useCallback(() => {
    try {
      channelRef.current?.postMessage({ type: 'sync', ts: Date.now() });
    } catch {
      // Ignore BroadcastChannel errors
    }
  }, []);

  const commitState = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState((prev) => {
        // 先讀回最新 localStorage 共享資料，避免多分頁同時操作互相覆寫
        const latest = loadPersistedState();
        const base: AppState = {
          ...prev,
          accounts: { ...latest.accounts },
          groupMessagesByGroup: { ...latest.groupMessagesByGroup },
          teacherMessages: latest.teacherMessages,
          teacherUnreadForStudent: latest.teacherUnreadForStudent,
          groups: latest.groups,
          courseSettings: latest.courseSettings,
          milestones: latest.milestones,
          helpRequests: latest.helpRequests,
          majorityAlerts: latest.majorityAlerts,
        };
        const next = updater(base);
        persistSharedState(next);
        return next;
      });
      notifyOtherTabs();
    },
    [notifyOtherTabs]
  );

  // 跨分頁即時同步：同瀏覽器開兩個分頁登入不同帳號時，同組匿名對話會即時同步
  useEffect(() => {
    const syncFromStorage = () => {
      const fresh = loadPersistedState();
      const myAccountId = activeAccountIdRef.current;
      const myRole = roleRef.current;
      setState((prev) => {
        const myProfile = myAccountId ? fresh.accounts[myAccountId] : undefined;
        const merged: AppState = {
          ...prev,
          role: myRole,
          accounts: fresh.accounts,
          groupMessagesByGroup: fresh.groupMessagesByGroup,
          teacherMessages: fresh.teacherMessages,
          teacherUnreadForStudent: fresh.teacherUnreadForStudent,
          groups: fresh.groups,
          courseSettings: fresh.courseSettings,
          milestones: fresh.milestones,
          helpRequests: fresh.helpRequests,
          majorityAlerts: fresh.majorityAlerts,
        };
        return myProfile ? applyAccountProfile(merged, myProfile) : merged;
      });
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        syncFromStorage();
      }
    };

    window.addEventListener('storage', onStorage);
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = () => syncFromStorage();
    }

    return () => {
      window.removeEventListener('storage', onStorage);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, []);

  const navigate = useCallback((screen: ScreenId, options?: NavigateOptions) => {
    if (options?.scene) setCheckinInitialScene(options.scene);
    if (options?.channel) setChatInitialChannel(options.channel);
    if (options?.backTo) setBackTarget(options.backTo);
    setCurrentScreen(screen);
    if (screen === 'anonymous-chat' && roleRef.current === 'student') {
      commitState((prev) => ({ ...prev, teacherUnreadForStudent: 0 }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [commitState]);

  const showReceived = useCallback((payload: ReceivedPayload) => {
    setReceivedPayload(payload);
    setCurrentScreen('received');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loginAs = useCallback(
    (role: UserRole, studentName?: string, accountId?: string) => {
      if (role === 'teacher') {
        saveTabSession('', 'teacher');
        commitState((prev) => ({ ...prev, role: 'teacher' }));
        setCurrentScreen('teacher-dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const normalizedId = normalizeAccountId(accountId, studentName);
      const cleanName = studentName?.trim() || '';
      const latest = loadPersistedState();
      const existing = latest.accounts[normalizedId];

      let nextProfile: StudentAccountProfile;
      if (existing) {
        nextProfile = {
          ...existing,
          ...(cleanName ? { studentName: cleanName } : {}),
        };
      } else {
        nextProfile = {
          accountId: normalizedId,
          studentName: cleanName,
          alias: pickInitialAlias(latest.accounts),
          avatarIcon: 'spa',
          avatarImage: null,
          customAvatars: [],
          hasOnboarded: false,
          assignedGroupId: null,
          selPreference: {
            topic: '',
            timeCommitment: '4–5 小時',
            roles: [],
            submitted: false,
          },
        };
      }

      saveTabSession(normalizedId, 'student');
      activeAccountIdRef.current = normalizedId;
      roleRef.current = 'student';

      commitState((prev) => {
        const nextAccounts = {
          ...prev.accounts,
          [normalizedId]: nextProfile,
        };
        const updated: AppState = {
          ...prev,
          role: 'student',
          accounts: nextAccounts,
        };
        return applyAccountProfile(updated, nextProfile);
      });

      setCurrentScreen(nextProfile.hasOnboarded ? 'student-home' : 'alias-setup');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [commitState]
  );

  const switchStudentAccount = useCallback(
    (accountId: string) => {
      const latest = loadPersistedState();
      const target = latest.accounts[accountId];
      if (!target) return;

      saveTabSession(accountId, 'student');
      activeAccountIdRef.current = accountId;
      roleRef.current = 'student';

      setState((prev) => {
        const updated: AppState = {
          ...prev,
          role: 'student',
          accounts: latest.accounts,
          groupMessagesByGroup: latest.groupMessagesByGroup,
          groups: latest.groups,
        };
        return applyAccountProfile(updated, target);
      });

      setCurrentScreen(target.hasOnboarded ? 'student-home' : 'alias-setup');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const updateStudentName = useCallback(
    (studentName: string) => {
      const cleanName = studentName.trim();
      commitState((prev) => {
        const activeId = prev.activeAccountId || 'student-guest';
        const existing = prev.accounts[activeId];
        const nextProfile: StudentAccountProfile = existing
          ? { ...existing, studentName: cleanName }
          : {
              accountId: activeId,
              studentName: cleanName,
              alias: prev.alias,
              avatarIcon: prev.avatarIcon,
              avatarImage: prev.avatarImage,
              customAvatars: prev.customAvatars,
              hasOnboarded: prev.hasOnboarded,
              assignedGroupId: prev.assignedGroupId,
              selPreference: prev.selPreference,
            };
        return {
          ...prev,
          studentName: cleanName,
          accounts: {
            ...prev.accounts,
            [activeId]: nextProfile,
          },
        };
      });
    },
    [commitState]
  );

  const saveAlias = useCallback(
    (
      alias: string,
      avatarIcon: AvatarIconId,
      options?: {
        studentName?: string;
        avatarImage?: string | null;
        customAvatars?: CustomAvatarItem[];
      }
    ) => {
      const cleanAlias = alias.trim() || '奶油小羊 #04';
      commitState((prev) => {
        const activeId = prev.activeAccountId || 'student-guest';
        const existing = prev.accounts[activeId];
        const nextName =
          options?.studentName !== undefined ? options.studentName.trim() : prev.studentName;
        const nextImage =
          options?.avatarImage !== undefined ? options.avatarImage : prev.avatarImage;
        const nextCustomAvatars =
          options?.customAvatars !== undefined ? options.customAvatars : prev.customAvatars;

        const nextProfile: StudentAccountProfile = {
          accountId: activeId,
          studentName: nextName,
          alias: cleanAlias,
          avatarIcon,
          avatarImage: nextImage,
          customAvatars: nextCustomAvatars,
          hasOnboarded: true,
          assignedGroupId: existing?.assignedGroupId ?? prev.assignedGroupId,
          selPreference: existing?.selPreference ?? prev.selPreference,
        };

        saveTabSession(activeId, 'student');
        activeAccountIdRef.current = activeId;

        return {
          ...prev,
          activeAccountId: activeId,
          alias: cleanAlias,
          avatarIcon,
          studentName: nextName,
          avatarImage: nextImage,
          customAvatars: nextCustomAvatars,
          hasOnboarded: true,
          accounts: {
            ...prev.accounts,
            [activeId]: nextProfile,
          },
        };
      });
    },
    [commitState]
  );

  const addCheckin = useCallback(
    (entry: { scene: CheckinScene; score: number; feelings: string[]; note: string }) => {
      const now = new Date();
      const newEntry = {
        id: 'ci-' + Date.now(),
        scene: entry.scene,
        score: entry.score,
        feelings: entry.feelings,
        note: entry.note,
        dayLabel: '今天',
        createdAt: now.toISOString(),
      };
      commitState((prev) => ({
        ...prev,
        checkIns: [...prev.checkIns, newEntry],
      }));
    },
    [commitState]
  );

  const submitSelPreference = useCallback(
    (pref: { topic: string; timeCommitment: string; roles: string[] }): MatchingResult => {
      const latest = loadPersistedState();
      const activeId = activeAccountIdRef.current || latest.activeAccountId || 'student-guest';
      const existingProfile = latest.accounts[activeId];
      const prevGroupId = existingProfile?.assignedGroupId ?? null;

      const assignedId = assignGroupIdForTopic(
        latest.groups,
        latest.accounts,
        activeId,
        pref.topic
      );

      const nextProfile: StudentAccountProfile = {
        accountId: activeId,
        studentName: existingProfile?.studentName ?? state.studentName,
        alias: existingProfile?.alias ?? state.alias,
        avatarIcon: existingProfile?.avatarIcon ?? state.avatarIcon,
        avatarImage: existingProfile?.avatarImage ?? state.avatarImage,
        customAvatars: existingProfile?.customAvatars ?? state.customAvatars,
        hasOnboarded: true,
        assignedGroupId: assignedId,
        selPreference: {
          ...pref,
          submitted: true,
        },
      };

      const nextAccounts = {
        ...latest.accounts,
        [activeId]: nextProfile,
      };
      const hydrated = hydrateGroupsWithAccounts(latest.groups, nextAccounts);
      const assignedObj = hydrated.find((g) => g.id === assignedId) || hydrated[0];
      const peerAliases = assignedObj.members.filter((m) => m !== nextProfile.alias);

      commitState((prev) => {
        const mergedAccounts = {
          ...prev.accounts,
          [activeId]: nextProfile,
        };
        const updated: AppState = {
          ...prev,
          accounts: mergedAccounts,
        };
        return applyAccountProfile(updated, nextProfile);
      });

      return {
        groupId: assignedObj.id,
        groupLabel: assignedObj.label,
        groupTopic: assignedObj.topic,
        members: assignedObj.members,
        peerAliases,
        isReassigned: prevGroupId !== null && prevGroupId !== assignedObj.id,
      };
    },
    [
      commitState,
      state.alias,
      state.avatarIcon,
      state.avatarImage,
      state.customAvatars,
      state.studentName,
    ]
  );

  const toggleTaskClaim = useCallback(
    (taskId: string) => {
      commitState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (t.status === 'open') {
            return {
              ...t,
              status: 'claimed',
              ownerLabel: '已認領 · 匿名角色 A（你）',
              ownerTone: 'calm',
            };
          }
          if (t.status === 'claimed') {
            return {
              ...t,
              status: 'open',
              ownerLabel: '待匿名認領 · 即將截止',
              ownerTone: 'muted',
            };
          }
          return t;
        }),
      }));
    },
    [commitState]
  );

  const toggleBusyDay = useCallback(
    (monthKey: string, day: number) => {
      commitState((prev) => {
        const monthMap = { ...(prev.busyByMonth[monthKey] || {}) };
        const current = [...(monthMap[day] || [])];
        const idx = current.indexOf('me');
        if (idx >= 0) {
          current.splice(idx, 1);
        } else {
          current.push('me');
        }
        if (current.length === 0) {
          delete monthMap[day];
        } else {
          monthMap[day] = current;
        }
        return {
          ...prev,
          busyByMonth: {
            ...prev.busyByMonth,
            [monthKey]: monthMap,
          },
        };
      });
    },
    [commitState]
  );

  const scheduleCalendarTask = useCallback(
    (monthKey: string, day: number, weekday: string, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      const parts = monthKey.split('-');
      const monthNum = parts[1] || '12';
      const dayStr = String(day).padStart(2, '0');
      commitState((prev) => {
        const monthMap = { ...(prev.scheduledByMonth[monthKey] || {}) };
        monthMap[day] = [...(monthMap[day] || []), clean];
        const newTask = {
          id: 'task-cal-' + Date.now(),
          title: clean,
          description: '由組內共時協作日曆自動同步至細項清單，可匿名認領負責執行。',
          badge: '共時排程',
          status: 'open' as const,
          ownerLabel: `日曆同步 · ${monthNum}/${dayStr}（${weekday}）全員有空`,
          ownerTone: 'calm' as const,
          syncedFromCalendar: true,
          calendarDay: `${monthNum}/${dayStr}`,
        };
        return {
          ...prev,
          scheduledByMonth: {
            ...prev.scheduledByMonth,
            [monthKey]: monthMap,
          },
          tasks: [...prev.tasks, newTask],
        };
      });
    },
    [commitState]
  );

  const sendChatMessage = useCallback(
    (
      channel: ChatChannel,
      text: string,
      asRole?: 'student' | 'teacher',
      replyTo?: ChatMessageReply
    ) => {
      const clean = text.trim();
      if (!clean) return;
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const sanitizedReply: ChatMessageReply | undefined = replyTo
        ? {
            id: replyTo.id,
            senderLabel: replyTo.senderLabel,
            text:
              replyTo.text.length > 80
                ? replyTo.text.slice(0, 80) + '…'
                : replyTo.text,
          }
        : undefined;
      commitState((prev) => {
        const effectiveRole = asRole || prev.role;
        if (channel === 'group' && effectiveRole === 'teacher') {
          return prev;
        }
        const activeId = prev.activeAccountId || 'student-guest';
        const activeProfile = prev.accounts[activeId];
        const senderAlias = activeProfile?.alias || prev.alias;

        if (channel === 'teacher') {
          const msg: ChatMessage = {
            id: 'msg-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            senderRole: effectiveRole,
            senderLabel:
              effectiveRole === 'teacher' ? '授課師長 · 林教授' : `你 · ${senderAlias}`,
            senderAccountId: effectiveRole === 'student' ? activeId : undefined,
            senderAlias: effectiveRole === 'student' ? senderAlias : undefined,
            text: clean,
            timeLabel,
            tone: effectiveRole === 'teacher' ? 'primary' : undefined,
            ...(sanitizedReply ? { replyTo: sanitizedReply } : {}),
          };
          return {
            ...prev,
            teacherMessages: [...prev.teacherMessages, msg],
            teacherUnreadForStudent:
              effectiveRole === 'teacher' ? prev.teacherUnreadForStudent + 1 : 0,
          };
        }

        const targetGroupId = activeProfile?.assignedGroupId ?? prev.assignedGroupId;
        if (!targetGroupId) return prev;

        const msg: ChatMessage = {
          id: 'gm-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          senderRole: 'student',
          senderLabel: senderAlias,
          senderAccountId: activeId,
          senderAlias,
          senderAvatarIcon: activeProfile?.avatarIcon || prev.avatarIcon,
          senderAvatarImage: activeProfile?.avatarImage ?? prev.avatarImage,
          text: clean,
          timeLabel,
          ...(sanitizedReply ? { replyTo: sanitizedReply } : {}),
        };
        const existingThread = prev.groupMessagesByGroup[targetGroupId] || [];
        const updatedThread = [...existingThread, msg];
        return {
          ...prev,
          groupMessages: updatedThread,
          groupMessagesByGroup: {
            ...prev.groupMessagesByGroup,
            [targetGroupId]: updatedThread,
          },
        };
      });
    },
    [commitState]
  );

  const hydratedGroups = useMemo(
    () => hydrateGroupsWithAccounts(state.groups, state.accounts),
    [state.groups, state.accounts]
  );

  const assignedGroup = useMemo(() => {
    if (!state.assignedGroupId) return null;
    return hydratedGroups.find((g) => g.id === state.assignedGroupId) || null;
  }, [hydratedGroups, state.assignedGroupId]);

  const assignedGroupPeers = useMemo(() => {
    if (!state.assignedGroupId) return [];
    return Object.values(state.accounts).filter(
      (acc) =>
        acc.assignedGroupId === state.assignedGroupId &&
        acc.accountId !== state.activeAccountId
    );
  }, [state.accounts, state.assignedGroupId, state.activeAccountId]);

  const savedStudentAccounts = useMemo(
    () => Object.values(state.accounts),
    [state.accounts]
  );

  const displayState = useMemo<AppState>(() => {
    const activeGroupMessages = state.assignedGroupId
      ? state.groupMessagesByGroup[state.assignedGroupId] || []
      : [];
    return {
      ...state,
      groups: hydratedGroups,
      groupMessages: activeGroupMessages,
    };
  }, [state, hydratedGroups]);

  const submitHelpRequest = useCallback(
    (issues: string[], supportTitle: string, detail: string) => {
      commitState((prev) => {
        const myGroup = prev.assignedGroupId
          ? prev.groups.find((g) => g.id === prev.assignedGroupId)
          : null;
        const req = {
          id: 'hr-' + Date.now(),
          groupLabel: myGroup?.label || '未分組',
          issueSummary: issues.join('、') || '需要協助',
          title: supportTitle,
          timeAgo: '剛剛',
          detail: detail.trim() ? `「${detail.trim()}」` : '「學生透過匿名求助單提出支持需求。」',
          actionLabel:
            supportTitle.includes('緩衝') ? '核准 48 小時緩衝' : '發送系統分工提醒',
          actionVariant: 'primary' as const,
          actionIcon: supportTitle.includes('緩衝') ? 'schedule' : 'send',
          applied: false,
          showChatButton: supportTitle.includes('對話') || supportTitle.includes('協調'),
        };
        return {
          ...prev,
          helpRequests: [req, ...prev.helpRequests],
        };
      });
    },
    [commitState]
  );

  const submitMidtermSurvey = useCallback(
    (score: number, selectedIssues: string[], note: string) => {
      commitState((prev) => {
        const myGroup = prev.assignedGroupId
          ? prev.groups.find((g) => g.id === prev.assignedGroupId)
          : null;
        const groupLabel = myGroup?.label || '第 1 組';
        const majorityIssues = MIDTERM_ISSUE_OPTIONS.filter(
          (opt) => selectedIssues.includes(opt.label) && opt.baseVotes + 1 >= 2
        );
        const updatedAlerts = [...prev.majorityAlerts];
        majorityIssues.forEach((opt) => {
          const exists = updatedAlerts.some(
            (a) => a.groupLabel === groupLabel && a.title === opt.label
          );
          if (!exists) {
            updatedAlerts.unshift({
              id: 'ma-' + Date.now() + '-' + opt.id,
              groupLabel,
              votesLabel: `${opt.baseVotes + 1} / 4 人反映（達多數決）`,
              title: opt.label,
              statusLabel: '協調進行中',
              statusTone: 'primary',
              description: note.trim()
                ? `學生匿名補充：${note.trim()}`
                : '由期中滿意度調查自動偵測多數決門檻，已開啟個人匿名協調頻道。',
              ctaLabel: '進入匿名協調訊息',
              ctaVariant: 'primary',
              ctaIcon: 'forum',
            });
          }
        });
        return {
          ...prev,
          midtermSubmitted: true,
          midtermScore: score,
          midtermSelectedIssues: selectedIssues,
          midtermNote: note,
          majorityAlerts: updatedAlerts,
        };
      });
    },
    [commitState]
  );

  const submitGroupReview = useCallback(
    (review: Omit<GroupReviewSubmission, 'submittedAt'>) => {
      commitState((prev) => {
        const n = prev.reviewCount;
        const nextN = prev.lastReview ? n : n + 1;
        const calc = (oldAvg: number, nextVal: number) =>
          Number(((oldAvg * n + nextVal) / (n + 1)).toFixed(1));
        return {
          ...prev,
          reviewCount: nextN,
          reviewOverallAvg: calc(prev.reviewOverallAvg, review.overall),
          reviewFairnessAvg: calc(prev.reviewFairnessAvg, review.fairness),
          reviewCommsAvg: calc(prev.reviewCommsAvg, review.comms),
          reviewReliefAvg: calc(prev.reviewReliefAvg, review.relief),
          lastReview: {
            ...review,
            submittedAt: new Date().toISOString(),
          },
        };
      });
    },
    [commitState]
  );

  const applyHelpRequest = useCallback(
    (requestId: string) => {
      commitState((prev) => ({
        ...prev,
        helpRequests: prev.helpRequests.map((r) =>
          r.id === requestId ? { ...r, applied: true } : r
        ),
      }));
    },
    [commitState]
  );

  const nudgeGroup = useCallback(
    (groupId: string) => {
      commitState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) => (g.id === groupId ? { ...g, nudged: true } : g)),
      }));
    },
    [commitState]
  );

  const addMilestone = useCallback(
    (milestone: Omit<CourseMilestone, 'id' | 'shortDate' | 'tag'>) => {
      const parts = milestone.date.split('-');
      const shortDate = parts.length === 3 ? `${parts[1]}/${parts[2]}` : '12/22';
      const tag = milestone.title.slice(0, 2) || milestone.type;
      commitState((prev) => ({
        ...prev,
        milestones: [
          ...prev.milestones,
          {
            ...milestone,
            id: 'ms-' + Date.now(),
            shortDate,
            tag,
          },
        ],
      }));
    },
    [commitState]
  );

  const removeMilestone = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        milestones: prev.milestones.filter((m) => m.id !== id),
      }));
    },
    [commitState]
  );

  const publishSchedule = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      courseSettings: {
        ...prev.courseSettings,
        hasPublishedSchedule: true,
      },
    }));
  }, [commitState]);

  const updateCourseSettings = useCallback(
    (partial: Partial<CourseSettings>) => {
      commitState((prev) => ({
        ...prev,
        courseSettings: {
          ...prev.courseSettings,
          ...partial,
        },
      }));
    },
    [commitState]
  );

  const publishRules = useCallback(
    (settings: Partial<CourseSettings>) => {
      commitState((prev) => ({
        ...prev,
        courseSettings: {
          ...prev.courseSettings,
          ...settings,
          hasPublishedRules: true,
        },
      }));
    },
    [commitState]
  );

  const toggleThemeEnabled = useCallback(
    (themeId: string) => {
      commitState((prev) => ({
        ...prev,
        courseSettings: {
          ...prev.courseSettings,
          themes: prev.courseSettings.themes.map((t) =>
            t.id === themeId ? { ...t, enabled: !t.enabled } : t
          ),
        },
      }));
    },
    [commitState]
  );

  return (
    <AppContext.Provider
      value={{
        state: displayState,
        currentScreen,
        checkinInitialScene,
        chatInitialChannel,
        backTarget,
        receivedPayload,
        assignedGroup,
        assignedGroupPeers,
        savedStudentAccounts,
        navigate,
        showReceived,
        loginAs,
        switchStudentAccount,
        updateStudentName,
        saveAlias,
        addCheckin,
        submitSelPreference,
        toggleTaskClaim,
        toggleBusyDay,
        scheduleCalendarTask,
        sendChatMessage,
        submitHelpRequest,
        submitMidtermSurvey,
        submitGroupReview,
        applyHelpRequest,
        nudgeGroup,
        addMilestone,
        removeMilestone,
        publishSchedule,
        updateCourseSettings,
        publishRules,
        toggleThemeEnabled,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
