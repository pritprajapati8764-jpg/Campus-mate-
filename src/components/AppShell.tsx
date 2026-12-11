import React, { useState } from 'react';
import { AVATAR_AARAV_URL, useApp } from '../context/AppContext';
import { ScreenId } from '../types';
import { SafeImage } from './SafeImage';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  children: React.ReactNode;
  hideChrome?: boolean;
  hideBottomNav?: boolean;
  headerVariant?: 'student' | 'owner';
  subtitleOverride?: string;
  bottomSlot?: React.ReactNode;
  extraBottomPadding?: boolean;
}

export function AppShell({
  children,
  hideChrome = false,
  hideBottomNav = false,
  headerVariant = 'student',
  subtitleOverride,
  bottomSlot,
  extraBottomPadding = false,
}: AppShellProps) {
  const {
    screen,
    navigate,
    sideMenuOpen,
    setSideMenuOpen,
    askModalOpen,
    setAskModalOpen,
    planModalOpen,
    setPlanModalOpen,
    lockScreenOpen,
    setLockScreenOpen,
    plan,
    choosePlan,
    brandState,
    studentSession,
    appLock,
    adminState,
    chatSubject,
  } = useApp();

  // Ask AI Quick Modal state
  const [quickChatMessages, setQuickChatMessages] = useState<
    Array<{ id: string; sender: string; text: string; isAI: boolean }>
  >([
    {
      id: 'init',
      sender: 'CampusMate AI',
      text: `Hi ${studentSession.name ? studentSession.name.split(' ')[0] : 'there'}! Stuck on a topic? Ask anything in plain English—I'll explain it step-by-step.`,
      isAI: true,
    },
  ]);
  const [quickInput, setQuickInput] = useState('');
  const [quickLoading, setQuickLoading] = useState(false);
  const [quickError, setQuickError] = useState('');

  // App Lock overlay state
  const [unlockPin, setUnlockPin] = useState('');
  const [unlockError, setUnlockError] = useState(false);

  const logoBoxClasses: Record<string, string> = {
    primary: 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary',
    secondary:
      'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary',
    success: 'bg-success text-on-success',
    warning: 'bg-warning text-on-warning',
  };

  const sendQuickAsk = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || quickLoading) return;
    setQuickError('');
    const userMsgId = 'u_' + Date.now();
    setQuickChatMessages((prev) => [
      ...prev,
      { id: userMsgId, sender: 'You', text: clean, isAI: false },
    ]);
    setQuickInput('');
    setQuickLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          subject: chatSubject || 'General',
          beginnerMode: adminState.beginnerMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI response');
      }
      const composed = [
        data.analogy,
        data.formula ? `Formula: ${data.formula}` : '',
        data.summary,
      ]
        .filter(Boolean)
        .join(' ');
      setQuickChatMessages((prev) => [
        ...prev,
        {
          id: 'ai_' + Date.now(),
          sender: 'CampusMate AI',
          text: composed || 'Here is a simple breakdown of your question.',
          isAI: true,
        },
      ]);
    } catch (err: unknown) {
      setQuickError(err instanceof Error ? err.message : 'Unable to reach Gemini AI.');
    } finally {
      setQuickLoading(false);
    }
  };

  const handleVerifyLock = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockPin.trim() === appLock.pin) {
      setUnlockError(false);
      setUnlockPin('');
      setLockScreenOpen(false);
    } else {
      setUnlockError(true);
    }
  };

  const menuItems: Array<{
    id: ScreenId;
    label: string;
    icon: string;
    hoverTone: 'primary' | 'secondary';
  }> = [
    { id: 'home', label: 'Home Dashboard', icon: 'home', hoverTone: 'primary' },
    { id: 'upload', label: 'Upload & AI Breakdown', icon: 'upload_file', hoverTone: 'primary' },
    { id: 'ask-ai', label: 'AI Chat Explanation', icon: 'chat_bubble', hoverTone: 'secondary' },
    { id: 'subjects', label: 'Subject Vault & PDFs', icon: 'folder_special', hoverTone: 'primary' },
    { id: 'study-tools', label: 'AI Study & Exam Hub', icon: 'auto_awesome', hoverTone: 'secondary' },
    { id: 'planner', label: 'Planner & Focus Mode', icon: 'calendar_month', hoverTone: 'primary' },
    { id: 'plans', label: 'Plans & Pro Pass', icon: 'workspace_premium', hoverTone: 'secondary' },
    { id: 'settings', label: 'Settings & Export', icon: 'settings', hoverTone: 'primary' },
  ];

  const isNavActive = (id: ScreenId) => screen === id;

  return (
    <div className="min-h-screen bg-light-surface-container-low/50 dark:bg-dark-background">
      <div
        id="app-shell-root"
        className={`min-h-screen max-w-[430px] mx-auto bg-light-surface dark:bg-dark-surface flex flex-col sm:border-x sm:border-light-outline-variant/60 dark:sm:border-dark-outline-variant/60 transition-colors duration-state-change ${
          hideBottomNav ? 'pb-12' : extraBottomPadding ? 'pb-40' : 'pb-24'
        }`}
      >
        {/* Top App Header */}
        {!hideChrome && headerVariant === 'student' && (
          <header
            id="app-header"
            className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <button
                type="button"
                onClick={() => setSideMenuOpen(true)}
                aria-label="Open feature menu"
                className="w-9 h-9 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:bg-primary-95 hover:text-light-primary transition-colors duration-state-change shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  menu
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="flex items-center gap-gutter-sm text-left min-w-0"
              >
                <div
                  id="header-logo-box"
                  className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 transition-colors duration-state-change ${
                    logoBoxClasses[brandState.accent] || logoBoxClasses.primary
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {brandState.logoIcon}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block truncate">
                    CampusMate AI
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                    {subtitleOverride || studentSession.branch || 'My Workspace'}
                  </span>
                </div>
              </button>
            </div>

            <div className="flex items-center gap-gutter-xs shrink-0">
              <PWAInstallButton variant="compact" />
              <button
                type="button"
                onClick={() => (screen === 'home' ? setPlanModalOpen(true) : navigate('plans'))}
                className="inline-flex items-center gap-gutter-xs min-h-[36px] px-gutter-md py-gutter-xs rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-secondary-90 transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  workspace_premium
                </span>
                <span className="font-body text-label-md">{plan}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('auth')}
                aria-label="Open student account"
                className="rounded-full shrink-0"
              >
                <SafeImage
                  src={AVATAR_AARAV_URL}
                  alt={studentSession.name || 'Student'}
                  fallbackIcon="person"
                  className="w-9 h-9 rounded-full object-cover border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </button>
            </div>
          </header>
        )}

        {/* Owner Contextual Header */}
        {!hideChrome && headerVariant === 'owner' && (
          <header
            id="app-header"
            className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm">
              <div className="w-9 h-9 rounded-md bg-light-secondary text-light-on-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  admin_panel_settings
                </span>
              </div>
              <div>
                <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block">
                  Owner Console
                </span>
                <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary block">
                  CampusMate AI · Admin
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-gutter-xs min-h-[36px] px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-primary-95 hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                open_in_new
              </span>
              <span className="font-body text-label-md">Student App</span>
            </button>
          </header>
        )}

        {/* Screen Content */}
        {children}

        {/* Fixed Bottom Navigation Shell */}
        {!hideChrome && !hideBottomNav && (
          <div className="fixed bottom-0 left-0 right-0 z-40 max-w-[430px] mx-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant">
            {bottomSlot}
            <nav
              aria-label="Primary navigation"
              className="px-gutter-md py-gutter-sm grid grid-cols-4 gap-gutter-xs"
            >
              <button
                type="button"
                onClick={() => navigate('home')}
                className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
                  isNavActive('home')
                    ? 'text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: isNavActive('home') ? "'FILL' 1" : "'FILL' 0" }}
                  aria-hidden="true"
                >
                  home
                </span>
                <span className="font-body text-label-sm">Home</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('upload')}
                className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
                  isNavActive('upload')
                    ? 'text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: isNavActive('upload') ? "'FILL' 1" : "'FILL' 0" }}
                  aria-hidden="true"
                >
                  upload_file
                </span>
                <span className="font-body text-label-sm">Upload</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('ask-ai')}
                className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
                  isNavActive('ask-ai')
                    ? 'text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: isNavActive('ask-ai') ? "'FILL' 1" : "'FILL' 0" }}
                  aria-hidden="true"
                >
                  chat_bubble
                </span>
                <span className="font-body text-label-sm">Ask AI</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('plans')}
                className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors duration-state-change ${
                  isNavActive('plans')
                    ? 'text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: isNavActive('plans') ? "'FILL' 1" : "'FILL' 0" }}
                  aria-hidden="true"
                >
                  workspace_premium
                </span>
                <span className="font-body text-label-sm">Plans</span>
              </button>
            </nav>
          </div>
        )}

        {/* Three-Line Side Menu Drawer */}
        {sideMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div
              onClick={() => setSideMenuOpen(false)}
              className="fixed inset-0 bg-light-on-surface/40 dark:bg-black/60"
            />
            <aside className="relative z-10 w-72 max-w-[85vw] min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg overflow-y-auto">
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-gutter-sm">
                    <div
                      className={`w-8 h-8 rounded-md flex items-center justify-center ${
                        logoBoxClasses[brandState.accent] || logoBoxClasses.primary
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {brandState.logoIcon}
                      </span>
                    </div>
                    <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      CampusMate AI
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSideMenuOpen(false)}
                    aria-label="Close menu"
                    className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>

                <nav aria-label="All features" className="flex flex-col gap-gutter-xs">
                  {menuItems.map((item) => {
                    const active = screen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        className={`w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md font-body text-label-lg transition-colors duration-state-change ${
                          active
                            ? 'bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary'
                            : item.hoverTone === 'secondary'
                            ? 'text-light-on-surface dark:text-dark-on-surface hover:bg-secondary-95 dark:hover:bg-dark-surface-container hover:text-light-secondary'
                            : 'text-light-on-surface dark:text-dark-on-surface hover:bg-primary-95 dark:hover:bg-dark-surface-container hover:text-light-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="whitespace-nowrap">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
                <PWAInstallButton variant="drawer" />
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary font-body text-label-md"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person
                  </span>
                  <span>Student Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('owner-auth')}
                  className="w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary font-body text-label-md"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    admin_panel_settings
                  </span>
                  <span>Owner Console</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Ask AI Quick Chat Modal */}
        {askModalOpen && (
          <div className="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-end justify-center">
            <div className="w-full max-w-[430px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-t-xl p-gutter-lg flex flex-col gap-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-8 h-8 rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      auto_awesome
                    </span>
                  </span>
                  <div>
                    <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      CampusMate AI Tutor
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Beginner-friendly doubt solver
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setAskModalOpen(false);
                      navigate('ask-ai');
                    }}
                    className="min-h-[36px] px-gutter-sm rounded-full bg-primary-95 dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-body text-label-sm"
                  >
                    Full Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setAskModalOpen(false)}
                    aria-label="Close AI chat"
                    className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto flex flex-col gap-gutter-sm p-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container rounded-md">
                {quickChatMessages.map((m) => (
                  <div
                    key={m.id}
                    className={
                      m.isAI
                        ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md'
                        : 'bg-primary-95 dark:bg-dark-primary-container/30 rounded-md p-gutter-md self-end max-w-[88%]'
                    }
                  >
                    <span
                      className={`font-body text-label-sm block mb-1 ${
                        m.isAI
                          ? 'text-light-secondary dark:text-dark-secondary'
                          : 'text-light-primary dark:text-dark-primary'
                      }`}
                    >
                      {m.sender}
                    </span>
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {m.text}
                    </p>
                  </div>
                ))}
                {quickLoading && (
                  <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
                    <span className="font-body text-label-sm text-light-secondary block mb-1">
                      CampusMate AI
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Thinking through step-by-step...
                    </p>
                  </div>
                )}
              </div>

              {quickError && (
                <p className="font-body text-body-sm p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container">
                  {quickError}
                </p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendQuickAsk(quickInput);
                }}
                className="flex items-center gap-gutter-sm"
              >
                <input
                  type="text"
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Ask any study question..."
                  className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
                />
                <button
                  type="submit"
                  disabled={quickLoading}
                  className="min-h-[44px] px-gutter-lg rounded-md bg-light-secondary text-light-on-secondary font-body text-label-lg disabled:opacity-60"
                >
                  Ask
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Free vs Pro Access Modal */}
        {planModalOpen && (
          <div className="fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/60 flex items-end justify-center">
            <div className="w-full max-w-[430px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-t-xl p-gutter-lg flex flex-col gap-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Study Access &amp; Pro Plan
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Pro features are unlocked via Owner permission
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPlanModalOpen(false)}
                  aria-label="Close plans"
                  className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-gutter-md">
                <div className="p-gutter-md rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Free Plan
                    </h3>
                    <span className="px-gutter-sm py-0.5 rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-body text-label-sm">
                      Included
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {adminState.freeLimit} note uploads/day · Step-by-step explanations · Custom subjects
                  </p>
                </div>

                <div className="p-gutter-md rounded-lg border-2 border-light-secondary bg-secondary-95 dark:bg-dark-secondary-container/25 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-gutter-xs">
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        CampusMate Pro
                      </h3>
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary text-light-on-secondary font-body text-label-sm">
                        Owner Approval
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Unlimited PDF &amp; handwritten scans · Flashcards · Mock Tests · CGPA Predictor · AI Teacher
                  </p>
                  <div className="mt-2 flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setPlanModalOpen(false);
                        navigate('plans');
                      }}
                      className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-secondary text-light-on-secondary font-body text-label-lg"
                    >
                      {plan === 'CampusMate Pro' ? 'Pro Allowed by Owner' : 'Ask Owner for Pro'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Global App Lock PIN Modal Overlay */}
        {lockScreenOpen && (
          <div className="fixed inset-0 z-50 bg-light-surface/95 dark:bg-dark-surface/95 flex items-center justify-center p-page-margin">
            <form
              onSubmit={handleVerifyLock}
              className="w-full max-w-[340px] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-gutter-lg flex flex-col items-center text-center gap-gutter-md"
            >
              <div className="w-12 h-12 rounded-full bg-primary-95 dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  lock
                </span>
              </div>
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  CampusMate Locked
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Enter your 4-digit PIN to unlock
                </p>
              </div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={unlockPin}
                onChange={(e) => {
                  setUnlockPin(e.target.value);
                  setUnlockError(false);
                }}
                placeholder="••••"
                aria-label="Unlock PIN"
                autoFocus
                className="w-40 min-h-[44px] text-center font-mono text-headline-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
              {unlockError && (
                <p className="font-body text-body-sm text-light-error dark:text-dark-error">
                  Incorrect PIN. Try again.
                </p>
              )}
              <div className="flex items-center gap-gutter-sm w-full">
                {screen === 'settings' && (
                  <button
                    type="button"
                    onClick={() => {
                      setUnlockPin('');
                      setUnlockError(false);
                      setLockScreenOpen(false);
                    }}
                    className="flex-1 min-h-[44px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-md"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md"
                >
                  Unlock
                </button>
              </div>
            </form>
          </div>
        )}
        <OfflineIndicator />
      </div>
    </div>
  );
}
