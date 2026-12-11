import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AdminState,
  AppLockState,
  BreakdownData,
  BrandState,
  ChatMessage,
  CustomThemeConfig,
  GoalItem,
  HabitItem,
  LibraryItem,
  OwnerSession,
  ProRequest,
  ScreenId,
  StudentRecord,
  StudentSession,
  SubjectItem,
  SubjectName,
  TaskItem,
  TimetableBlock,
} from '../types';

export const AVATAR_AARAV_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrABRH97e4_klNzvqxRSpSjFCb18LeBBVZC0mUrGlt-KLtZyLg2gPvNd2zu-AyEF4GyBzF0TZOuaEkSLYyyfvN1NJarDfHkfCi0wCThqLcRhIaFoG5eaKnoyrB_k-d2bNsKnJ-VaIEzvpjXz515dVjhSwBLn68T7yKR9q_KDJ3kvnk_V-qPAWcLnLNeruMJf3exNjegcjHdNzzXOmgPfLrmT_7XQy7DQIXG1BufBJC-gk_mDkRw';

export const SAMPLE_KVL_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA9oRovQFJCG-0nVoLjvTki-8S1asMb5qHoeKTrmUjy50p1j5Y4eQZHoExsticg3M9sGS0410Iy_PdHw5HwK2d4y2xovbWBMoxUVxlGHb7VHGceE9vjRQI_kw4fXv9iiZvck_ROEXmnABPbDHPo8MWNFKsqjLoOs7GMPkS225H8kNVipCn1KLEyU__URI945dDxNIfOWAC7LYjNVxvfg0UGP5Y4zGc0fNvTOeje4Z76cwsgzFQq11km6ABPujaD1A';

export const PRO_FEATURES = [
  { key: 'flashcards', label: 'Flashcards' },
  { key: 'mock_tests', label: 'Mock Tests' },
  { key: 'cgpa', label: 'CGPA Predictor' },
  { key: 'ai_teacher', label: 'AI Teacher' },
  { key: 'pdf_prep', label: 'PDF Exam Prep' },
  { key: 'unlimited', label: 'Unlimited Scans' },
];

export const THEME_VIBES: Record<string, CustomThemeConfig | null> = {
  default: null,
  aesthetic: { label: 'Aesthetic', bg: '#FDF7FA', surface: '#FFFFFF', accent: '#9D4EDD' },
  casual: { label: 'Casual', bg: '#F3FAF6', surface: '#FFFFFF', accent: '#0D9488' },
  professional: { label: 'Professional', bg: '#EFF3F8', surface: '#FFFFFF', accent: '#1E3A8A' },
};

export const SUBJECT_ICON_OPTIONS = [
  { icon: 'menu_book', label: 'Book' },
  { icon: 'functions', label: 'Maths' },
  { icon: 'bolt', label: 'Electrical' },
  { icon: 'code', label: 'Coding' },
  { icon: 'science', label: 'Science' },
  { icon: 'memory', label: 'Hardware' },
  { icon: 'architecture', label: 'Design' },
  { icon: 'biotech', label: 'Lab' },
];

const LEGACY_V1_KEYS = [
  'campusmate_state_v1',
  'campusmate_library_v1',
  'campusmate_chat_v1',
  'campusmate_tasks_v1',
  'campusmate_habits_v1',
  'campusmate_admin_v1',
  'campusmate_users_v1',
  'campusmate_auth_v1',
];

const STORAGE_KEYS = {
  CLEAN_MIGRATED: 'campusmate_clean_v2',
  STATE: 'campusmate_state_v2',
  SUBJECTS: 'campusmate_subjects_v2',
  LIBRARY: 'campusmate_library_v2',
  GOALS: 'campusmate_goals_v2',
  CHAT: 'campusmate_chat_v2',
  TASKS: 'campusmate_tasks_v2',
  HABITS: 'campusmate_habits_v2',
  TIMETABLE: 'campusmate_timetable_v2',
  BREAKDOWN: 'campusmate_breakdown_v2',
  AUTH: 'campusmate_auth_v2',
  OWNER_AUTH: 'campusmate_owner_auth_v1',
  ADMIN: 'campusmate_admin_v2',
  USERS: 'campusmate_users_v2',
  THEME: 'campusmate_theme_v1',
  BRAND: 'campusmate_brand_v1',
  LOCK: 'campusmate_applock_v1',
  FULL_THEME: 'campusmate_fulltheme_v1',
};

const DEFAULT_ADMIN: AdminState = {
  codes: [
    { code: 'CAMPUS-OWNER-2026', active: true, uses: 0 },
    { code: 'CM-PRO-FREE', active: true, uses: 0 },
  ],
  students: [],
  proRequests: [],
  freeLimit: 3,
  ocrEnabled: true,
  beginnerMode: true,
};

const DEFAULT_STUDENT_SESSION: StudentSession = {
  signedIn: true,
  name: 'Student',
  branch: 'My Workspace',
  email: '',
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [];

function clearLegacySampleDataOnce() {
  try {
    if (!localStorage.getItem(STORAGE_KEYS.CLEAN_MIGRATED)) {
      LEGACY_V1_KEYS.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(STORAGE_KEYS.CLEAN_MIGRATED, '1');
    }
    // Always clear stored Gemini chat history so personal/prior history is never retained across sessions
    localStorage.removeItem(STORAGE_KEYS.CHAT);
  } catch {
    // ignore storage errors
  }
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function getContrastText(hex: string) {
  const clean = (hex || '#FFFFFF').replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 255;
  const g = parseInt(clean.substring(2, 4), 16) || 255;
  const b = parseInt(clean.substring(4, 6), 16) || 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#0F172A' : '#FFFFFF';
}

interface AppContextValue {
  screen: ScreenId;
  navigate: (screen: ScreenId, opts?: { subject?: SubjectName; prefillChat?: string }) => void;
  selectedUploadSubject: SubjectName;
  setSelectedUploadSubject: (s: SubjectName) => void;
  chatSubject: SubjectName;
  setChatSubject: (s: SubjectName) => void;
  pendingChatPrompt: string | null;
  clearPendingChatPrompt: () => void;

  sideMenuOpen: boolean;
  setSideMenuOpen: (open: boolean) => void;
  askModalOpen: boolean;
  setAskModalOpen: (open: boolean) => void;
  planModalOpen: boolean;
  setPlanModalOpen: (open: boolean) => void;
  lockScreenOpen: boolean;
  setLockScreenOpen: (open: boolean) => void;

  plan: 'Free Plan' | 'CampusMate Pro';
  ownerPass: boolean;
  activeAllowedFeatures: string[];
  hasProFeature: (featureKey: string) => boolean;
  latestUserProRequest: ProRequest | null;
  uploadsUsedToday: number;
  incrementUploadsUsed: () => void;
  choosePlan: (plan: 'Free Plan' | 'CampusMate Pro', viaOwnerCode?: boolean) => void;
  redeemOwnerCode: (code: string) => { ok: boolean; message: string };
  requestProAccess: (input: {
    name: string;
    email: string;
    branch?: string;
    note?: string;
    requestedFeatures: string[];
  }) => { ok: boolean; message: string };
  approveProRequest: (requestId: string, grantedFeatures?: string[]) => void;
  declineProRequest: (requestId: string) => void;
  toggleStudentProPermission: (studentId: string) => void;
  toggleStudentFeaturePermission: (studentId: string, featureKey: string) => void;
  addStudentByOwner: (input: {
    name: string;
    email: string;
    college?: string;
    grantAllPro?: boolean;
  }) => { ok: boolean; message?: string };

  subjects: SubjectItem[];
  addSubject: (input: {
    name: string;
    code?: string;
    icon?: string;
    tone?: 'primary' | 'secondary';
  }) => { ok: boolean; message?: string; item?: SubjectItem };
  renameSubject: (id: string, newName: string, newCode?: string) => { ok: boolean; message?: string };
  deleteSubject: (id: string) => void;

  goals: GoalItem[];
  addGoal: (label: string, duration?: string) => void;
  toggleGoal: (id: string) => void;
  deleteGoal: (id: string) => void;

  libraryItems: LibraryItem[];
  addLibraryItem: (item: Omit<LibraryItem, 'id'>) => void;
  deleteLibraryItem: (id: string) => void;
  toggleLibraryBookmark: (id: string) => void;

  tasks: TaskItem[];
  addTask: (title: string, due?: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  habits: HabitItem[];
  addHabit: (label: string) => void;
  toggleHabit: (id: string) => void;
  deleteHabit: (id: string) => void;

  timetableBlocks: TimetableBlock[];
  addTimetableBlock: (block: Omit<TimetableBlock, 'id'>) => void;
  deleteTimetableBlock: (id: string) => void;

  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  resetChat: () => void;

  breakdown: BreakdownData | null;
  setBreakdown: React.Dispatch<React.SetStateAction<BreakdownData | null>>;

  clearAllData: () => void;

  studentSession: StudentSession;
  signInStudent: (email: string, password?: string) => void;
  signUpStudent: (name: string, branch: string, email: string, password: string) => void;
  signOutStudent: () => void;

  ownerSession: OwnerSession;
  signInOwner: (email: string) => void;
  signOutOwner: () => void;

  adminState: AdminState;
  setAdminState: React.Dispatch<React.SetStateAction<AdminState>>;

  themeMode: 'light' | 'dark';
  setThemeMode: (mode: 'light' | 'dark') => void;
  customTheme: CustomThemeConfig | null;
  applyThemeVibe: (vibeId: string) => void;
  applyCustomColors: (cfg: CustomThemeConfig) => void;
  resetCustomColors: () => void;
  brandState: BrandState;
  setAccent: (accent: BrandState['accent'], accentLabel: string) => void;
  setLogoIcon: (icon: BrandState['logoIcon']) => void;
  appLock: AppLockState;
  toggleAppLock: (enabled: boolean) => void;
  saveAppPin: (pin: string) => void;
  removeAppLock: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  clearLegacySampleDataOnce();

  const [screen, setScreen] = useState<ScreenId>(() => {
    const hash = window.location.hash.replace('#', '') as ScreenId;
    const valid: ScreenId[] = [
      'home',
      'upload',
      'ask-ai',
      'subjects',
      'study-tools',
      'planner',
      'plans',
      'settings',
      'auth',
      'owner-auth',
      'owner-admin',
    ];
    return valid.includes(hash) ? hash : 'home';
  });

  const [subjects, setSubjects] = useState<SubjectItem[]>(() =>
    safeRead<SubjectItem[]>(STORAGE_KEYS.SUBJECTS, [])
  );

  const [selectedUploadSubject, setSelectedUploadSubject] = useState<SubjectName>(() => {
    const saved = safeRead<SubjectItem[]>(STORAGE_KEYS.SUBJECTS, []);
    return saved[0]?.name || 'General';
  });

  const [chatSubject, setChatSubject] = useState<SubjectName>(() => {
    const saved = safeRead<SubjectItem[]>(STORAGE_KEYS.SUBJECTS, []);
    return saved[0]?.name || 'General';
  });

  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);

  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const [askModalOpen, setAskModalOpen] = useState(false);
  const [planModalOpen, setPlanModalOpen] = useState(false);

  const savedAppState = safeRead<{
    plan?: 'Free Plan' | 'CampusMate Pro';
    ownerPass?: boolean;
    uploadsUsedToday?: number;
  }>(STORAGE_KEYS.STATE, {});

  const [plan, setPlan] = useState<'Free Plan' | 'CampusMate Pro'>(savedAppState.plan || 'Free Plan');
  const [ownerPass, setOwnerPass] = useState<boolean>(!!savedAppState.ownerPass);
  const [uploadsUsedToday, setUploadsUsedToday] = useState<number>(savedAppState.uploadsUsedToday ?? 0);

  const [goals, setGoals] = useState<GoalItem[]>(() =>
    safeRead<GoalItem[]>(STORAGE_KEYS.GOALS, [])
  );

  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>(() =>
    safeRead<LibraryItem[]>(STORAGE_KEYS.LIBRARY, [])
  );

  const [tasks, setTasks] = useState<TaskItem[]>(() =>
    safeRead<TaskItem[]>(STORAGE_KEYS.TASKS, [])
  );

  const [habits, setHabits] = useState<HabitItem[]>(() =>
    safeRead<HabitItem[]>(STORAGE_KEYS.HABITS, [])
  );

  const [timetableBlocks, setTimetableBlocks] = useState<TimetableBlock[]>(() =>
    safeRead<TimetableBlock[]>(STORAGE_KEYS.TIMETABLE, [])
  );

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const [breakdown, setBreakdown] = useState<BreakdownData | null>(() =>
    safeRead<BreakdownData | null>(STORAGE_KEYS.BREAKDOWN, null)
  );

  const [studentSession, setStudentSession] = useState<StudentSession>(() => {
    const saved = safeRead<StudentSession>(STORAGE_KEYS.AUTH, DEFAULT_STUDENT_SESSION);
    if (saved.branch && /b\.?tech|sem ?1/i.test(saved.branch)) {
      return { ...saved, branch: 'My Workspace' };
    }
    return saved;
  });

  const [ownerSession, setOwnerSession] = useState<OwnerSession>(() =>
    safeRead<OwnerSession>(STORAGE_KEYS.OWNER_AUTH, {
      signedIn: false,
      email: '',
    })
  );

  const [adminState, setAdminState] = useState<AdminState>(() => {
    const base = safeRead<AdminState>(STORAGE_KEYS.ADMIN, DEFAULT_ADMIN);
    const proRequests = Array.isArray(base.proRequests) ? base.proRequests : [];
    const syncedUsers = safeRead<StudentRecord[]>(STORAGE_KEYS.USERS, []);
    if (Array.isArray(syncedUsers) && syncedUsers.length) {
      const merged = [...base.students];
      syncedUsers.forEach((u) => {
        if (!merged.some((s) => s.email === u.email && s.id === u.id)) {
          merged.unshift(u);
        }
      });
      return { ...base, students: merged, proRequests };
    }
    return { ...base, proRequests };
  });

  const [themeMode, setThemeModeState] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [customTheme, setCustomTheme] = useState<CustomThemeConfig | null>(() =>
    safeRead<CustomThemeConfig | null>(STORAGE_KEYS.FULL_THEME, null)
  );

  const [brandState, setBrandState] = useState<BrandState>(() =>
    safeRead<BrandState>(STORAGE_KEYS.BRAND, {
      accent: 'primary',
      accentLabel: 'Cobalt Blue',
      logoIcon: 'school',
    })
  );

  const [appLock, setAppLock] = useState<AppLockState>(() =>
    safeRead<AppLockState>(STORAGE_KEYS.LOCK, { enabled: false, pin: '1234' })
  );

  const [lockScreenOpen, setLockScreenOpen] = useState<boolean>(() => {
    const lock = safeRead<AppLockState>(STORAGE_KEYS.LOCK, { enabled: false, pin: '1234' });
    return !!lock.enabled && !!lock.pin;
  });

  // Keep active upload/chat subjects valid when subjects list changes
  useEffect(() => {
    if (subjects.length > 0) {
      if (selectedUploadSubject === 'General' || !subjects.some((s) => s.name === selectedUploadSubject)) {
        setSelectedUploadSubject(subjects[0].name);
      }
      if (chatSubject === 'General' || !subjects.some((s) => s.name === chatSubject)) {
        setChatSubject(subjects[0].name);
      }
    } else {
      if (selectedUploadSubject !== 'General') setSelectedUploadSubject('General');
      if (chatSubject !== 'General') setChatSubject('General');
    }
  }, [subjects, selectedUploadSubject, chatSubject]);

  // Sync theme mode to <html class="dark">
  useEffect(() => {
    const html = document.documentElement;
    if (themeMode === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, themeMode);
    } catch {
      // ignore
    }
  }, [themeMode]);

  // Sync custom theme variables to <html>
  useEffect(() => {
    const html = document.documentElement;
    if (!customTheme) {
      html.removeAttribute('data-custom-theme');
      html.style.removeProperty('--cm-bg');
      html.style.removeProperty('--cm-surface');
      html.style.removeProperty('--cm-accent');
      html.style.removeProperty('--cm-text');
      html.style.removeProperty('--cm-on-accent');
      try {
        localStorage.removeItem(STORAGE_KEYS.FULL_THEME);
      } catch {
        // ignore
      }
      return;
    }
    html.setAttribute('data-custom-theme', 'true');
    html.style.setProperty('--cm-bg', customTheme.bg);
    html.style.setProperty('--cm-surface', customTheme.surface);
    html.style.setProperty('--cm-accent', customTheme.accent);
    html.style.setProperty('--cm-text', getContrastText(customTheme.bg));
    html.style.setProperty('--cm-on-accent', getContrastText(customTheme.accent));
    safeWrite(STORAGE_KEYS.FULL_THEME, customTheme);
  }, [customTheme]);

  // Persist core app state
  useEffect(() => {
    safeWrite(STORAGE_KEYS.STATE, {
      plan,
      ownerPass,
      uploadsUsedToday,
    });
  }, [plan, ownerPass, uploadsUsedToday]);

  useEffect(() => safeWrite(STORAGE_KEYS.SUBJECTS, subjects), [subjects]);
  useEffect(() => safeWrite(STORAGE_KEYS.GOALS, goals), [goals]);
  useEffect(() => safeWrite(STORAGE_KEYS.LIBRARY, libraryItems), [libraryItems]);
  useEffect(() => safeWrite(STORAGE_KEYS.TASKS, tasks), [tasks]);
  useEffect(() => safeWrite(STORAGE_KEYS.HABITS, habits), [habits]);
  useEffect(() => safeWrite(STORAGE_KEYS.TIMETABLE, timetableBlocks), [timetableBlocks]);
  useEffect(() => safeWrite(STORAGE_KEYS.BREAKDOWN, breakdown), [breakdown]);
  useEffect(() => safeWrite(STORAGE_KEYS.AUTH, studentSession), [studentSession]);
  useEffect(() => safeWrite(STORAGE_KEYS.OWNER_AUTH, ownerSession), [ownerSession]);
  useEffect(() => {
    safeWrite(STORAGE_KEYS.ADMIN, adminState);
    safeWrite(STORAGE_KEYS.USERS, adminState.students);
  }, [adminState]);
  useEffect(() => safeWrite(STORAGE_KEYS.BRAND, brandState), [brandState]);
  useEffect(() => safeWrite(STORAGE_KEYS.LOCK, appLock), [appLock]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as ScreenId;
      if (hash) setScreen(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (
    next: ScreenId,
    opts?: { subject?: SubjectName; prefillChat?: string }
  ) => {
    if (opts?.subject) {
      if (next === 'upload') setSelectedUploadSubject(opts.subject);
      if (next === 'ask-ai') setChatSubject(opts.subject);
    }
    if (opts?.prefillChat) {
      setPendingChatPrompt(opts.prefillChat);
    }
    setSideMenuOpen(false);
    setScreen(next);
    window.location.hash = next;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const clearPendingChatPrompt = () => setPendingChatPrompt(null);

  const addSubject = (input: {
    name: string;
    code?: string;
    icon?: string;
    tone?: 'primary' | 'secondary';
  }): { ok: boolean; message?: string; item?: SubjectItem } => {
    const cleanName = input.name.trim();
    if (!cleanName) {
      return { ok: false, message: 'Please enter a subject name.' };
    }
    if (subjects.some((s) => s.name.toLowerCase() === cleanName.toLowerCase())) {
      return { ok: false, message: 'That subject already exists.' };
    }
    const nextItem: SubjectItem = {
      id: 'sub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: cleanName,
      code: input.code?.trim() || '',
      icon: input.icon || 'menu_book',
      tone: input.tone || (subjects.length % 2 === 0 ? 'primary' : 'secondary'),
    };
    setSubjects((prev) => [...prev, nextItem]);
    return { ok: true, item: nextItem };
  };

  const renameSubject = (
    id: string,
    newName: string,
    newCode?: string
  ): { ok: boolean; message?: string } => {
    const cleanName = newName.trim();
    if (!cleanName) {
      return { ok: false, message: 'Subject name cannot be empty.' };
    }
    const target = subjects.find((s) => s.id === id);
    if (!target) return { ok: false, message: 'Subject not found.' };
    if (
      subjects.some(
        (s) => s.id !== id && s.name.toLowerCase() === cleanName.toLowerCase()
      )
    ) {
      return { ok: false, message: 'Another subject already uses that name.' };
    }
    const oldName = target.name;
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, name: cleanName, code: newCode !== undefined ? newCode.trim() : s.code }
          : s
      )
    );
    // Keep library items & active selections synced with renamed subject
    if (oldName !== cleanName) {
      setLibraryItems((prev) =>
        prev.map((item) =>
          item.subject === oldName ? { ...item, subject: cleanName } : item
        )
      );
      if (selectedUploadSubject === oldName) setSelectedUploadSubject(cleanName);
      if (chatSubject === oldName) setChatSubject(cleanName);
    }
    return { ok: true };
  };

  const deleteSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const addGoal = (label: string, duration = '15m') => {
    const clean = label.trim();
    if (!clean) return;
    setGoals((prev) => [
      { id: 'g_' + Date.now(), label: clean, duration: duration.trim() || '15m', done: false },
      ...prev,
    ]);
  };

  const toggleGoal = (id: string) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, done: !g.done } : g)));
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  // Derive live Pro status and allowed features for the active student
  const currentStudentRecord = adminState.students.find((s) => {
    if (studentSession.email) {
      return s.email.toLowerCase() === studentSession.email.toLowerCase();
    }
    return s.id === 'CM-CURRENT' || (studentSession.name && s.name.toLowerCase() === studentSession.name.toLowerCase());
  });

  const allFeatureKeys = PRO_FEATURES.map((f) => f.key);
  const effectivePlan: 'Free Plan' | 'CampusMate Pro' =
    ownerPass || currentStudentRecord?.pro ? 'CampusMate Pro' : 'Free Plan';

  const activeAllowedFeatures: string[] =
    effectivePlan === 'CampusMate Pro'
      ? allFeatureKeys
      : Array.isArray(currentStudentRecord?.allowedFeatures)
      ? currentStudentRecord.allowedFeatures
      : [];

  const hasProFeature = (featureKey: string) =>
    effectivePlan === 'CampusMate Pro' || activeAllowedFeatures.includes(featureKey);

  const latestUserProRequest: ProRequest | null =
    adminState.proRequests.find((r) => {
      if (studentSession.email) {
        return r.studentEmail.toLowerCase() === studentSession.email.toLowerCase();
      }
      if (currentStudentRecord) {
        return r.studentId === currentStudentRecord.id;
      }
      return r.studentId === 'CM-CURRENT';
    }) || null;

  const choosePlan = (planName: 'Free Plan' | 'CampusMate Pro', viaOwnerCode = false) => {
    // Only allow switching down to Free Plan or activating via verified Owner Code
    if (planName === 'Free Plan') {
      setPlan('Free Plan');
      setOwnerPass(false);
    } else if (viaOwnerCode) {
      setPlan('CampusMate Pro');
      setOwnerPass(true);
    }
  };

  const redeemOwnerCode = (rawCode: string): { ok: boolean; message: string } => {
    const code = rawCode.trim().toUpperCase();
    const matchIdx = adminState.codes.findIndex((c) => c.code === code && c.active);
    if (matchIdx >= 0) {
      setPlan('CampusMate Pro');
      setOwnerPass(true);
      setAdminState((prev) => {
        const nextCodes = [...prev.codes];
        nextCodes[matchIdx] = { ...nextCodes[matchIdx], uses: nextCodes[matchIdx].uses + 1 };
        const matchedEmail = studentSession.email.trim().toLowerCase();
        const nextStudents = prev.students.map((s) =>
          (matchedEmail && s.email.toLowerCase() === matchedEmail) || s.id === 'CM-CURRENT'
            ? { ...s, pro: true, allowedFeatures: allFeatureKeys }
            : s
        );
        return { ...prev, codes: nextCodes, students: nextStudents };
      });
      return {
        ok: true,
        message: 'Owner pass verified! CampusMate Pro is now unlocked.',
      };
    }
    return {
      ok: false,
      message: 'Invalid or revoked owner code. Ask the owner for permission or a valid code.',
    };
  };

  const requestProAccess = (input: {
    name: string;
    email: string;
    branch?: string;
    note?: string;
    requestedFeatures: string[];
  }): { ok: boolean; message: string } => {
    const cleanName = input.name.trim() || studentSession.name || 'Student';
    const cleanEmail = input.email.trim() || studentSession.email || 'student@device.local';
    const cleanBranch = input.branch?.trim() || studentSession.branch || 'My Workspace';
    const feats = input.requestedFeatures.length > 0 ? input.requestedFeatures : allFeatureKeys;

    // Keep student session synced with name/email submitted in request
    setStudentSession((prev) => ({
      ...prev,
      signedIn: true,
      name: cleanName,
      email: cleanEmail,
      branch: cleanBranch,
    }));

    setAdminState((prev) => {
      let student = prev.students.find(
        (s) => s.email.toLowerCase() === cleanEmail.toLowerCase()
      );
      let nextStudents = [...prev.students];
      if (!student) {
        student = {
          id: `CM-${Math.floor(1100 + Math.random() * 8800)}`,
          name: cleanName,
          email: cleanEmail,
          password: '',
          college: cleanBranch,
          pro: false,
          allowedFeatures: [],
        };
        nextStudents = [student, ...nextStudents];
      }

      const newReq: ProRequest = {
        id: 'req_' + Date.now(),
        studentId: student.id,
        studentName: cleanName,
        studentEmail: cleanEmail,
        branch: cleanBranch,
        note: input.note?.trim() || '',
        requestedFeatures: feats,
        status: 'pending',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      // Replace any older pending request from the same student to keep queue tidy
      const remainingReqs = prev.proRequests.filter(
        (r) => !(r.studentEmail.toLowerCase() === cleanEmail.toLowerCase() && r.status === 'pending')
      );

      return {
        ...prev,
        students: nextStudents,
        proRequests: [newReq, ...remainingReqs],
      };
    });

    return {
      ok: true,
      message: 'Pro permission request sent to the Owner. You will unlock Pro once approved.',
    };
  };

  const approveProRequest = (requestId: string, grantedFeatures?: string[]) => {
    setAdminState((prev) => {
      const targetReq = prev.proRequests.find((r) => r.id === requestId);
      if (!targetReq) return prev;
      const featuresToGrant =
        grantedFeatures && grantedFeatures.length > 0
          ? grantedFeatures
          : targetReq.requestedFeatures.length > 0
          ? targetReq.requestedFeatures
          : allFeatureKeys;
      const isFullPro = featuresToGrant.length === allFeatureKeys.length;

      let foundStudent = false;
      const nextStudents = prev.students.map((s) => {
        if (
          s.id === targetReq.studentId ||
          s.email.toLowerCase() === targetReq.studentEmail.toLowerCase()
        ) {
          foundStudent = true;
          const merged = Array.from(new Set([...(s.allowedFeatures || []), ...featuresToGrant]));
          return {
            ...s,
            allowedFeatures: isFullPro ? allFeatureKeys : merged,
            pro: isFullPro || merged.length === allFeatureKeys.length,
          };
        }
        return s;
      });

      if (!foundStudent) {
        nextStudents.unshift({
          id: targetReq.studentId,
          name: targetReq.studentName,
          email: targetReq.studentEmail,
          password: '',
          college: targetReq.branch,
          pro: isFullPro,
          allowedFeatures: featuresToGrant,
        });
      }

      return {
        ...prev,
        students: nextStudents,
        proRequests: prev.proRequests.map((r) =>
          r.id === requestId
            ? { ...r, status: 'approved', requestedFeatures: featuresToGrant }
            : r
        ),
      };
    });
  };

  const declineProRequest = (requestId: string) => {
    setAdminState((prev) => ({
      ...prev,
      proRequests: prev.proRequests.map((r) =>
        r.id === requestId ? { ...r, status: 'declined' } : r
      ),
    }));
  };

  const toggleStudentProPermission = (studentId: string) => {
    setAdminState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const nextPro = !s.pro;
        return {
          ...s,
          pro: nextPro,
          allowedFeatures: nextPro ? allFeatureKeys : [],
        };
      }),
    }));
  };

  const toggleStudentFeaturePermission = (studentId: string, featureKey: string) => {
    setAdminState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const current = Array.isArray(s.allowedFeatures) ? [...s.allowedFeatures] : [];
        const pos = current.indexOf(featureKey);
        if (pos >= 0) current.splice(pos, 1);
        else current.push(featureKey);
        return {
          ...s,
          allowedFeatures: current,
          pro: current.length === allFeatureKeys.length,
        };
      }),
    }));
  };

  const addStudentByOwner = (input: {
    name: string;
    email: string;
    college?: string;
    grantAllPro?: boolean;
  }): { ok: boolean; message?: string } => {
    const cleanName = input.name.trim();
    const cleanEmail = input.email.trim();
    if (!cleanName || !cleanEmail) {
      return { ok: false, message: 'Enter both student name and email.' };
    }
    if (adminState.students.some((s) => s.email.toLowerCase() === cleanEmail.toLowerCase())) {
      return { ok: false, message: 'A student with that email already exists.' };
    }
    const grantAll = !!input.grantAllPro;
    setAdminState((prev) => ({
      ...prev,
      students: [
        {
          id: `CM-${Math.floor(1100 + Math.random() * 8800)}`,
          name: cleanName,
          email: cleanEmail,
          password: '',
          college: input.college?.trim() || 'Student Workspace',
          pro: grantAll,
          allowedFeatures: grantAll ? allFeatureKeys : [],
        },
        ...prev.students,
      ],
    }));
    return { ok: true };
  };

  const incrementUploadsUsed = () => {
    setUploadsUsedToday((prev) => prev + 1);
  };

  const addLibraryItem = (item: Omit<LibraryItem, 'id'>) => {
    setLibraryItems((prev) => [{ id: 'i_' + Date.now(), ...item }, ...prev]);
  };

  const deleteLibraryItem = (id: string) => {
    setLibraryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleLibraryBookmark = (id: string) => {
    setLibraryItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, bookmarked: !item.bookmarked } : item))
    );
  };

  const addTask = (title: string, due = 'Reminder set · Today') => {
    const clean = title.trim();
    if (!clean) return;
    setTasks((prev) => [
      { id: 't_' + Date.now(), title: clean, due: due.trim() || 'Reminder set · Today', done: false, reminder: true },
      ...prev,
    ]);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const addHabit = (label: string) => {
    const clean = label.trim();
    if (!clean) return;
    setHabits((prev) => [{ id: 'h_' + Date.now(), label: clean, done: false }, ...prev]);
  };

  const toggleHabit = (id: string) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const addTimetableBlock = (block: Omit<TimetableBlock, 'id'>) => {
    setTimetableBlocks((prev) => [...prev, { id: 'tb_' + Date.now(), ...block }]);
  };

  const deleteTimetableBlock = (id: string) => {
    setTimetableBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const resetChat = () => {
    setChatMessages([]);
  };

  const clearAllData = () => {
    setSubjects([]);
    setGoals([]);
    setLibraryItems([]);
    setTasks([]);
    setHabits([]);
    setTimetableBlocks([]);
    setChatMessages([]);
    setBreakdown(null);
    setUploadsUsedToday(0);
    setSelectedUploadSubject('General');
    setChatSubject('General');
    setAdminState((prev) => ({ ...prev, students: [], proRequests: [] }));
    setPlan('Free Plan');
    setOwnerPass(false);
  };

  const signInStudent = (email: string) => {
    const clean = email.trim();
    const existing = adminState.students.find(
      (s) => s.email.toLowerCase() === clean.toLowerCase()
    );
    const derivedName =
      existing?.name ||
      clean
        .split('@')[0]
        .replace(/\./g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()) ||
      'Student';
    setStudentSession({
      signedIn: true,
      name: derivedName,
      branch: existing?.college || 'My Workspace',
      email: clean,
    });
  };

  const signUpStudent = (name: string, branch: string, email: string, password: string) => {
    const cleanEmail = email.trim();
    const cleanName = name.trim() || 'Student';
    const cleanBranch = branch.trim() || 'My Workspace';
    setStudentSession({
      signedIn: true,
      name: cleanName,
      branch: cleanBranch,
      email: cleanEmail,
    });
    setAdminState((prev) => {
      if (prev.students.some((s) => s.email.toLowerCase() === cleanEmail.toLowerCase())) {
        return prev;
      }
      const nextId = `CM-${Math.floor(1150 + Math.random() * 800)}`;
      return {
        ...prev,
        students: [
          {
            id: nextId,
            name: cleanName,
            email: cleanEmail,
            password,
            college: cleanBranch,
            pro: false,
            allowedFeatures: [],
          },
          ...prev.students,
        ],
      };
    });
  };

  const signOutStudent = () => {
    setStudentSession({ signedIn: false, name: '', branch: '', email: '' });
  };

  const signInOwner = (email: string) => {
    setOwnerSession({ signedIn: true, email: email.trim() || 'owner@campusmate.ai' });
  };

  const signOutOwner = () => {
    setOwnerSession({ signedIn: false, email: '' });
  };

  const setThemeMode = (mode: 'light' | 'dark') => {
    setThemeModeState(mode);
  };

  const applyThemeVibe = (vibeId: string) => {
    setCustomTheme(THEME_VIBES[vibeId] || null);
  };

  const applyCustomColors = (cfg: CustomThemeConfig) => {
    setCustomTheme(cfg);
  };

  const resetCustomColors = () => {
    setCustomTheme(null);
  };

  const setAccent = (accent: BrandState['accent'], accentLabel: string) => {
    setBrandState((prev) => ({ ...prev, accent, accentLabel }));
  };

  const setLogoIcon = (logoIcon: BrandState['logoIcon']) => {
    setBrandState((prev) => ({ ...prev, logoIcon }));
  };

  const toggleAppLock = (enabled: boolean) => {
    setAppLock((prev) => ({
      enabled,
      pin: enabled && !prev.pin ? '1234' : prev.pin,
    }));
  };

  const saveAppPin = (pin: string) => {
    setAppLock({ enabled: true, pin });
  };

  const removeAppLock = () => {
    setAppLock({ enabled: false, pin: '' });
  };

  return (
    <AppContext.Provider
      value={{
        screen,
        navigate,
        selectedUploadSubject,
        setSelectedUploadSubject,
        chatSubject,
        setChatSubject,
        pendingChatPrompt,
        clearPendingChatPrompt,
        sideMenuOpen,
        setSideMenuOpen,
        askModalOpen,
        setAskModalOpen,
        planModalOpen,
        setPlanModalOpen,
        lockScreenOpen,
        setLockScreenOpen,
        plan: effectivePlan,
        ownerPass,
        activeAllowedFeatures,
        hasProFeature,
        latestUserProRequest,
        uploadsUsedToday,
        incrementUploadsUsed,
        choosePlan,
        redeemOwnerCode,
        requestProAccess,
        approveProRequest,
        declineProRequest,
        toggleStudentProPermission,
        toggleStudentFeaturePermission,
        addStudentByOwner,
        subjects,
        addSubject,
        renameSubject,
        deleteSubject,
        goals,
        addGoal,
        toggleGoal,
        deleteGoal,
        libraryItems,
        addLibraryItem,
        deleteLibraryItem,
        toggleLibraryBookmark,
        tasks,
        addTask,
        toggleTask,
        deleteTask,
        habits,
        addHabit,
        toggleHabit,
        deleteHabit,
        timetableBlocks,
        addTimetableBlock,
        deleteTimetableBlock,
        chatMessages,
        setChatMessages,
        resetChat,
        breakdown,
        setBreakdown,
        clearAllData,
        studentSession,
        signInStudent,
        signUpStudent,
        signOutStudent,
        ownerSession,
        signInOwner,
        signOutOwner,
        adminState,
        setAdminState,
        themeMode,
        setThemeMode,
        customTheme,
        applyThemeVibe,
        applyCustomColors,
        resetCustomColors,
        brandState,
        setAccent,
        setLogoIcon,
        appLock,
        toggleAppLock,
        saveAppPin,
        removeAppLock,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
