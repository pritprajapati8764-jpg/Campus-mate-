export type ScreenId =
  | 'home'
  | 'upload'
  | 'ask-ai'
  | 'subjects'
  | 'study-tools'
  | 'planner'
  | 'plans'
  | 'settings'
  | 'auth'
  | 'owner-auth'
  | 'owner-admin';

export type SubjectName = string;

export interface SubjectItem {
  id: string;
  name: string;
  code?: string;
  icon: string;
  tone: 'primary' | 'secondary';
}

export interface TimetableBlock {
  id: string;
  day: number;
  title: string;
  subtitle: string;
  time: string;
  tone: 'primary' | 'secondary';
}

export interface GoalItem {
  id: string;
  label: string;
  duration: string;
  done: boolean;
}

export interface BookmarkItem {
  id: string;
  subject: string;
  title: string;
  subtitle: string;
  active: boolean;
  targetScreen: ScreenId;
}

export interface LibraryItem {
  id: string;
  subject: SubjectName | string;
  type: 'PDF Notes' | 'AI Solution' | 'Formulas' | 'Revision' | string;
  title: string;
  meta: string;
  bookmarked: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  due: string;
  done: boolean;
  reminder: boolean;
}

export interface HabitItem {
  id: string;
  label: string;
  done: boolean;
}

export interface StudentSession {
  signedIn: boolean;
  name: string;
  branch: string;
  email: string;
}

export interface OwnerSession {
  signedIn: boolean;
  email: string;
}

export interface OwnerCode {
  code: string;
  active: boolean;
  uses: number;
}

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  college: string;
  pro: boolean;
  allowedFeatures: string[];
}

export interface ProRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  branch: string;
  note: string;
  requestedFeatures: string[];
  status: 'pending' | 'approved' | 'declined';
  createdAt: string;
}

export interface AdminState {
  codes: OwnerCode[];
  students: StudentRecord[];
  proRequests: ProRequest[];
  freeLimit: number;
  ocrEnabled: boolean;
  beginnerMode: boolean;
}

export interface CustomThemeConfig {
  label: string;
  bg: string;
  surface: string;
  accent: string;
}

export interface BrandState {
  accent: 'primary' | 'secondary' | 'success' | 'warning';
  accentLabel: string;
  logoIcon: 'school' | 'auto_stories' | 'terminal' | 'psychology';
}

export interface AppLockState {
  enabled: boolean;
  pin: string;
}

export interface ChatCardStep {
  label: string;
  detail: string;
}

export interface ChatMessage {
  id: string;
  role: 'student' | 'ai';
  subject: string;
  text?: string;
  title?: string;
  analogy?: string;
  steps?: ChatCardStep[];
  formula?: string;
  summary?: string;
  bookmarked?: boolean;
}

export interface BreakdownData {
  subject: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  steps: Array<{ title: string; body: string }>;
  formulas: Array<{ label: string; formula: string; note: string }>;
  revision: string[];
  practice: {
    question: string;
    options: Array<{ label: string; isCorrect: boolean }>;
    explanation: string;
  };
}

export interface FlashcardItem {
  subject: string;
  question: string;
  answer: string;
}
