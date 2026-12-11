import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export function OwnerAuthScreen() {
  const { ownerSession, signInOwner, signOutOwner, navigate } = useApp();
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPin, setOwnerPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerEmail.trim()) return;
    signInOwner(ownerEmail);
  };

  return (
    <div className="flex-1 px-page-margin py-section flex flex-col justify-center gap-section">
      {/* Owner Brand Header */}
      <header className="flex flex-col items-center text-center gap-gutter-sm">
        <div className="w-12 h-12 rounded-lg bg-light-secondary text-light-on-secondary flex items-center justify-center">
          <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
            admin_panel_settings
          </span>
        </div>
        <div>
          <span className="inline-block px-gutter-sm py-gutter-xs rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container font-body text-label-sm mb-1">
            OWNER ACCESS ONLY
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            CampusMate Owner
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Sign in to manage plans, Pro codes, and students
          </p>
        </div>
      </header>

      {ownerSession.signedIn ? (
        <section className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-secondary rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                verified_user
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-body text-label-sm text-success block">
                VERIFIED OWNER SESSION
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {ownerSession.email || 'owner@campusmate.ai'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Admin access active on this device
              </p>
            </div>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Your owner session is saved—you won&apos;t need to re-enter your PIN when opening the Owner Console.
          </p>

          <div className="flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('owner-admin')}
              className="w-full min-h-[44px] px-gutter-xl py-gutter-md rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-lg flex items-center justify-center gap-gutter-xs transition-colors duration-state-change"
            >
              <span>Open Owner Console</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
            <button
              type="button"
              onClick={signOutOwner}
              className="w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error font-body text-label-md transition-colors duration-state-change"
            >
              Lock &amp; sign out
            </button>
          </div>
        </section>
      ) : (
        <main className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg">
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                Owner Email
              </span>
              <input
                type="email"
                required
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="owner@campusmate.ai"
                className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                Owner Password or Master PIN
              </span>
              <div className="relative flex items-center">
                <input
                  type={showPin ? 'text' : 'password'}
                  required
                  value={ownerPin}
                  onChange={(e) => setOwnerPin(e.target.value)}
                  placeholder="Enter owner password"
                  className="w-full min-h-[44px] pl-gutter-md pr-12 py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2 w-9 h-9 rounded-full text-light-on-surface-variant hover:text-light-secondary flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPin ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            <label className="flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded-sm text-light-secondary border-light-outline-variant focus:ring-light-secondary"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Keep me signed in on this device
              </span>
            </label>

            <button
              type="submit"
              className="w-full min-h-[44px] px-gutter-xl py-gutter-md rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-lg transition-colors duration-state-change"
            >
              Sign In to Owner Console
            </button>
          </form>

          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Not the app owner?
            </span>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="font-body text-label-md text-light-primary dark:text-dark-primary"
            >
              Student Sign In
            </button>
          </div>
        </main>
      )}
    </div>
  );
}
