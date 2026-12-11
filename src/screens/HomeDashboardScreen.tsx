import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export function HomeDashboardScreen() {
  const {
    navigate,
    setAskModalOpen,
    subjects,
    addSubject,
    goals,
    addGoal,
    toggleGoal,
    deleteGoal,
    libraryItems,
    toggleLibraryBookmark,
    tasks,
    studentSession,
  } = useApp();

  const [quickAddSubjectOpen, setQuickAddSubjectOpen] = useState(false);
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjCode, setNewSubjCode] = useState('');
  const [subjError, setSubjError] = useState('');

  const [addingGoal, setAddingGoal] = useState(false);
  const [goalLabel, setGoalLabel] = useState('');
  const [goalDuration, setGoalDuration] = useState('15m');

  const firstName = studentSession.name ? studentSession.name.split(' ')[0] : 'Student';
  const doneCount = goals.filter((g) => g.done).length;
  const pct = goals.length > 0 ? Math.round((doneCount / goals.length) * 100) : 0;

  const bookmarkedItems = libraryItems.filter((item) => item.bookmarked);
  const nextPendingTask = tasks.find((t) => !t.done);

  const handleQuickAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addSubject({ name: newSubjName, code: newSubjCode });
    if (!res.ok) {
      setSubjError(res.message || 'Could not add subject.');
      return;
    }
    setNewSubjName('');
    setNewSubjCode('');
    setSubjError('');
    setQuickAddSubjectOpen(false);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalLabel.trim()) return;
    addGoal(goalLabel, goalDuration);
    setGoalLabel('');
    setGoalDuration('15m');
    setAddingGoal(false);
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      {/* Greeting & Quick Actions */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface text-balance">
              Hey {firstName}, let&apos;s prep
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Organize your subjects and get step-by-step AI breakdowns.
            </p>
          </div>
          <div className="flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container shrink-0">
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              local_fire_department
            </span>
            <span className="font-mono text-label-md tabular-nums">
              {doneCount > 0 ? '1d' : '0d'}
            </span>
          </div>
        </div>

        {/* Quick Actions: Upload Notes + Ask AI */}
        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          <button
            type="button"
            onClick={() => navigate('upload')}
            className="h-full text-left bg-light-primary text-light-on-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                upload_file
              </span>
            </div>
            <div>
              <h2 className="font-headline text-title-md text-light-on-primary">Upload Notes</h2>
              <p className="font-body text-body-sm text-primary-95">PDF, page or photo</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAskModalOpen(true)}
            className="h-full text-left bg-light-secondary text-light-on-secondary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-secondary-container transition-colors duration-state-change"
          >
            <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                auto_awesome
              </span>
            </div>
            <div>
              <h2 className="font-headline text-title-md text-light-on-secondary">Ask AI</h2>
              <p className="font-body text-body-sm text-secondary-95">Simple step-by-step</p>
            </div>
          </button>
        </div>
      </section>

      {/* Upcoming Task / Exam Countdown & Daily Study Goals */}
      <section className="flex flex-col gap-gutter-md">
        <article
          onClick={() => navigate('planner')}
          className="theme-card cursor-pointer bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change"
        >
          <div className="flex items-center gap-gutter-md min-w-0">
            <div className="w-11 h-11 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                event_upcoming
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                NEXT UPCOMING
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {nextPendingTask ? nextPendingTask.title : 'No exams or tasks scheduled'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {nextPendingTask ? nextPendingTask.due : 'Tap to add assignments or exam dates in Planner'}
              </p>
            </div>
          </div>
          <span
            className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            chevron_right
          </span>
        </article>

        {/* Daily Study Goals Card */}
        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Daily Study Goals
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {goals.length > 0
                  ? `${doneCount} of ${goals.length} completed today`
                  : 'Add study goals for today'}
              </p>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <span className="font-mono text-label-md text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30 px-gutter-sm py-gutter-xs rounded-full tabular-nums">
                {pct}%
              </span>
              <button
                type="button"
                onClick={() => setAddingGoal((prev) => !prev)}
                aria-label="Add study goal"
                className="w-8 h-8 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {addingGoal ? 'close' : 'add'}
                </span>
              </button>
            </div>
          </header>

          {addingGoal && (
            <form onSubmit={handleAddGoal} className="flex items-center gap-gutter-xs">
              <input
                type="text"
                required
                value={goalLabel}
                onChange={(e) => setGoalLabel(e.target.value)}
                placeholder="e.g. Revise Unit 1 notes"
                className="flex-1 min-h-[40px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
              />
              <input
                type="text"
                value={goalDuration}
                onChange={(e) => setGoalDuration(e.target.value)}
                placeholder="15m"
                aria-label="Goal duration"
                className="w-16 min-h-[40px] px-gutter-xs text-center rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] px-gutter-md rounded-md bg-light-primary text-light-on-primary font-body text-label-sm shrink-0"
              >
                Add
              </button>
            </form>
          )}

          <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
            <div
              className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-surface-enter"
              style={{ width: `${pct}%` }}
            />
          </div>

          {goals.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center py-gutter-xs">
              No goals yet. Tap + above to create your first daily goal.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container"
                >
                  <label className="flex items-center gap-gutter-md flex-1 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={g.done}
                      onChange={() => toggleGoal(g.id)}
                      className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary shrink-0"
                    />
                    <span
                      className={`font-body text-body-md text-light-on-surface dark:text-dark-on-surface flex-1 ${
                        g.done ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {g.label}
                    </span>
                  </label>
                  <span
                    className={`font-body text-label-sm shrink-0 ${
                      g.done
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {g.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteGoal(g.id)}
                    aria-label={`Remove goal ${g.label}`}
                    className="w-7 h-7 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error flex items-center justify-center shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* My Subjects */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            My Subjects
          </h2>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setQuickAddSubjectOpen((prev) => !prev);
                setSubjError('');
              }}
              className="min-h-[32px] px-gutter-sm rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-body text-label-sm inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {quickAddSubjectOpen ? 'close' : 'add'}
              </span>
              <span>Add Subject</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('subjects')}
              className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary"
            >
              {subjects.length} Active
            </button>
          </div>
        </div>

        {quickAddSubjectOpen && (
          <form
            onSubmit={handleQuickAddSubject}
            className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
          >
            <input
              type="text"
              required
              value={newSubjName}
              onChange={(e) => {
                setNewSubjName(e.target.value);
                setSubjError('');
              }}
              placeholder="Subject name (e.g. Data Structures)"
              className="w-full min-h-[42px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
            />
            <div className="flex items-center gap-gutter-sm">
              <input
                type="text"
                value={newSubjCode}
                onChange={(e) => setNewSubjCode(e.target.value)}
                placeholder="Code / Sem (optional)"
                className="flex-1 min-h-[40px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary font-body text-label-md shrink-0"
              >
                Save
              </button>
            </div>
            {subjError && (
              <p className="font-body text-body-sm text-light-error dark:text-dark-error">
                {subjError}
              </p>
            )}
          </form>
        )}

        {subjects.length === 0 ? (
          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col items-center text-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                library_add
              </span>
            </span>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Add your subjects
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Start fresh by adding any subjects or topics you want to learn.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('subjects')}
              className="min-h-[40px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary font-body text-label-md"
            >
              Open Subject Vault
            </button>
          </article>
        ) : (
          <div className="grid grid-cols-2 gap-gutter-md items-stretch">
            {subjects.map((sub) => {
              const itemCount = libraryItems.filter((i) => i.subject === sub.name).length;
              const formulaCount = libraryItems.filter(
                (i) => i.subject === sub.name && i.type === 'Formulas'
              ).length;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => navigate('upload', { subject: sub.name })}
                  className="theme-card h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-9 h-9 rounded-md flex items-center justify-center ${
                        sub.tone === 'primary'
                          ? 'bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary'
                          : 'bg-secondary-95 dark:bg-dark-secondary-container/30 text-light-secondary dark:text-dark-secondary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {sub.icon}
                      </span>
                    </span>
                    {sub.code && (
                      <span
                        className={`font-mono text-label-sm truncate max-w-[90px] ${
                          sub.tone === 'primary'
                            ? 'text-light-primary dark:text-dark-primary'
                            : 'text-light-secondary dark:text-dark-secondary'
                        }`}
                      >
                        {sub.code}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {sub.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {itemCount} item{itemCount === 1 ? '' : 's'}
                      {formulaCount > 0 ? ` · ${formulaCount} formulas` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Bookmarks */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Saved Bookmarks
          </h2>
          <button
            type="button"
            onClick={() => navigate('subjects')}
            className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary"
          >
            Subject Vault
          </button>
        </div>

        {bookmarkedItems.length === 0 ? (
          <div className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No bookmarked notes yet. Bookmark saved items in Subject Vault for quick revision.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {bookmarkedItems.slice(0, 4).map((item) => (
              <article
                key={item.id}
                className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <button
                  type="button"
                  onClick={() =>
                    navigate(item.type === 'AI Solution' ? 'ask-ai' : 'upload', {
                      subject: item.subject,
                    })
                  }
                  className="flex-1 min-w-0 text-left"
                >
                  <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary block truncate">
                    {item.subject} · {item.type}
                  </span>
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {item.meta}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLibraryBookmark(item.id)}
                  aria-label="Toggle bookmark"
                  className="w-10 h-10 rounded-full bg-primary-95 dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                    aria-hidden="true"
                  >
                    bookmark
                  </span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
