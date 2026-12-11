import React, { useState } from 'react';
import { PRO_FEATURES, useApp } from '../context/AppContext';

export function OwnerConsoleScreen() {
  const {
    adminState,
    setAdminState,
    uploadsUsedToday,
    approveProRequest,
    declineProRequest,
    toggleStudentProPermission,
    toggleStudentFeaturePermission,
    addStudentByOwner,
  } = useApp();

  const [newCodeInput, setNewCodeInput] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [requestFeatureDrafts, setRequestFeatureDrafts] = useState<Record<string, string[]>>({});

  // Add Student / Grant Permission form
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserCollege, setNewUserCollege] = useState('');
  const [newUserGrantAll, setNewUserGrantAll] = useState(true);
  const [addUserError, setAddUserError] = useState('');

  const pendingRequests = adminState.proRequests.filter((r) => r.status === 'pending');

  const generateRandomCode = () => {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    setAdminState((prev) => ({
      ...prev,
      codes: [{ code: `CM-FREE-${suffix}`, active: true, uses: 0 }, ...prev.codes],
    }));
  };

  const addCustomCode = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newCodeInput.trim().toUpperCase().replace(/\s+/g, '-');
    if (!val) return;
    setAdminState((prev) => ({
      ...prev,
      codes: [{ code: val, active: true, uses: 0 }, ...prev.codes],
    }));
    setNewCodeInput('');
  };

  const toggleCode = (idx: number) => {
    setAdminState((prev) => {
      const next = [...prev.codes];
      next[idx] = { ...next[idx], active: !next[idx].active };
      return { ...prev, codes: next };
    });
  };

  const getDraftFeatures = (reqId: string, fallback: string[]) =>
    requestFeatureDrafts[reqId] ?? fallback;

  const toggleDraftFeature = (reqId: string, fallback: string[], featureKey: string) => {
    const current = getDraftFeatures(reqId, fallback);
    const next = current.includes(featureKey)
      ? current.filter((k) => k !== featureKey)
      : [...current, featureKey];
    setRequestFeatureDrafts((prev) => ({ ...prev, [reqId]: next }));
  };

  const resetStudentPassword = (studentId: string) => {
    const tempPass = 'Temp#' + Math.floor(1000 + Math.random() * 9000);
    setAdminState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, password: tempPass } : s)),
    }));
    setRevealedPasswords((prev) => ({ ...prev, [studentId]: true }));
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addStudentByOwner({
      name: newUserName,
      email: newUserEmail,
      college: newUserCollege,
      grantAllPro: newUserGrantAll,
    });
    if (!res.ok) {
      setAddUserError(res.message || 'Could not add user.');
      return;
    }
    setNewUserName('');
    setNewUserEmail('');
    setNewUserCollege('');
    setAddUserError('');
    setAddUserOpen(false);
  };

  const adjustLimit = (delta: number) => {
    setAdminState((prev) => ({
      ...prev,
      freeLimit: Math.max(1, Math.min(10, prev.freeLimit + delta)),
    }));
  };

  const query = studentSearch.trim().toLowerCase();
  const filteredStudents = adminState.students.filter((st) => {
    if (!query) return true;
    return `${st.id} ${st.name} ${st.email} ${st.college}`.toLowerCase().includes(query);
  });

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      {/* App Overview Metrics */}
      <section className="flex flex-col gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Owner Admin Console
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Approve Pro permission requests and control student feature access
          </p>
        </div>

        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          <article className="theme-card h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-xs">
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              PRO REQUESTS
            </span>
            <span className="font-mono text-headline-md text-warning tabular-nums">
              {pendingRequests.length}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Awaiting approval
            </span>
          </article>

          <article className="theme-card h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-xs">
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ALLOWED PRO USERS
            </span>
            <span className="font-mono text-headline-md text-light-secondary dark:text-dark-secondary tabular-nums">
              {adminState.students.filter((s) => s.pro || s.allowedFeatures.length > 0).length}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              of {adminState.students.length} total users
            </span>
          </article>

          <article className="theme-card h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-xs">
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              TOTAL STUDENTS
            </span>
            <span className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {adminState.students.length}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Registered accounts
            </span>
          </article>

          <article className="theme-card h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-xs">
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              AI NOTES TODAY
            </span>
            <span className="font-mono text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {uploadsUsedToday}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              PDF &amp; photo scans
            </span>
          </article>
        </div>
      </section>

      {/* Incoming Pro Permission Requests */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Pro Permission Requests
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Students asking for Pro access appear here for your approval
            </p>
          </div>
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-mono text-label-sm shrink-0 tabular-nums">
            {pendingRequests.length} Pending
          </span>
        </div>

        {adminState.proRequests.length === 0 ? (
          <div className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No Pro access requests yet. When a student clicks &ldquo;Ask Owner for Pro Plan&rdquo; in Plans, their request will appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {adminState.proRequests.map((req) => {
              const draft = getDraftFeatures(req.id, req.requestedFeatures);
              return (
                <article
                  key={req.id}
                  className={`theme-card rounded-lg p-gutter-md flex flex-col gap-gutter-sm border ${
                    req.status === 'pending'
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-secondary'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="min-w-0">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {req.studentName}
                        </h3>
                        <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30 px-gutter-xs py-0.5 rounded-sm">
                          {req.studentId}
                        </span>
                      </div>
                      <p className="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {req.studentEmail} · {req.createdAt}
                      </p>
                      {req.note && (
                        <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface mt-1 p-gutter-xs rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container">
                          &ldquo;{req.note}&rdquo;
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm shrink-0 ${
                        req.status === 'pending'
                          ? 'bg-warning-container text-on-warning-container'
                          : req.status === 'approved'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {req.status === 'pending'
                        ? 'Pending'
                        : req.status === 'approved'
                        ? 'Allowed'
                        : 'Declined'}
                    </span>
                  </div>

                  {req.status === 'pending' && (
                    <>
                      <div className="flex flex-col gap-1">
                        <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Select Pro Features to Allow ({draft.length}/{PRO_FEATURES.length}):
                        </span>
                        <div className="flex flex-wrap gap-gutter-xs">
                          {PRO_FEATURES.map((f) => {
                            const selected = draft.includes(f.key);
                            return (
                              <button
                                key={f.key}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  toggleDraftFeature(req.id, req.requestedFeatures, f.key)
                                }
                                className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm border transition-colors duration-state-change ${
                                  selected
                                    ? 'bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container border-light-secondary'
                                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant'
                                }`}
                              >
                                {selected ? '✓ ' : '+ '}
                                {f.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-gutter-xs pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            approveProRequest(
                              req.id,
                              PRO_FEATURES.map((f) => f.key)
                            )
                          }
                          className="min-h-[38px] px-gutter-xs rounded-md bg-light-secondary text-light-on-secondary font-body text-label-sm"
                        >
                          Allow All Pro
                        </button>
                        <button
                          type="button"
                          disabled={draft.length === 0}
                          onClick={() => approveProRequest(req.id, draft)}
                          className="min-h-[38px] px-gutter-xs rounded-md bg-light-primary text-light-on-primary font-body text-label-sm disabled:opacity-50"
                        >
                          Allow Selected
                        </button>
                        <button
                          type="button"
                          onClick={() => declineProRequest(req.id)}
                          className="min-h-[38px] px-gutter-xs rounded-md bg-light-error-container text-light-on-error-container font-body text-label-sm"
                        >
                          Decline
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Student Permissions & Account Manager */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              User Pro Permissions
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Allow or revoke Pro features per user, or reset passwords
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAddUserOpen((prev) => !prev);
              setAddUserError('');
            }}
            className="min-h-[36px] px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-md shrink-0 transition-colors duration-state-change"
          >
            {addUserOpen ? 'Close' : '+ Add User'}
          </button>
        </div>

        {addUserOpen && (
          <form
            onSubmit={handleAddStudent}
            className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
          >
            <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Add User &amp; Set Pro Permission
            </h3>
            <input
              type="text"
              required
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Student name"
              className="w-full min-h-[42px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
            />
            <input
              type="text"
              required
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="Student email or Roll ID"
              className="w-full min-h-[42px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
            />
            <input
              type="text"
              value={newUserCollege}
              onChange={(e) => setNewUserCollege(e.target.value)}
              placeholder="Branch / College (optional)"
              className="w-full min-h-[42px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
            />
            <label className="flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={newUserGrantAll}
                onChange={(e) => setNewUserGrantAll(e.target.checked)}
                className="w-4 h-4 rounded-sm text-light-secondary border-light-outline-variant"
              />
              <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                Allow all Pro features immediately
              </span>
            </label>
            {addUserError && (
              <p className="font-body text-body-sm text-light-error dark:text-dark-error">
                {addUserError}
              </p>
            )}
            <button
              type="submit"
              className="w-full min-h-[42px] rounded-md bg-light-primary text-light-on-primary font-body text-label-lg"
            >
              Add User
            </button>
          </form>
        )}

        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px] absolute left-3 pointer-events-none"
          >
            search
          </span>
          <input
            type="search"
            value={studentSearch}
            onChange={(e) => setStudentSearch(e.target.value)}
            placeholder="Search by User ID, name, or email..."
            aria-label="Search student accounts"
            className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
          />
        </div>

        {filteredStudents.length === 0 ? (
          <div className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No student accounts yet. Users appear automatically when they sign up or request Pro access, or tap &ldquo;+ Add User&rdquo; above.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {filteredStudents.map((st) => {
              const allowed = Array.isArray(st.allowedFeatures) ? st.allowedFeatures : [];
              const isShown = !!revealedPasswords[st.id];
              return (
                <article
                  key={st.id}
                  className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="min-w-0">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {st.name}
                        </h3>
                        <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30 px-gutter-xs py-gutter-xs rounded-sm">
                          {st.id}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {st.college}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStudentProPermission(st.id)}
                      className={`min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-body text-label-md shrink-0 ${
                        st.pro
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      {st.pro ? 'Pro Allowed' : 'Allow All Pro'}
                    </button>
                  </div>

                  <div className="p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        ID / Email:
                      </span>
                      <span className="font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                        {st.email}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Password:
                      </span>
                      <span className="font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface">
                        {isShown ? st.password || 'Not set' : '••••••••'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Permitted Pro Features ({allowed.length}/{PRO_FEATURES.length}):
                    </span>
                    <div className="flex flex-wrap gap-gutter-xs">
                      {PRO_FEATURES.map((f) => {
                        const active = allowed.includes(f.key);
                        return (
                          <button
                            key={f.key}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleStudentFeaturePermission(st.id, f.key)}
                            className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm border transition-colors duration-state-change ${
                              active
                                ? 'bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container border-light-secondary'
                                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedPasswords((prev) => ({ ...prev, [st.id]: !prev[st.id] }))
                      }
                      className="min-h-[36px] px-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md"
                    >
                      {isShown ? 'Hide Password' : 'View Password'}
                    </button>
                    <button
                      type="button"
                      onClick={() => resetStudentPassword(st.id)}
                      className="min-h-[36px] px-gutter-sm rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-body text-label-md"
                    >
                      Reset Password
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Owner Pro Access Code Manager */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Owner Pro Access Codes
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Optional private invite codes that grant instant Pro access
            </p>
          </div>
          <button
            type="button"
            onClick={generateRandomCode}
            className="min-h-[36px] px-gutter-md py-gutter-xs rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-md shrink-0 transition-colors duration-state-change"
          >
            + Generate
          </button>
        </div>

        <form onSubmit={addCustomCode} className="flex items-center gap-gutter-sm">
          <input
            type="text"
            value={newCodeInput}
            onChange={(e) => setNewCodeInput(e.target.value)}
            placeholder="Custom code (e.g. CLASS-PRO-2026)"
            aria-label="Custom owner code"
            className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          />
          <button
            type="submit"
            className="min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg shrink-0 transition-colors duration-state-change"
          >
            Create
          </button>
        </form>

        <div className="flex flex-col gap-gutter-sm">
          {adminState.codes.map((item, idx) => (
            <article
              key={item.code}
              className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-gutter-xs">
                  <span className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {item.code}
                  </span>
                  <span
                    className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm ${
                      item.active
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {item.active ? 'Active' : 'Revoked'}
                  </span>
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {item.uses} redemptions
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleCode(idx)}
                className="min-h-[36px] px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md shrink-0"
              >
                {item.active ? 'Revoke' : 'Restore'}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* App Controls */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          App Controls
        </h2>

        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Free Daily Upload Limit
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Max PDFs/photos per day on Free Plan
              </p>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => adjustLimit(-1)}
                aria-label="Decrease limit"
                className="w-9 h-9 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface flex items-center justify-center font-mono text-title-md"
              >
                -
              </button>
              <span className="w-8 text-center font-mono text-title-md text-light-primary dark:text-dark-primary tabular-nums">
                {adminState.freeLimit}
              </span>
              <button
                type="button"
                onClick={() => adjustLimit(1)}
                aria-label="Increase limit"
                className="w-9 h-9 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface flex items-center justify-center font-mono text-title-md"
              >
                +
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block">
                Handwritten Note OCR
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                Enable notebook photo scanning
              </span>
            </div>
            <input
              type="checkbox"
              checked={adminState.ocrEnabled}
              onChange={(e) =>
                setAdminState((prev) => ({ ...prev, ocrEnabled: e.target.checked }))
              }
              className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary"
            />
          </label>

          <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
            <div>
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block">
                Beginner Analogy Mode
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                Default to plain-English explanations
              </span>
            </div>
            <input
              type="checkbox"
              checked={adminState.beginnerMode}
              onChange={(e) =>
                setAdminState((prev) => ({ ...prev, beginnerMode: e.target.checked }))
              }
              className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary"
            />
          </label>
        </article>
      </section>
    </main>
  );
}
