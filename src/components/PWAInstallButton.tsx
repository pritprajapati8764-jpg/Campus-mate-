import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'drawer' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  if (variant === 'drawer') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-between gap-gutter-sm font-body text-label-md transition-colors duration-state-change"
        >
          <span className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              install_mobile
            </span>
            <span>{isInstallable ? 'Install App on Device' : 'Install as Mobile App'}</span>
          </span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            download
          </span>
        </button>

        {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isIOS ? 'Install on iOS' : 'Install App'}
        className="inline-flex items-center gap-1 min-h-[36px] px-gutter-sm py-gutter-xs rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-sm transition-colors duration-state-change shrink-0"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          install_mobile
        </span>
        <span>{isIOS ? 'Install' : 'Install App'}</span>
      </button>

      {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
    </>
  );
};

export const PWAInstallCard: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const copyAppUrl = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                install_mobile
              </span>
            </span>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Install App / Android APK
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Full-screen standalone app with offline support
              </p>
            </div>
          </div>
          {isInstalled && (
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-body text-label-sm shrink-0">
              Installed
            </span>
          )}
        </div>

        {!isInstalled && (
          <button
            type="button"
            onClick={() => (isInstallable ? install() : setShowGuide(true))}
            className="w-full min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg flex items-center justify-center gap-gutter-xs transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            <span>{isInstallable ? 'Install CampusMate AI Now' : 'How to Install on Phone'}</span>
          </button>
        )}

        <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface">
            Build an Android APK in Android Studio
          </span>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Open the included <strong>android/</strong> folder in Android Studio and select <strong>Build &gt; Build APK(s)</strong>, or paste your live app link into PWABuilder (pwabuilder.com).
          </p>
          <button
            type="button"
            onClick={copyAppUrl}
            className="mt-1 self-start min-h-[36px] px-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-body text-label-sm inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              content_copy
            </span>
            <span>{copiedUrl ? 'App URL Copied!' : 'Copy Live App URL'}</span>
          </button>
        </div>
      </article>

      {showGuide && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />}
    </>
  );
};

function InstallGuideModal({ isIOS, onClose }: { isIOS: boolean; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-page-margin"
      role="dialog"
      aria-modal="true"
      aria-label="Install CampusMate AI"
    >
      <div className="w-full max-w-sm rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {isIOS ? 'Install on iPhone / iPad' : 'Install on Android / Desktop'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="w-8 h-8 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {isIOS ? (
          <ol className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-gutter-xs list-decimal pl-5">
            <li>
              Open this app in <strong>Safari</strong> and tap the <strong>Share</strong> icon.
            </li>
            <li>
              Scroll down and tap <strong>Add to Home Screen</strong>.
            </li>
            <li>
              Tap <strong>Add</strong> to launch CampusMate AI full-screen like a native app.
            </li>
          </ol>
        ) : (
          <ol className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-gutter-xs list-decimal pl-5">
            <li>
              Open the Shared App URL in <strong>Google Chrome</strong> on Android (outside the preview frame).
            </li>
            <li>
              Tap the <strong>⋮ menu</strong> and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
            </li>
            <li>
              To build a standalone <strong>.apk</strong> file, paste the live URL into <strong>pwabuilder.com</strong>.
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[42px] rounded-md bg-light-primary text-light-on-primary font-body text-label-md"
        >
          Got It
        </button>
      </div>
    </div>
  );
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-warning text-on-warning px-gutter-md py-gutter-xs text-label-sm font-body shadow-lg"
    >
      <span className="w-2 h-2 rounded-full bg-on-warning animate-pulse" />
      <span>Offline Mode — Saved study data available</span>
    </div>
  );
};
