import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { AVATAR_AARAV_URL, useApp } from '../context/AppContext';

export function StudentAuthScreen() {
  const { studentSession, signInStudent, signUpStudent, signOutStudent, navigate, brandState } =
    useApp();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [signinEmail, setSigninEmail] = useState('');
  const [signinPassword, setSigninPassword] = useState('');
  const [showSigninPwd, setShowSigninPwd] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupBranch, setSignupBranch] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPwd, setShowSignupPwd] = useState(false);

  const [feedback, setFeedback] = useState('');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signinEmail.trim()) return;
    signInStudent(signinEmail, signinPassword);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim() || !signupEmail.trim()) return;
    signUpStudent(signupName, signupBranch, signupEmail, signupPassword);
  };

  return (
    <div className="flex-1 px-page-margin py-section flex flex-col justify-center gap-section">
      {/* Brand Header */}
      <header className="flex flex-col items-center text-center gap-gutter-sm">
        <div className="w-12 h-12 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
            {brandState.logoIcon}
          </span>
        </div>
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            CampusMate AI
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your AI study companion for every subject
          </p>
        </div>
      </header>

      {/* Persistent Session Card */}
      {studentSession.signedIn ? (
        <section className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <SafeImage
              src={AVATAR_AARAV_URL}
              alt="Student profile"
              fallbackIcon="person"
              className="w-12 h-12 rounded-full object-cover border border-light-outline-variant shrink-0"
            />
            <div className="min-w-0 flex-1">
              <span className="font-body text-label-sm text-success block">
                SIGNED IN ON THIS DEVICE
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {studentSession.name || 'Student'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {studentSession.branch || 'My Workspace'}
              </p>
            </div>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your session is saved—you won&apos;t need to sign in again when opening CampusMate AI.
          </p>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-full min-h-[44px] px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg flex items-center justify-center gap-gutter-xs transition-colors duration-state-change"
            >
              <span>Continue to Dashboard</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
            <button
              type="button"
              onClick={signOutStudent}
              className="w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error font-body text-label-md transition-colors duration-state-change"
            >
              Sign out &amp; switch account
            </button>
          </div>
        </section>
      ) : (
        <main className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Mode Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Authentication Mode"
            className="grid grid-cols-2 gap-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              onClick={() => {
                setMode('signin');
                setFeedback('');
              }}
              className={`py-gutter-sm px-gutter-md rounded-sm font-body text-label-md text-center transition-colors duration-state-change ${
                mode === 'signin'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setFeedback('');
              }}
              className={`py-gutter-sm px-gutter-md rounded-sm font-body text-label-md text-center transition-colors duration-state-change ${
                mode === 'signup'
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Sign Up
            </button>
          </div>

          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Email or Phone
                </span>
                <input
                  type="text"
                  required
                  value={signinEmail}
                  onChange={(e) => setSigninEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showSigninPwd ? 'text' : 'password'}
                    required
                    value={signinPassword}
                    onChange={(e) => setSigninPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full min-h-[44px] pl-gutter-md pr-12 py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSigninPwd((p) => !p)}
                    aria-label="Toggle password visibility"
                    className="absolute right-2 w-9 h-9 rounded-full text-light-on-surface-variant hover:text-light-primary flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {showSigninPwd ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between gap-gutter-sm">
                <label className="flex items-center gap-gutter-sm cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-4 h-4 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary"
                  />
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Keep me signed in
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFeedback(
                      'Enter your email above and we will send a quick one-tap login link.'
                    )
                  }
                  className="font-body text-label-md text-light-primary dark:text-dark-primary"
                >
                  Forgot?
                </button>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors duration-state-change"
              >
                Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Class, Course, or Goal (Optional)
                </span>
                <input
                  type="text"
                  value={signupBranch}
                  onChange={(e) => setSignupBranch(e.target.value)}
                  placeholder="e.g. High School, Self-Study, Medicine, Coding"
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Email or Phone
                </span>
                <input
                  type="text"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Create Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showSignupPwd ? 'text' : 'password'}
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full min-h-[44px] pl-gutter-md pr-12 py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPwd((p) => !p)}
                    aria-label="Toggle password visibility"
                    className="absolute right-2 w-9 h-9 rounded-full text-light-on-surface-variant hover:text-light-primary flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {showSignupPwd ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <button
                type="submit"
                className="w-full min-h-[44px] px-gutter-xl py-gutter-md rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-lg transition-colors duration-state-change"
              >
                Create Free Account
              </button>
            </form>
          )}

          {feedback && (
            <p className="font-body text-body-sm p-gutter-sm rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary">
              {feedback}
            </p>
          )}
        </main>
      )}

      <footer className="text-center flex flex-col gap-gutter-xs">
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Stay signed in automatically once verified on this device.
        </p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-body text-label-md text-light-primary dark:text-dark-primary"
        >
          Back to Home Dashboard
        </button>
      </footer>
    </div>
  );
}
