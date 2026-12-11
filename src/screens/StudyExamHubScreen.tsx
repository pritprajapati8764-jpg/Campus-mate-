import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FlashcardItem } from '../types';

export function StudyExamHubScreen() {
  const { plan, hasProFeature, navigate, subjects, libraryItems, goals, tasks } = useApp();
  const isPro = plan === 'CampusMate Pro';
  const canFlashcards = hasProFeature('flashcards');
  const canCgpa = hasProFeature('cgpa');
  const canMockTests = hasProFeature('mock_tests');
  const canPdfPrep = hasProFeature('pdf_prep');
  const canAiTeacher = hasProFeature('ai_teacher');

  const [flipped, setFlipped] = useState(false);
  const [card, setCard] = useState<FlashcardItem | null>(null);
  const [generatingCard, setGeneratingCard] = useState(false);
  const [cardError, setCardError] = useState('');
  const [marks, setMarks] = useState(75);

  const sgpa = Math.min(10, Math.max(4, marks / 10 + 0.5)).toFixed(1);

  const xp =
    libraryItems.length * 40 +
    goals.filter((g) => g.done).length * 25 +
    tasks.filter((t) => t.done).length * 30;
  const level = Math.floor(xp / 250) + 1;

  const generateNewFlashcard = async () => {
    setGeneratingCard(true);
    setCardError('');
    try {
      const pool = subjects.length > 0 ? subjects.map((s) => s.name) : ['General Studies'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const res = await fetch('/api/ai/flashcard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: pick }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate flashcard.');
      setCard({
        subject: data.subject || pick,
        question: data.question,
        answer: data.answer,
      });
      setFlipped(false);
    } catch (err: unknown) {
      setCardError(err instanceof Error ? err.message : 'Unable to generate flashcard.');
    } finally {
      setGeneratingCard(false);
    }
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      {/* Header + Achievement XP Banner */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Study &amp; Exam Hub
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              AI prep tools, flashcards, CGPA predictor &amp; vault
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('planner')}
            className="min-h-[36px] px-gutter-md py-gutter-xs rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-body text-label-md inline-flex items-center gap-gutter-xs shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              calendar_month
            </span>
            <span>Planner</span>
          </button>
        </div>

        {/* Achievement Card */}
        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-11 h-11 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-[22px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                emoji_events
              </span>
            </div>
            <div>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                ACHIEVEMENT LEVEL {level}
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                Study Progress · {xp} XP
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {subjects.length} subject{subjects.length === 1 ? '' : 's'} · {libraryItems.length} saved note{libraryItems.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* Free Core Tools */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Free Study Tools
          </h2>
          <span className="font-body text-label-sm text-success bg-success-container px-gutter-sm py-gutter-xs rounded-full">
            Included Free
          </span>
        </div>

        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          <button
            type="button"
            onClick={() => navigate('upload')}
            className="theme-card h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change"
          >
            <span className="w-9 h-9 rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                calculate
              </span>
            </span>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Step-by-Step Solver
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Break down any numerical
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('subjects')}
            className="theme-card h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change"
          >
            <span className="w-9 h-9 rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                folder_special
              </span>
            </span>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Subject &amp; Doc Vault
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Add subjects &amp; store PDFs
              </p>
            </div>
          </button>
        </div>

        {/* Weak Topic Detector */}
        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-warning text-[20px]" aria-hidden="true">
                troubleshoot
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Quick Subject Revision
              </h3>
            </div>
            <span className="font-body text-label-sm text-on-warning-container bg-warning-container px-gutter-sm py-gutter-xs rounded-full tabular-nums">
              {subjects.length} Subject{subjects.length === 1 ? '' : 's'}
            </span>
          </div>

          {subjects.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Add subjects in Subject Vault to launch quick AI revision sessions here.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {subjects.slice(0, 3).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between p-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <span className="font-headline text-label-lg text-light-on-surface dark:text-dark-on-surface block truncate">
                      {sub.name}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate block">
                      {sub.code || 'Ready for quick revision'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('ask-ai', {
                        subject: sub.name,
                        prefillChat: `Give me a beginner-friendly overview of key exam topics in ${sub.name}`,
                      })
                    }
                    className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-body text-label-sm shrink-0"
                  >
                    Revise
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* CampusMate Pro Premium Features */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            CampusMate Pro Tools
          </h2>
          <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary bg-secondary-95 dark:bg-dark-secondary-container/30 px-gutter-sm py-gutter-xs rounded-full">
            {isPro ? 'Unlocked' : 'Pro'}
          </span>
        </div>

        {/* Auto Flashcard Generator */}
        <article className="bg-secondary-95 dark:bg-dark-secondary-container/20 border border-light-secondary rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-[20px]"
                aria-hidden="true"
              >
                style
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Auto Flashcard Generator
              </h3>
            </div>
            <button
              type="button"
              onClick={() => (canFlashcards ? generateNewFlashcard() : navigate('plans'))}
              disabled={generatingCard}
              className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary text-light-on-secondary font-body text-label-sm disabled:opacity-60"
            >
              {!canFlashcards
                ? 'Ask Owner'
                : generatingCard
                ? 'Generating...'
                : 'New AI Card'}
            </button>
          </div>

          {card ? (
            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change"
            >
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                {flipped ? 'ANSWER · TAP TO FLIP' : `QUESTION (${card.subject}) · TAP TO FLIP`}
              </span>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {flipped ? card.answer : card.question}
              </p>
            </button>
          ) : (
            <div className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md text-center">
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tap &ldquo;New AI Card&rdquo; above to generate a custom flashcard for your subjects.
              </p>
            </div>
          )}

          {cardError && (
            <p className="font-body text-body-sm text-light-error dark:text-dark-error">
              {cardError}
            </p>
          )}
        </article>

        {/* CGPA & Marks Predictor */}
        <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-[20px]"
                aria-hidden="true"
              >
                trending_up
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                CGPA &amp; Marks Predictor
              </h3>
            </div>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container font-body text-label-sm">
              {canCgpa ? 'Allowed' : 'Ask Owner'}
            </span>
          </div>

          <div className="flex items-center justify-between bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md rounded-md">
            <div>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                PROJECTED SGPA
              </span>
              <span className="font-mono text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                {sgpa}
              </span>
            </div>
            <div className="text-right">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                AVG SCORE
              </span>
              <span className="font-mono text-title-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {marks}%
              </span>
            </div>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Slide expected average marks across {subjects.length > 0 ? `${subjects.length} subject${subjects.length === 1 ? '' : 's'}` : 'your subjects'}:
            </span>
            <input
              type="range"
              min={45}
              max={98}
              value={marks}
              onChange={(e) => setMarks(parseInt(e.target.value, 10))}
              className="w-full accent-light-secondary"
            />
          </label>
        </article>

        {/* Pro Suite Grid */}
        <div className="grid grid-cols-2 gap-gutter-md items-stretch">
          <button
            type="button"
            onClick={() => navigate(canMockTests ? 'upload' : 'plans')}
            className="theme-card h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-[22px]" aria-hidden="true">
                quiz
              </span>
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary bg-secondary-95 dark:bg-dark-secondary-container/30 px-gutter-sm py-gutter-xs rounded-full">
                {canMockTests ? 'Allowed' : 'Ask Owner'}
              </span>
            </div>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                AI Mock Test
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Timed PYQ &amp; MCQ sets
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate(canPdfPrep ? 'upload' : 'plans')}
            className="theme-card h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-[22px]" aria-hidden="true">
                picture_as_pdf
              </span>
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary bg-secondary-95 dark:bg-dark-secondary-container/30 px-gutter-sm py-gutter-xs rounded-full">
                {canPdfPrep ? 'Allowed' : 'Ask Owner'}
              </span>
            </div>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                PDF to Exam Prep
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Full unit crash pack
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate(canAiTeacher ? 'ask-ai' : 'plans')}
            className="theme-card h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-[22px]" aria-hidden="true">
                record_voice_over
              </span>
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary bg-secondary-95 dark:bg-dark-secondary-container/30 px-gutter-sm py-gutter-xs rounded-full">
                {canAiTeacher ? 'Allowed' : 'Ask Owner'}
              </span>
            </div>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Talk to AI Teacher
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Voice doubt sessions
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('plans')}
            className="theme-card h-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col justify-between gap-gutter-sm"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-light-secondary dark:text-dark-secondary text-[22px]" aria-hidden="true">
                shield
              </span>
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary bg-secondary-95 dark:bg-dark-secondary-container/30 px-gutter-sm py-gutter-xs rounded-full">
                {isPro ? 'Allowed' : 'Ask Owner'}
              </span>
            </div>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Personal Exam Mode
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                24h cram blueprint
              </p>
            </div>
          </button>
        </div>
      </section>
    </main>
  );
}
