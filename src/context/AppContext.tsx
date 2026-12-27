import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppState,
  AvatarIconId,
  ChatChannel,
  CheckinScene,
  CourseMilestone,
  CourseSettings,
  CustomAvatarItem,
  GroupReviewSubmission,
  ReceivedPayload,
  ScreenId,
  UserRole,
} from '../types';
import { INITIAL_STATE, MIDTERM_ISSUE_OPTIONS } from '../data/seedData';

const STORAGE_KEY = 'cocalm_app_state_v1';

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
  navigate: (screen: ScreenId, options?: NavigateOptions) => void;
  showReceived: (payload: ReceivedPayload) => void;
  loginAs: (role: UserRole, studentName?: string) => void;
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
  }) => void;
  toggleTaskClaim: (taskId: string) => void;
  toggleBusyDay: (monthKey: string, day: number) => void;
  scheduleCalendarTask: (monthKey: string, day: number, weekday: string, title: string) => void;
  sendChatMessage: (channel: ChatChannel, text: string, asRole?: 'student' | 'teacher') => void;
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

function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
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
      groups:
        parsed.groups && parsed.groups.length >= INITIAL_STATE.groups.length
          ? parsed.groups
          : INITIAL_STATE.groups.map((seedGroup) => {
              const prev = parsed.groups?.find((g) => g.id === seedGroup.id);
              return prev ? { ...seedGroup, nudged: prev.nudged } : seedGroup;
            }),
      helpRequests: parsed.helpRequests
        ? parsed.helpRequests.map((req) =>
            req.id === 'hr-1' && req.detail.includes('期中調查已有')
              ? { ...req, detail: INITIAL_STATE.helpRequests[0].detail }
              : req
          )
        : INITIAL_STATE.helpRequests,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('role-login');
  const [checkinInitialScene, setCheckinInitialScene] = useState<CheckinScene>('grouping');
  const [chatInitialChannel, setChatInitialChannel] = useState<ChatChannel>('teacher');
  const [backTarget, setBackTarget] = useState<ScreenId>('student-home');
  const [receivedPayload, setReceivedPayload] = useState<ReceivedPayload | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const navigate = useCallback((screen: ScreenId, options?: NavigateOptions) => {
    if (options?.scene) setCheckinInitialScene(options.scene);
    if (options?.channel) setChatInitialChannel(options.channel);
    if (options?.backTo) setBackTarget(options.backTo);
    setCurrentScreen(screen);
    if (screen === 'anonymous-chat') {
      setState((prev) =>
        prev.role === 'student' ? { ...prev, teacherUnreadForStudent: 0 } : prev
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showReceived = useCallback((payload: ReceivedPayload) => {
    setReceivedPayload(payload);
    setCurrentScreen('received');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loginAs = useCallback(
    (role: UserRole, studentName?: string) => {
      const cleanName = studentName?.trim();
      setState((prev) => ({
        ...prev,
        role,
        ...(role === 'student' && cleanName ? { studentName: cleanName } : {}),
      }));
      if (role === 'student') {
        setCurrentScreen(state.hasOnboarded ? 'student-home' : 'alias-setup');
      } else {
        setCurrentScreen('teacher-dashboard');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state.hasOnboarded]
  );

  const updateStudentName = useCallback((studentName: string) => {
    setState((prev) => ({
      ...prev,
      studentName: studentName.trim(),
    }));
  }, []);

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
      setState((prev) => ({
        ...prev,
        alias: cleanAlias,
        avatarIcon,
        ...(options?.studentName !== undefined
          ? { studentName: options.studentName.trim() }
          : {}),
        ...(options?.avatarImage !== undefined
          ? { avatarImage: options.avatarImage }
          : {}),
        ...(options?.customAvatars !== undefined
          ? { customAvatars: options.customAvatars }
          : {}),
        hasOnboarded: true,
      }));
    },
    []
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
      setState((prev) => ({
        ...prev,
        checkIns: [...prev.checkIns, newEntry],
      }));
    },
    []
  );

  const submitSelPreference = useCallback(
    (pref: { topic: string; timeCommitment: string; roles: string[] }) => {
      setState((prev) => ({
        ...prev,
        selPreference: {
          ...pref,
          submitted: true,
        },
      }));
    },
    []
  );

  const toggleTaskClaim = useCallback((taskId: string) => {
    setState((prev) => ({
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
  }, []);

  const toggleBusyDay = useCallback((monthKey: string, day: number) => {
    setState((prev) => {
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
  }, []);

  const scheduleCalendarTask = useCallback(
    (monthKey: string, day: number, weekday: string, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      const parts = monthKey.split('-');
      const monthNum = parts[1] || '12';
      const dayStr = String(day).padStart(2, '0');
      setState((prev) => {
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
    []
  );

  const sendChatMessage = useCallback(
    (channel: ChatChannel, text: string, asRole?: 'student' | 'teacher') => {
      const clean = text.trim();
      if (!clean) return;
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      setState((prev) => {
        const effectiveRole = asRole || prev.role;
        if (channel === 'group' && effectiveRole === 'teacher') {
          return prev;
        }
        const msg = {
          id: 'msg-' + Date.now(),
          senderRole: effectiveRole,
          senderLabel:
            effectiveRole === 'teacher' ? '授課師長 · 林教授' : `你 · ${prev.alias}`,
          text: clean,
          timeLabel,
          tone: effectiveRole === 'teacher' ? ('primary' as const) : undefined,
        };
        if (channel === 'teacher') {
          return {
            ...prev,
            teacherMessages: [...prev.teacherMessages, msg],
            teacherUnreadForStudent:
              effectiveRole === 'teacher' ? prev.teacherUnreadForStudent + 1 : 0,
          };
        }
        return {
          ...prev,
          groupMessages: [...prev.groupMessages, msg],
        };
      });
    },
    []
  );

  const submitHelpRequest = useCallback(
    (issues: string[], supportTitle: string, detail: string) => {
      setState((prev) => {
        const req = {
          id: 'hr-' + Date.now(),
          groupLabel: '第 1 組',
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
    []
  );

  const submitMidtermSurvey = useCallback(
    (score: number, selectedIssues: string[], note: string) => {
      setState((prev) => {
        const majorityIssues = MIDTERM_ISSUE_OPTIONS.filter(
          (opt) => selectedIssues.includes(opt.label) && opt.baseVotes + 1 >= 2
        );
        const updatedAlerts = [...prev.majorityAlerts];
        majorityIssues.forEach((opt) => {
          const exists = updatedAlerts.some(
            (a) => a.groupLabel === '第 1 組' && a.title === opt.label
          );
          if (!exists) {
            updatedAlerts.unshift({
              id: 'ma-' + Date.now() + '-' + opt.id,
              groupLabel: '第 1 組',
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
    []
  );

  const submitGroupReview = useCallback(
    (review: Omit<GroupReviewSubmission, 'submittedAt'>) => {
      setState((prev) => {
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
    []
  );

  const applyHelpRequest = useCallback((requestId: string) => {
    setState((prev) => ({
      ...prev,
      helpRequests: prev.helpRequests.map((r) =>
        r.id === requestId ? { ...r, applied: true } : r
      ),
    }));
  }, []);

  const nudgeGroup = useCallback((groupId: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => (g.id === groupId ? { ...g, nudged: true } : g)),
    }));
  }, []);

  const addMilestone = useCallback(
    (milestone: Omit<CourseMilestone, 'id' | 'shortDate' | 'tag'>) => {
      const parts = milestone.date.split('-');
      const shortDate = parts.length === 3 ? `${parts[1]}/${parts[2]}` : '12/22';
      const tag = milestone.title.slice(0, 2) || milestone.type;
      setState((prev) => ({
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
    []
  );

  const removeMilestone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((m) => m.id !== id),
    }));
  }, []);

  const publishSchedule = useCallback(() => {
    setState((prev) => ({
      ...prev,
      courseSettings: {
        ...prev.courseSettings,
        hasPublishedSchedule: true,
      },
    }));
  }, []);

  const updateCourseSettings = useCallback((partial: Partial<CourseSettings>) => {
    setState((prev) => ({
      ...prev,
      courseSettings: {
        ...prev.courseSettings,
        ...partial,
      },
    }));
  }, []);

  const publishRules = useCallback((settings: Partial<CourseSettings>) => {
    setState((prev) => ({
      ...prev,
      courseSettings: {
        ...prev.courseSettings,
        ...settings,
        hasPublishedRules: true,
      },
    }));
  }, []);

  const toggleThemeEnabled = useCallback((themeId: string) => {
    setState((prev) => ({
      ...prev,
      courseSettings: {
        ...prev.courseSettings,
        themes: prev.courseSettings.themes.map((t) =>
          t.id === themeId ? { ...t, enabled: !t.enabled } : t
        ),
      },
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        currentScreen,
        checkinInitialScene,
        chatInitialChannel,
        backTarget,
        receivedPayload,
        navigate,
        showReceived,
        loginAs,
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
