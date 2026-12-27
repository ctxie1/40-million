export type ScreenId =
  | 'role-login'
  | 'alias-setup'
  | 'student-home'
  | 'anxiety-insights'
  | 'sel-matching'
  | 'task-board'
  | 'micro-checkin'
  | 'group-calendar'
  | 'anonymous-chat'
  | 'anonymous-help'
  | 'midterm-survey'
  | 'group-review'
  | 'teacher-dashboard'
  | 'teacher-groups'
  | 'teacher-publish'
  | 'received';

export interface ReceivedAction {
  label: string;
  target: ScreenId;
  icon?: string;
  channel?: ChatChannel;
  backTo?: ScreenId;
}

export interface ReceivedPayload {
  sourceLabel: string;
  message: string;
  summaryLines?: string[];
  highlightNote?: string;
  primaryAction: ReceivedAction;
  secondaryAction?: ReceivedAction;
}

export type UserRole = 'student' | 'teacher';

export type CheckinScene = 'grouping' | 'messaging' | 'task' | 'other';

export type ChatChannel = 'teacher' | 'group';

export type AvatarIconId =
  | 'spa'
  | 'local_cafe'
  | 'wb_twilight'
  | 'pets'
  | 'eco'
  | 'park'
  | 'bakery_dining'
  | 'cookie'
  | 'cloud'
  | 'bedtime'
  | 'auto_awesome'
  | 'palette'
  | 'menu_book'
  | 'music_note'
  | 'headphones'
  | 'favorite';

export interface CustomAvatarItem {
  id: string;
  label: string;
  dataUrl: string;
}

export type MilestoneType = '作業' | '期中' | '期末';

export interface CheckinEntry {
  id: string;
  scene: CheckinScene;
  score: number; // 1-10
  feelings: string[];
  note: string;
  dayLabel: string;
  createdAt: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  badge: string;
  status: 'done' | 'in_progress' | 'open' | 'claimed';
  ownerLabel: string;
  ownerTone: 'calm' | 'amber' | 'muted';
  syncedFromCalendar?: boolean;
  calendarDay?: string;
}

export interface CourseMilestone {
  id: string;
  date: string; // YYYY-MM-DD
  shortDate: string; // MM/DD
  tag: string; // e.g., 核對 / 演練 / 繳交
  type: MilestoneType;
  title: string;
}

export interface CourseSettings {
  courseName: string;
  studentCount: number;
  unitTitle: string;
  groupSizeLabel: string; // e.g. '4 人一組'
  workloadCap: number; // e.g. 40
  reportFormat: string; // '10 頁簡報 · 5 分鐘報告'
  deadlineLabel: string; // '12/15 報告'
  rulesText: string;
  themes: {
    id: string;
    title: string;
    subtitle: string;
    enabled: boolean;
  }[];
  hasPublishedRules: boolean;
  hasPublishedSchedule: boolean;
}

export interface SelPreference {
  topic: string;
  timeCommitment: string;
  roles: string[];
  submitted: boolean;
}

export interface ChatMessageReply {
  id: string;
  senderLabel: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  senderRole: 'teacher' | 'student' | 'peer';
  senderLabel: string;
  senderAccountId?: string;
  senderAlias?: string;
  senderAvatarIcon?: string;
  senderAvatarImage?: string | null;
  text: string;
  timeLabel: string;
  tone?: 'primary' | 'calm';
  replyTo?: ChatMessageReply;
}

export interface StudentAccountProfile {
  accountId: string;
  studentName: string;
  alias: string;
  avatarIcon: AvatarIconId;
  avatarImage: string | null;
  customAvatars: CustomAvatarItem[];
  hasOnboarded: boolean;
  assignedGroupId: string | null;
  selPreference: SelPreference;
}

export interface HelpRequest {
  id: string;
  groupLabel: string;
  issueSummary: string;
  title: string;
  timeAgo: string;
  detail: string;
  actionLabel: string;
  actionVariant: 'primary' | 'secondary';
  actionIcon: string;
  applied: boolean;
  showChatButton?: boolean;
}

export interface MajorityAlert {
  id: string;
  groupLabel: string;
  votesLabel: string;
  title: string;
  statusLabel: string;
  statusTone: 'primary' | 'neutral' | 'calm';
  description: string;
  ctaLabel?: string;
  ctaVariant?: 'primary' | 'secondary';
  ctaIcon?: string;
}

export interface MidtermIssueOption {
  id: string;
  label: string;
  baseVotes: number;
}

export interface GroupRosterItem {
  id: string;
  label: string;
  topic: string;
  status: 'steady' | 'attention';
  statusText: string;
  statusTone: 'calm' | 'amber' | 'muted';
  progress: number;
  barTone: 'calm' | 'amber' | 'primary';
  members: string[];
  footerNote: string;
  isBuffer?: boolean;
  badgeText?: string;
  nudged?: boolean;
}

export interface GroupReviewSubmission {
  overall: number;
  fairness: number;
  comms: number;
  relief: number;
  highlights: string[];
  note: string;
  submittedAt: string;
}

export interface AppState {
  role: UserRole;
  activeAccountId: string;
  accounts: Record<string, StudentAccountProfile>;
  assignedGroupId: string | null;
  studentName: string;
  alias: string;
  avatarIcon: AvatarIconId;
  avatarImage: string | null;
  customAvatars: CustomAvatarItem[];
  hasOnboarded: boolean;
  checkIns: CheckinEntry[];
  selPreference: SelPreference;
  tasks: TaskItem[];
  baseTotalTasks: number;
  baseClaimedCount: number;
  busyByMonth: Record<string, Record<number, string[]>>;
  scheduledByMonth: Record<string, Record<number, string[]>>;
  milestones: CourseMilestone[];
  courseSettings: CourseSettings;
  teacherMessages: ChatMessage[];
  groupMessages: ChatMessage[];
  groupMessagesByGroup: Record<string, ChatMessage[]>;
  teacherUnreadForStudent: number;
  helpRequests: HelpRequest[];
  majorityAlerts: MajorityAlert[];
  midtermSubmitted: boolean;
  midtermScore: number;
  midtermSelectedIssues: string[];
  midtermNote: string;
  reviewCount: number;
  reviewOverallAvg: number;
  reviewFairnessAvg: number;
  reviewCommsAvg: number;
  reviewReliefAvg: number;
  lastReview: GroupReviewSubmission | null;
  groups: GroupRosterItem[];
}
