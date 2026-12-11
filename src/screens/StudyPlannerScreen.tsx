import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

type PlannerTab = 'tasks' | 'timetable' | 'focus';

export function StudyPlannerScreen() {
  const {
    subjects,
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
  } = useApp();

  const [tab, setTab] = useState<PlannerTab>('tasks');
  const [taskInput, setTaskInput] = useState('');
  const [habitInput, setHabitInput] = useState('');
  const [selectedDay, setSelectedDay] = useState(1);

  const [blockTitle, setBlockTitle] = useState('');
  const [blockSubtitle, setBlockSubtitle] = useState('');
  const [blockTime, setBlockTime] = useState('06:00 PM');

  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    addTask(taskInput);
    setTaskInput('');
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitInput.trim()) return;
    addHabit(habitInput);
    setHabitInput('');
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const title = blockTitle.trim();
    if (!title) return;
    addTimetableBlock({
      day: selectedDay,
      title,
      subtitle: blockSubtitle.trim() || 'Study session',
      time: blockTime.trim() || '06:00 PM',
      tone: timetableBlocks.length % 2 === 0 ? 'primary' : 'secondary',
    });
    setBlockTitle('');
    setBlockSubtitle('');
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const timerLabel =
    secondsLeft === 0
      ? 'Completed!'
      : running
      ? 'Pause Focus'
      : secondsLeft < 25 * 60
      ? 'Resume Focus'
      : 'Start Focus';

  const days = [
    { label: 'Mon', num: 1 },
    { label: 'Tue', num: 2 },
    { label: 'Wed', num: 3 },
    { label: 'Thu', num: 4 },
    { label: 'Fri', num: 5 },
  ];

  const dayBlocks = timetableBlocks.filter((b) => b.day === selectedDay);

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      {/* Title & Mode Tabs */}
      <section className="flex flex-col gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Planner &amp; Focus
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Smart timetable, assignments, habits &amp; Pomodoro focus
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Planner Views"
          className="grid grid-cols-3 gap-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant"
        >
          {(['tasks', 'timetable', 'focus'] as PlannerTab[]).map((t) => {
            const labels: Record<PlannerTab, string> = {
              tasks: 'Tasks & Lab',
              timetable: 'Timetable',
              focus: 'Focus & Habits',
            };
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t)}
                className={`py-gutter-sm px-gutter-xs rounded-sm font-body text-label-sm text-center transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {labels[t]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Panel 1: Tasks */}
      {tab === 'tasks' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-md">
          <form onSubmit={handleAddTask} className="flex items-center gap-gutter-sm">
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="Add assignment, exam date, or reminder..."
              aria-label="New task or assignment"
              className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
            <button
              type="submit"
              className="min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg shrink-0"
            >
              Add
            </button>
          </form>

          {tasks.length === 0 ? (
            <div className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No tasks or assignments yet. Add your first task above to track deadlines.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {tasks.map((t) => (
                <article
                  key={t.id}
                  className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <label className="flex items-center gap-gutter-md flex-1 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={t.done}
                      onChange={() => toggleTask(t.id)}
                      className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary shrink-0"
                    />
                    <div className="min-w-0">
                      <span
                        className={`font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block ${
                          t.done ? 'line-through opacity-60' : ''
                        }`}
                      >
                        {t.title}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                        {t.due}
                      </span>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteTask(t.id)}
                    aria-label={`Delete ${t.title}`}
                    className="w-8 h-8 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error flex items-center justify-center shrink-0"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Panel 2: Timetable */}
      {tab === 'timetable' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-md">
          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Weekly Schedule
              </h2>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container font-body text-label-sm">
                Smart Timetable
              </span>
            </div>

            <div className="grid grid-cols-5 gap-gutter-xs text-center">
              {days.map((d) => {
                const active = selectedDay === d.num;
                const count = timetableBlocks.filter((b) => b.day === d.num).length;
                return (
                  <button
                    key={d.num}
                    type="button"
                    onClick={() => setSelectedDay(d.num)}
                    className={`p-gutter-sm rounded-md transition-colors duration-state-change ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <span
                      className={`font-body text-label-sm block ${
                        active
                          ? 'text-primary-95'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {d.label}
                    </span>
                    <span className="font-mono text-title-md tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Add Timetable Block Form */}
            <form onSubmit={handleAddBlock} className="flex flex-col gap-gutter-xs pt-1">
              <div className="flex items-center gap-gutter-xs">
                <input
                  type="text"
                  list="timetable-subject-suggestions"
                  required
                  value={blockTitle}
                  onChange={(e) => setBlockTitle(e.target.value)}
                  placeholder="Subject or class name"
                  className="flex-1 min-h-[40px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                />
                <datalist id="timetable-subject-suggestions">
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
                <input
                  type="text"
                  value={blockTime}
                  onChange={(e) => setBlockTime(e.target.value)}
                  placeholder="06:00 PM"
                  aria-label="Session time"
                  className="w-24 min-h-[40px] px-gutter-xs text-center rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-gutter-xs">
                <input
                  type="text"
                  value={blockSubtitle}
                  onChange={(e) => setBlockSubtitle(e.target.value)}
                  placeholder="Topic or room (optional)"
                  className="flex-1 min-h-[40px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-gutter-md rounded-md bg-light-primary text-light-on-primary font-body text-label-sm shrink-0"
                >
                  Add Block
                </button>
              </div>
            </form>

            {dayBlocks.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center py-gutter-sm">
                No study blocks scheduled for {days.find((d) => d.num === selectedDay)?.label}. Add one above.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {dayBlocks.map((block) => (
                  <div
                    key={block.id}
                    className={`p-gutter-sm rounded-md flex items-center justify-between gap-gutter-sm ${
                      block.tone === 'primary'
                        ? 'bg-primary-95 dark:bg-dark-primary-container/25'
                        : 'bg-secondary-95 dark:bg-dark-secondary-container/25'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block truncate">
                        {block.title}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                        {block.subtitle}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-label-md tabular-nums shrink-0 ${
                        block.tone === 'primary'
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-secondary dark:text-dark-secondary'
                      }`}
                    >
                      {block.time}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTimetableBlock(block.id)}
                      aria-label={`Remove ${block.title}`}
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
      )}

      {/* Panel 3: Focus Mode & Habits */}
      {tab === 'focus' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-md">
          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col items-center text-center gap-gutter-md">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-body text-label-sm">
              DISTRACTION-FREE FOCUS MODE
            </span>
            <span className="font-mono text-display-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {mins}:{secs}
            </span>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) {
                    setSecondsLeft(25 * 60);
                    setRunning(true);
                  } else {
                    setRunning((prev) => !prev);
                  }
                }}
                className="min-h-[44px] px-gutter-xl py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-body text-label-lg"
              >
                {timerLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                className="min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-lg"
              >
                Reset
              </button>
            </div>
          </article>

          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Daily Study Habits
            </h2>

            <form onSubmit={handleAddHabit} className="flex items-center gap-gutter-xs mb-1">
              <input
                type="text"
                value={habitInput}
                onChange={(e) => setHabitInput(e.target.value)}
                placeholder="Add a daily study habit..."
                className="flex-1 min-h-[40px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] px-gutter-md rounded-md bg-light-primary text-light-on-primary font-body text-label-sm shrink-0"
              >
                Add
              </button>
            </form>

            {habits.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center py-gutter-xs">
                No study habits yet. Add one above to track daily consistency.
              </p>
            ) : (
              habits.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container"
                >
                  <label className="flex items-center gap-gutter-sm flex-1 min-w-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={h.done}
                      onChange={() => toggleHabit(h.id)}
                      className="w-5 h-5 rounded-sm text-light-primary border-light-outline-variant focus:ring-light-primary shrink-0"
                    />
                    <span
                      className={`font-body text-body-md text-light-on-surface dark:text-dark-on-surface ${
                        h.done ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {h.label}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteHabit(h.id)}
                    aria-label={`Remove habit ${h.label}`}
                    className="w-7 h-7 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error flex items-center justify-center shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              ))
            )}
          </article>
        </section>
      )}
    </main>
  );
}
