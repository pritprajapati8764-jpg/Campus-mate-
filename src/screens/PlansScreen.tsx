import React, { useState } from 'react';
import { PRO_FEATURES, useApp } from '../context/AppContext';

export function PlansScreen() {
  const {
    plan,
    ownerPass,
    activeAllowedFeatures,
    hasProFeature,
    latestUserProRequest,
    uploadsUsedToday,
    adminState,
    studentSession,
    choosePlan,
    redeemOwnerCode,
    requestProAccess,
  } = useApp();

  const [requestFormOpen, setRequestFormOpen] = useState(false);
  const [reqName, setReqName] = useState(studentSession.name === 'Student' ? '' : studentSession.name);
  const [reqEmail, setReqEmail] = useState(studentSession.email || '');
  const [reqNote, setReqNote] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(
    PRO_FEATURES.map((f) => f.key)
  );
  const [requestFeedback, setRequestFeedback] = useState<string>('');

  const [ownerCodeInput, setOwnerCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const isFullPro = plan === 'CampusMate Pro';
  const hasPartialPro = !isFullPro && activeAllowedFeatures.length > 0;

  const toggleRequestedFeature = (key: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const res = requestProAccess({
      name: reqName.trim() || studentSession.name || 'Student',
      email: reqEmail.trim() || studentSession.email || 'student@device.local',
      branch: studentSession.branch,
      note: reqNote,
      requestedFeatures:
        selectedFeatures.length > 0 ? selectedFeatures : PRO_FEATURES.map((f) => f.key),
    });
    setRequestFeedback(res.message);
    setReqNote('');
    setRequestFormOpen(false);
  };

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerCodeInput.trim()) return;
    const result = redeemOwnerCode(ownerCodeInput);
    setCodeFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setOwnerCodeInput('');
    }
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      {/* Hero & Current Status */}
      <section className="flex flex-col gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Plans &amp; Pro Access
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            No payments required—ask the Owner for permission to unlock CampusMate Pro features.
          </p>
        </div>

        {/* Current Plan & Permission Status Banner */}
        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <div className="w-10 h-10 rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {isFullPro ? 'verified' : 'bolt'}
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                ACCESS STATUS
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {isFullPro
                  ? ownerPass
                    ? 'CampusMate Pro · Owner Pass'
                    : 'CampusMate Pro · Owner Approved'
                  : hasPartialPro
                  ? `Custom Pro (${activeAllowedFeatures.length}/${PRO_FEATURES.length} Allowed)`
                  : 'Free Plan'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {hasProFeature('unlimited')
                  ? 'Unlimited AI uploads & permitted Pro tools active'
                  : `${uploadsUsedToday} of ${adminState.freeLimit} daily note uploads used`}
              </p>
            </div>
          </div>
          <span
            className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm shrink-0 ${
              isFullPro || hasPartialPro
                ? 'bg-success-container text-on-success-container'
                : 'bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary'
            }`}
          >
            {isFullPro ? 'Allowed' : hasPartialPro ? 'Partial' : 'Free'}
          </span>
        </article>
      </section>

      {/* Plans Cards (No Payment / No Amount) */}
      <section className="flex flex-col gap-gutter-md">
        <article className="bg-secondary-95 dark:bg-dark-secondary-container/20 border-2 border-light-secondary rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <div className="flex items-center gap-gutter-xs mb-1 flex-wrap">
                <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  CampusMate Pro
                </h2>
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary text-light-on-secondary font-body text-label-sm">
                  Owner Permission
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ask the Owner to enable all or selected Pro study tools for your account
              </p>
            </div>
          </header>

          {/* Per-Feature Live Permission List */}
          <ul className="flex flex-col gap-gutter-sm">
            {PRO_FEATURES.map((feat) => {
              const allowed = hasProFeature(feat.key);
              return (
                <li key={feat.key} className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        allowed
                          ? 'text-success'
                          : 'text-light-secondary dark:text-dark-secondary'
                      }`}
                      aria-hidden="true"
                    >
                      {allowed ? 'check_circle' : 'lock_open'}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {feat.label}
                    </span>
                  </div>
                  <span
                    className={`px-gutter-sm py-0.5 rounded-full font-body text-label-sm shrink-0 ${
                      allowed
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {allowed ? 'Allowed' : 'Ask Owner'}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Live Request Status Banner */}
          {latestUserProRequest && !isFullPro && (
            <div
              className={`p-gutter-sm rounded-md flex items-start gap-gutter-sm ${
                latestUserProRequest.status === 'pending'
                  ? 'bg-warning-container text-on-warning-container'
                  : latestUserProRequest.status === 'approved'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0" aria-hidden="true">
                {latestUserProRequest.status === 'pending'
                  ? 'hourglass_top'
                  : latestUserProRequest.status === 'approved'
                  ? 'verified'
                  : 'cancel'}
              </span>
              <div className="min-w-0">
                <p className="font-headline text-label-md">
                  {latestUserProRequest.status === 'pending'
                    ? 'Pending Owner Approval'
                    : latestUserProRequest.status === 'approved'
                    ? 'Permissions Granted by Owner'
                    : 'Request Declined by Owner'}
                </p>
                <p className="font-body text-body-sm">
                  {latestUserProRequest.status === 'pending'
                    ? `Requested ${latestUserProRequest.requestedFeatures.length} feature(s) at ${latestUserProRequest.createdAt}. The owner can approve this in Owner Console.`
                    : latestUserProRequest.status === 'approved'
                    ? 'Your approved Pro features are active above.'
                    : 'You can submit a new permission request below.'}
                </p>
              </div>
            </div>
          )}

          {requestFeedback && (
            <p className="font-body text-body-sm p-gutter-sm rounded-md bg-success-container text-on-success-container">
              {requestFeedback}
            </p>
          )}

          {/* Ask Owner Form */}
          {!isFullPro && requestFormOpen && (
            <form
              onSubmit={handleSubmitRequest}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Ask Owner for Pro Access
                </h3>
                <button
                  type="button"
                  onClick={() => setRequestFormOpen(false)}
                  aria-label="Close request form"
                  className="w-8 h-8 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Your Name
                </span>
                <input
                  type="text"
                  required
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full min-h-[42px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Your Email or User ID
                </span>
                <input
                  type="text"
                  required
                  value={reqEmail}
                  onChange={(e) => setReqEmail(e.target.value)}
                  placeholder="e.g. yourname@example.com"
                  className="w-full min-h-[42px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Features You Need Permission For
                </span>
                <div className="flex flex-wrap gap-gutter-xs">
                  {PRO_FEATURES.map((f) => {
                    const checked = selectedFeatures.includes(f.key);
                    return (
                      <button
                        key={f.key}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleRequestedFeature(f.key)}
                        className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm border transition-colors duration-state-change ${
                          checked
                            ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant'
                        }`}
                      >
                        {checked ? '✓ ' : '+ '}
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Message to Owner (Optional)
                </span>
                <input
                  type="text"
                  value={reqNote}
                  onChange={(e) => setReqNote(e.target.value)}
                  placeholder="e.g. Need flashcards & unlimited scans for exams"
                  className="w-full min-h-[42px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="w-full min-h-[44px] px-gutter-lg rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-lg transition-colors duration-state-change"
              >
                Send Permission Request to Owner
              </button>
            </form>
          )}

          {!requestFormOpen && (
            <button
              type="button"
              disabled={isFullPro}
              onClick={() => {
                setRequestFeedback('');
                setRequestFormOpen(true);
              }}
              className="w-full min-h-[44px] px-gutter-xl py-gutter-md rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-lg inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change disabled:opacity-70"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isFullPro ? 'verified' : 'admin_panel_settings'}
              </span>
              <span>
                {isFullPro
                  ? 'All Pro Features Allowed by Owner'
                  : latestUserProRequest?.status === 'pending'
                  ? 'Update Request to Owner'
                  : 'Ask Owner for Pro Plan'}
              </span>
            </button>
          )}
        </article>

        {/* Free Plan Card */}
        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Free Plan
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Included for every student by default
              </p>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-body text-label-sm shrink-0">
              Default
            </span>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {[
              `${adminState.freeLimit} note or question image uploads per day`,
              'Step-by-step explanations & key formula sheets',
              'Custom subjects, bookmarks, planner & focus mode',
            ].map((feat) => (
              <li key={feat} className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-light-primary dark:text-dark-primary text-[18px] mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {feat}
                </span>
              </li>
            ))}
          </ul>

          {isFullPro && ownerPass && (
            <button
              type="button"
              onClick={() => choosePlan('Free Plan')}
              className="w-full min-h-[44px] px-gutter-lg py-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-primary-95 font-body text-label-lg transition-colors duration-state-change"
            >
              Switch Back to Free Plan
            </button>
          )}
        </article>

        {/* Owner Access Code Card */}
        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-start gap-gutter-md">
            <div className="w-10 h-10 rounded-md bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                vpn_key
              </span>
            </div>
            <div>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Have an Owner Access Code?
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                If the owner shared a private code with you, enter it here to unlock Pro immediately.
              </p>
            </div>
          </div>

          <form onSubmit={handleRedeem} className="flex items-center gap-gutter-sm">
            <input
              type="text"
              value={ownerCodeInput}
              onChange={(e) => setOwnerCodeInput(e.target.value)}
              placeholder="Enter owner access code"
              aria-label="Owner access code"
              className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant font-mono focus:border-light-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            />
            <button
              type="submit"
              className="min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg shrink-0 transition-colors duration-state-change"
            >
              Apply
            </button>
          </form>

          {codeFeedback && (
            <p
              className={`font-body text-body-sm p-gutter-sm rounded-md ${
                codeFeedback.ok
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              {codeFeedback.text}
            </p>
          )}
        </article>

        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
          Pro access is managed directly by the Owner—no online payments or subscriptions.
        </p>
      </section>
    </main>
  );
}
