import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

type BreakdownTab = 'steps' | 'formulas' | 'revision' | 'practice';

export function UploadBreakdownScreen() {
  const {
    hasProFeature,
    uploadsUsedToday,
    incrementUploadsUsed,
    adminState,
    subjects,
    selectedUploadSubject,
    setSelectedUploadSubject,
    breakdown,
    setBreakdown,
    addLibraryItem,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<BreakdownTab>('steps');
  const [uploadTitle, setUploadTitle] = useState('Tap to upload PDF or photo');
  const [customTopic, setCustomTopic] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    mimeType: string;
    base64: string;
    previewUrl?: string;
  } | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [noteBookmarked, setNoteBookmarked] = useState(true);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);

  const isPro = hasProFeature('unlimited');
  const remaining = Math.max(0, adminState.freeLimit - uploadsUsedToday);

  const subjectOptions = subjects.length > 0 ? subjects.map((s) => s.name) : ['General'];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadTitle(`Uploaded: ${file.name}`);
    setErrorMsg('');

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : '';
      const previewUrl = file.type.startsWith('image/') ? result : undefined;
      setSelectedFile({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64,
        previewUrl,
      });
    };
    reader.readAsDataURL(file);
  };

  const runGeminiBreakdown = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedFile && !customTopic.trim()) {
      setErrorMsg('Upload a PDF/photo or enter a topic below to analyze with AI.');
      return;
    }
    if (!isPro && remaining <= 0) {
      setErrorMsg(
        `You reached your ${adminState.freeLimit}/day free upload limit. Go to Plans to ask the Owner for Unlimited Scans permission.`
      );
      return;
    }

    setAnalyzing(true);
    setErrorMsg('');
    setSelectedOptionIdx(null);

    try {
      const res = await fetch('/api/ai/breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: customTopic.trim(),
          subject: selectedUploadSubject,
          fileName: selectedFile?.name || '',
          mimeType: selectedFile?.mimeType || '',
          fileBase64: selectedFile?.base64 || '',
          beginnerMode: adminState.beginnerMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze study note.');
      }

      setBreakdown({
        subject: data.subject || selectedUploadSubject,
        title: data.title || customTopic.trim() || selectedFile?.name || 'AI Study Breakdown',
        subtitle: data.subtitle || `${selectedUploadSubject} · Beginner AI Breakdown`,
        imageUrl: selectedFile?.previewUrl,
        steps: Array.isArray(data.steps) ? data.steps : [],
        formulas: Array.isArray(data.formulas) ? data.formulas : [],
        revision: Array.isArray(data.revision) ? data.revision : [],
        practice: data.practice,
      });
      incrementUploadsUsed();
      addLibraryItem({
        subject: selectedUploadSubject,
        type: 'AI Solution',
        title: data.title || customTopic.trim() || selectedFile?.name || 'AI Breakdown',
        meta: 'Analyzed with AI · Just now',
        bookmarked: true,
      });
      setActiveTab('steps');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze note right now.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      {/* Upload Source Card */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Upload &amp; Learn
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              PDF notes, textbook pages, handwritten notes &amp; questions
            </p>
          </div>
          <span className="font-mono text-label-sm text-light-primary dark:text-dark-primary bg-primary-95 dark:bg-dark-primary-container/30 px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0">
            {isPro ? 'Unlimited' : `${remaining}/${adminState.freeLimit} left`}
          </span>
        </div>

        {/* Upload Dropzone */}
        <label className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-dashed border-light-primary dark:border-dark-primary rounded-lg p-gutter-lg flex flex-col items-center text-center gap-gutter-sm cursor-pointer hover:bg-primary-95/50 dark:hover:bg-dark-surface-container transition-colors duration-state-change">
          <input
            type="file"
            accept=".pdf,image/*"
            disabled={!adminState.ocrEnabled}
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              cloud_upload
            </span>
          </div>
          <div>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block">
              {adminState.ocrEnabled ? uploadTitle : 'Handwritten OCR paused by Owner'}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Supports handwritten pages, textbook snaps &amp; question papers
            </span>
          </div>
        </label>

        {/* Subject + Topic Analyzer Bar */}
        <form onSubmit={runGeminiBreakdown} className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <select
              aria-label="Select subject"
              value={subjectOptions.includes(selectedUploadSubject) ? selectedUploadSubject : subjectOptions[0]}
              onChange={(e) => setSelectedUploadSubject(e.target.value)}
              className="max-w-[155px] min-h-[44px] px-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
            >
              {subjectOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Or type any topic to break down..."
              className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </div>
          {subjects.length === 0 && (
            <button
              type="button"
              onClick={() => navigate('subjects')}
              className="self-start font-body text-label-sm text-light-primary dark:text-dark-primary inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                add
              </span>
              <span>Add custom subjects in Subject Vault</span>
            </button>
          )}
          <button
            type="submit"
            disabled={analyzing}
            className="w-full min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg flex items-center justify-center gap-gutter-xs transition-colors duration-state-change disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>{analyzing ? 'Analyzing with AI...' : 'Generate AI Breakdown'}</span>
          </button>
        </form>

        {errorMsg && (
          <p className="font-body text-body-sm p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container">
            {errorMsg}
          </p>
        )}

        {/* Active Note Preview */}
        {breakdown && (
          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center gap-gutter-md">
            {breakdown.imageUrl ? (
              <SafeImage
                src={breakdown.imageUrl}
                alt={breakdown.title}
                fallbackIcon="description"
                className="w-16 h-16 rounded-md object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  description
                </span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary block truncate">
                {breakdown.subject} · AI Breakdown
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {breakdown.title}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {breakdown.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNoteBookmarked((prev) => !prev)}
              aria-label="Bookmark this note"
              className="w-10 h-10 rounded-full bg-primary-95 dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0"
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: noteBookmarked ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                {noteBookmarked ? 'bookmark' : 'bookmark_border'}
              </span>
            </button>
          </article>
        )}
      </section>

      {/* AI Breakdown Tabs or Empty State */}
      {!breakdown ? (
        <section className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-11 h-11 rounded-full bg-secondary-95 dark:bg-dark-secondary-container/30 text-light-secondary dark:text-dark-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              auto_awesome
            </span>
          </div>
          <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Ready to break down your notes
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Upload a PDF/photo or enter any topic above to generate step-by-step explanations, key formulas, a 2-minute cheat sheet, and a practice question.
          </p>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-md">
          <div
            role="tablist"
            aria-label="AI Breakdown Sections"
            className="grid grid-cols-4 gap-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant"
          >
          {(['steps', 'formulas', 'revision', 'practice'] as BreakdownTab[]).map((tab) => {
            const labels: Record<BreakdownTab, string> = {
              steps: 'Steps',
              formulas: 'Formulas',
              revision: 'Revision',
              practice: 'Practice',
            };
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab)}
                className={`py-gutter-sm px-gutter-xs rounded-sm font-body text-label-sm text-center transition-colors duration-state-change ${
                  selected
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Steps */}
        {activeTab === 'steps' && (
          <div role="tabpanel" className="flex flex-col gap-gutter-md">
            {breakdown.steps.map((step, idx) => (
              <article
                key={idx}
                className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className={`w-7 h-7 rounded-full font-mono text-label-md flex items-center justify-center shrink-0 ${
                      idx % 2 === 0
                        ? 'bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container'
                        : 'bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {step.title}
                  </h3>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Tab 2: Formulas */}
        {activeTab === 'formulas' && (
          <div role="tabpanel" className="flex flex-col gap-gutter-md">
            {breakdown.formulas.map((f, idx) => (
              <article
                key={idx}
                className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <span
                  className={`font-body text-label-sm ${
                    idx % 2 === 0
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-secondary dark:text-dark-secondary'
                  }`}
                >
                  {f.label}
                </span>
                <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface overflow-x-auto">
                  {f.formula}
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {f.note}
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Tab 3: Revision */}
        {activeTab === 'revision' && (
          <div role="tabpanel" className="flex flex-col gap-gutter-md">
            <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                2-Minute Exam Cheat Sheet
              </h3>
              <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {breakdown.revision.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-success text-[18px] mt-0.5 shrink-0"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        )}

        {/* Tab 4: Practice */}
        {activeTab === 'practice' && breakdown.practice && (
          <div role="tabpanel" className="flex flex-col gap-gutter-md">
            <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                BEGINNER PRACTICE · Q1
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                {breakdown.practice.question}
              </h3>
              <div className="grid grid-cols-2 gap-gutter-sm">
                {breakdown.practice.options.map((opt, idx) => {
                  const chosen = selectedOptionIdx === idx;
                  let btnStyle =
                    'border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface';
                  if (chosen) {
                    btnStyle = opt.isCorrect
                      ? 'border-2 border-success bg-success-container text-on-success-container'
                      : 'border-2 border-light-error bg-light-error-container text-light-on-error-container';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedOptionIdx(idx)}
                      className={`min-h-[44px] px-gutter-md rounded-md font-mono text-mono-md ${btnStyle}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {selectedOptionIdx !== null && (
                <p
                  className={`font-body text-body-sm p-gutter-sm rounded-md ${
                    breakdown.practice.options[selectedOptionIdx]?.isCorrect
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {breakdown.practice.options[selectedOptionIdx]?.isCorrect
                    ? `Correct! ${breakdown.practice.explanation}`
                    : `Not quite—${breakdown.practice.explanation}`}
                </p>
              )}
            </article>
          </div>
        )}
      </section>
      )}
    </main>
  );
}
