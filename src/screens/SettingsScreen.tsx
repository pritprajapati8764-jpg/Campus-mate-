import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BrandState } from '../types';
import { PWAInstallCard } from '../components/PWAInstallButton';

export function SettingsScreen() {
  const {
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
    setLockScreenOpen,
    adminState,
    subjects,
    libraryItems,
    tasks,
    clearAllData,
  } = useApp();

  const [pinInput, setPinInput] = useState('');
  const [pinMessage, setPinMessage] = useState(
    appLock.pin
      ? `Active PIN: ${'*'.repeat(appLock.pin.length)}`
      : 'App Lock removed (no PIN active)'
  );

  const [dataset, setDataset] = useState<'students' | 'subjects' | 'study' | 'tasks'>('subjects');
  const [format, setFormat] = useState<'csv' | 'tsv' | 'json'>('csv');
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  const [bgPicker, setBgPicker] = useState(customTheme?.bg || '#F8FAFC');
  const [surfacePicker, setSurfacePicker] = useState(customTheme?.surface || '#FFFFFF');
  const [accentPicker, setAccentPicker] = useState(customTheme?.accent || '#2563EB');

  const handleVibe = (vibeId: string) => {
    applyThemeVibe(vibeId);
    if (vibeId === 'aesthetic') {
      setBgPicker('#FDF7FA');
      setSurfacePicker('#FFFFFF');
      setAccentPicker('#9D4EDD');
    } else if (vibeId === 'casual') {
      setBgPicker('#F3FAF6');
      setSurfacePicker('#FFFFFF');
      setAccentPicker('#0D9488');
    } else if (vibeId === 'professional') {
      setBgPicker('#EFF3F8');
      setSurfacePicker('#FFFFFF');
      setAccentPicker('#1E3A8A');
    } else {
      setBgPicker('#F8FAFC');
      setSurfacePicker('#FFFFFF');
      setAccentPicker('#2563EB');
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    const val = pinInput.trim();
    if (!/^\d{4}$/.test(val)) {
      setPinMessage('Please enter exactly 4 digits.');
      return;
    }
    saveAppPin(val);
    setPinInput('');
    setPinMessage('Custom 4-digit PIN saved!');
  };

  const handleRemoveLock = () => {
    removeAppLock();
    setPinInput('');
    setPinMessage('App Lock removed (no PIN active)');
  };

  const getDatasetRows = (): string[][] => {
    if (dataset === 'subjects') {
      return [
        ['Subject Name', 'Code / Semester', 'Stored Items'],
        ...subjects.map((sub) => [
          sub.name,
          sub.code || '',
          String(libraryItems.filter((i) => i.subject === sub.name).length),
        ]),
      ];
    }
    if (dataset === 'students') {
      return [
        ['User ID', 'Name', 'Email', 'Plan'],
        ...adminState.students.map((s) => [
          s.id,
          s.name,
          s.email,
          s.pro
            ? 'All Pro'
            : s.allowedFeatures.length > 0
            ? `Free (${s.allowedFeatures.join(', ')})`
            : 'Free',
        ]),
      ];
    }
    if (dataset === 'study') {
      return [
        ['Subject', 'Type', 'Title', 'Meta'],
        ...libraryItems.map((i) => [i.subject, i.type, i.title, i.meta]),
      ];
    }
    return [
      ['Task', 'Due Date', 'Status', 'Reminder'],
      ...tasks.map((t) => [t.title, t.due, t.done ? 'Done' : 'Pending', t.reminder ? 'On' : 'Off']),
    ];
  };

  const rows = getDatasetRows();
  let exportText = '';
  if (format === 'csv') {
    exportText = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
  } else if (format === 'tsv') {
    exportText = rows.map((r) => r.join('\t')).join('\n');
  } else {
    const headers = rows[0];
    const objs = rows.slice(1).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i]])));
    exportText = JSON.stringify(objs, null, 2);
  }

  const copyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportText);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const logoIcons: Array<{ icon: BrandState['logoIcon']; label: string }> = [
    { icon: 'school', label: 'Graduation cap logo' },
    { icon: 'auto_stories', label: 'Open book logo' },
    { icon: 'terminal', label: 'Code terminal logo' },
    { icon: 'psychology', label: 'AI brain logo' },
  ];

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      <section className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          App Settings
        </h1>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
          Customize theme, logo color, PIN lock, and Excel export.
        </p>
      </section>

      {/* 1. Appearance & Theme */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Appearance &amp; Theme
        </h2>

        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md transition-colors duration-state-change">
          <div className="flex items-center justify-between gap-gutter-md">
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                App Theme Mode
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Switch between Light and Dark study mode
              </p>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-95 dark:bg-dark-primary-container text-light-primary dark:text-dark-on-primary-container font-body text-label-sm shrink-0">
              {themeMode === 'dark' ? 'Dark' : 'Light'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => setThemeMode('light')}
              className={`min-h-[44px] px-gutter-md rounded-md font-body text-label-md flex items-center justify-center gap-gutter-xs ${
                themeMode === 'light'
                  ? 'theme-accent-btn bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                light_mode
              </span>
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              className={`min-h-[44px] px-gutter-md rounded-md font-body text-label-md flex items-center justify-center gap-gutter-xs ${
                themeMode === 'dark'
                  ? 'theme-accent-btn bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                dark_mode
              </span>
              <span>Dark Mode</span>
            </button>
          </div>

          {/* Full-App Theme Vibes */}
          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-headline text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Full-App Theme Vibe
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {customTheme?.label || 'Default'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-gutter-xs">
              {[
                { id: 'default', label: 'Default', icon: 'restart_alt' },
                { id: 'aesthetic', label: 'Aesthetic', icon: 'palette' },
                { id: 'casual', label: 'Casual', icon: 'coffee' },
                { id: 'professional', label: 'Professional', icon: 'work' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleVibe(v.id)}
                  className="min-h-[40px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-sm flex items-center justify-center gap-gutter-xs"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {v.icon}
                  </span>
                  <span>{v.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom App Colors */}
          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-headline text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Custom App Colors
              </span>
              <button
                type="button"
                onClick={() => {
                  resetCustomColors();
                  setBgPicker('#F8FAFC');
                  setSurfacePicker('#FFFFFF');
                  setAccentPicker('#2563EB');
                }}
                className="font-body text-label-sm text-light-primary dark:text-dark-primary"
              >
                Reset
              </button>
            </div>
            <div className="grid grid-cols-3 gap-gutter-xs">
              <label className="flex flex-col items-center gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
                <input
                  type="color"
                  value={bgPicker}
                  onChange={(e) => {
                    const nextBg = e.target.value;
                    setBgPicker(nextBg);
                    applyCustomColors({
                      label: 'Custom',
                      bg: nextBg,
                      surface: surfacePicker,
                      accent: accentPicker,
                    });
                  }}
                  aria-label="Custom app background color"
                  className="w-8 h-8 rounded-sm border-0 bg-transparent cursor-pointer"
                />
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Background
                </span>
              </label>

              <label className="flex flex-col items-center gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
                <input
                  type="color"
                  value={surfacePicker}
                  onChange={(e) => {
                    const nextSurface = e.target.value;
                    setSurfacePicker(nextSurface);
                    applyCustomColors({
                      label: 'Custom',
                      bg: bgPicker,
                      surface: nextSurface,
                      accent: accentPicker,
                    });
                  }}
                  aria-label="Custom card surface color"
                  className="w-8 h-8 rounded-sm border-0 bg-transparent cursor-pointer"
                />
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Card
                </span>
              </label>

              <label className="flex flex-col items-center gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
                <input
                  type="color"
                  value={accentPicker}
                  onChange={(e) => {
                    const nextAccent = e.target.value;
                    setAccentPicker(nextAccent);
                    applyCustomColors({
                      label: 'Custom',
                      bg: bgPicker,
                      surface: surfacePicker,
                      accent: nextAccent,
                    });
                  }}
                  aria-label="Custom accent and logo color"
                  className="w-8 h-8 rounded-sm border-0 bg-transparent cursor-pointer"
                />
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Accent/Logo
                </span>
              </label>
            </div>
          </div>

          {/* Accent & Logo Color Picker */}
          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-headline text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Accent &amp; Logo Color
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {brandState.accentLabel}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-gutter-xs">
              <button
                type="button"
                onClick={() => setAccent('primary', 'Cobalt Blue')}
                className="min-h-[40px] rounded-md bg-light-primary text-light-on-primary font-body text-label-sm"
              >
                Blue
              </button>
              <button
                type="button"
                onClick={() => setAccent('secondary', 'Academic Violet')}
                className="min-h-[40px] rounded-md bg-light-secondary text-light-on-secondary font-body text-label-sm"
              >
                Violet
              </button>
              <button
                type="button"
                onClick={() => setAccent('success', 'Campus Emerald')}
                className="min-h-[40px] rounded-md bg-success text-on-success font-body text-label-sm"
              >
                Emerald
              </button>
              <button
                type="button"
                onClick={() => setAccent('warning', 'Warm Amber')}
                className="min-h-[40px] rounded-md bg-warning text-on-warning font-body text-label-sm"
              >
                Amber
              </button>
            </div>
          </div>

          {/* App Logo Icon Picker */}
          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <span className="font-headline text-label-lg text-light-on-surface dark:text-dark-on-surface">
              App Logo Icon
            </span>
            <div className="grid grid-cols-4 gap-gutter-xs">
              {logoIcons.map((item) => (
                <button
                  key={item.icon}
                  type="button"
                  onClick={() => setLogoIcon(item.icon)}
                  aria-label={item.label}
                  className={`min-h-[44px] rounded-md border flex items-center justify-center transition-colors duration-state-change ${
                    brandState.logoIcon === item.icon
                      ? 'bg-primary-95 dark:bg-dark-primary-container/30 border-light-primary text-light-primary dark:text-dark-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {item.icon}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* 2. App Lock & Privacy */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          App Lock &amp; Privacy
        </h2>

        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md transition-colors duration-state-change">
          <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block">
                Enable 4-Digit App Lock
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                Require your PIN when opening CampusMate AI
              </span>
            </div>
            <input
              type="checkbox"
              checked={appLock.enabled}
              onChange={(e) => {
                toggleAppLock(e.target.checked);
                if (e.target.checked && !appLock.pin) {
                  setPinMessage('Default PIN enabled (1234)');
                }
              }}
              className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary"
            />
          </label>

          <form onSubmit={handleSavePin} className="flex items-center gap-gutter-sm">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Set 4-digit PIN (e.g. 2026)"
              aria-label="Set 4-digit app lock PIN"
              className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
            <button
              type="submit"
              className="theme-accent-btn min-h-[44px] px-gutter-lg rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md shrink-0"
            >
              Save PIN
            </button>
          </form>

          <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {pinMessage}
            </span>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  if (!appLock.pin) {
                    setPinMessage('Set a 4-digit PIN first to test lock screen.');
                    return;
                  }
                  setLockScreenOpen(true);
                }}
                className="min-h-[36px] px-gutter-md py-gutter-xs rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container font-body text-label-md"
              >
                Test Lock Screen
              </button>
              <button
                type="button"
                onClick={handleRemoveLock}
                className="min-h-[36px] px-gutter-md py-gutter-xs rounded-full bg-light-error text-light-on-error font-body text-label-md"
              >
                Remove App Lock
              </button>
            </div>
          </div>
        </article>
      </section>

      {/* 3. Export Data for Excel / CSV / JSON */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Export Data (Excel / CSV)
          </h2>
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-body text-label-sm">
            Ready
          </span>
        </div>

        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Dataset
              </span>
              <select
                value={dataset}
                onChange={(e) =>
                  setDataset(e.target.value as 'students' | 'subjects' | 'study' | 'tasks')
                }
                className="min-h-[44px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="subjects">My Subjects</option>
                <option value="study">Study Notes &amp; Progress</option>
                <option value="tasks">Tasks &amp; Exam Dates</option>
                <option value="students">Student Accounts &amp; Pro</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Format
              </span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'csv' | 'tsv' | 'json')}
                className="min-h-[44px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="csv">Excel (CSV)</option>
                <option value="tsv">Excel Paste (TSV)</option>
                <option value="json">JSON</option>
              </select>
            </label>
          </div>

          <pre className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface overflow-x-auto whitespace-pre">
            {exportText}
          </pre>

          <button
            type="button"
            onClick={copyExport}
            className="w-full min-h-[44px] px-gutter-lg rounded-md bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-body text-label-lg flex items-center justify-center gap-gutter-xs"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              content_copy
            </span>
            <span>{copied ? 'Copied! Paste in Excel' : 'Copy Data for Excel'}</span>
          </button>
        </article>
      </section>

      {/* 4. Install App / Android APK */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Mobile App &amp; Android APK
        </h2>
        <PWAInstallCard />
      </section>

      {/* 5. Reset / Clear Study Data */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Workspace Data
        </h2>

        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Clear All Study Data
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Remove all subjects, saved files, goals, tasks, habits, timetable blocks, and chat history.
            </p>
          </div>

          {clearedNotice && (
            <p className="font-body text-body-sm p-gutter-sm rounded-md bg-success-container text-on-success-container">
              All workspace data has been cleared.
            </p>
          )}

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => {
                setConfirmClear(true);
                setClearedNotice(false);
              }}
              className="w-full min-h-[44px] px-gutter-lg rounded-md bg-light-error-container text-light-on-error-container font-body text-label-lg flex items-center justify-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                delete_sweep
              </span>
              <span>Clear All Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="flex-1 min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                  setClearedNotice(true);
                }}
                className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-error text-light-on-error font-body text-label-md"
              >
                Confirm Clear
              </button>
            </div>
          )}
        </article>
      </section>
    </main>
  );
}
