import React, { useEffect, useState } from 'react';
import { SUBJECT_ICON_OPTIONS, useApp } from '../context/AppContext';

export function SubjectVaultScreen() {
  const {
    subjects,
    addSubject,
    renameSubject,
    deleteSubject,
    libraryItems,
    addLibraryItem,
    deleteLibraryItem,
    toggleLibraryBookmark,
    navigate,
  } = useApp();

  const [subjectDrawerOpen, setSubjectDrawerOpen] = useState(false);
  const [fileDrawerOpen, setFileDrawerOpen] = useState(false);

  // Add Subject form state
  const [subjectNameInput, setSubjectNameInput] = useState('');
  const [subjectCodeInput, setSubjectCodeInput] = useState('');
  const [subjectIcon, setSubjectIcon] = useState('menu_book');
  const [subjectTone, setSubjectTone] = useState<'primary' | 'secondary'>('primary');
  const [subjectError, setSubjectError] = useState('');

  // Inline rename state
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [editCodeValue, setEditCodeValue] = useState('');
  const [editError, setEditError] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  // Store File form state
  const [newSubject, setNewSubject] = useState<string>(subjects[0]?.name || '');
  const [customFileSubject, setCustomFileSubject] = useState('');
  const [newType, setNewType] = useState<string>('PDF Notes');
  const [newTitle, setNewTitle] = useState('');
  const [attachedFileName, setAttachedFileName] = useState('Attach PDF or photo (optional)');

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((s) => s.name === newSubject)) {
      setNewSubject(subjects[0].name);
    } else if (subjects.length === 0) {
      setNewSubject('');
    }
    if (subjectFilter !== 'All' && !subjects.some((s) => s.name === subjectFilter)) {
      setSubjectFilter('All');
    }
  }, [subjects, newSubject, subjectFilter]);

  const subjectChips = ['All', ...subjects.map((s) => s.name)];

  const typeChips = [
    { key: 'All', label: 'All Types' },
    { key: 'PDF Notes', label: 'PDF Notes' },
    { key: 'AI Solution', label: 'AI Solutions' },
    { key: 'Formulas', label: 'Formulas' },
    { key: 'Bookmarked', label: 'Bookmarked' },
  ];

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addSubject({
      name: subjectNameInput,
      code: subjectCodeInput,
      icon: subjectIcon,
      tone: subjectTone,
    });
    if (!res.ok) {
      setSubjectError(res.message || 'Could not add subject.');
      return;
    }
    setSubjectError('');
    setSubjectNameInput('');
    setSubjectCodeInput('');
    setSubjectIcon('menu_book');
    setSubjectDrawerOpen(false);
    if (res.item) {
      setNewSubject(res.item.name);
    }
  };

  const startEditingSubject = (id: string, name: string, code?: string) => {
    setEditingSubjectId(id);
    setEditNameValue(name);
    setEditCodeValue(code || '');
    setEditError('');
  };

  const handleSaveRename = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const res = renameSubject(id, editNameValue, editCodeValue);
    if (!res.ok) {
      setEditError(res.message || 'Could not rename subject.');
      return;
    }
    setEditingSubjectId(null);
    setEditError('');
  };

  const handleAttachFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setAttachedFileName(f.name);
    if (!newTitle.trim()) setNewTitle(f.name);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    let targetSubject = newSubject;
    if (!targetSubject && customFileSubject.trim()) {
      const created = addSubject({ name: customFileSubject.trim() });
      targetSubject = created.item?.name || customFileSubject.trim();
    }
    if (!targetSubject) {
      targetSubject = 'General';
    }

    addLibraryItem({
      subject: targetSubject,
      type: newType,
      title,
      meta: 'Saved just now',
      bookmarked: false,
    });
    setNewTitle('');
    setCustomFileSubject('');
    setAttachedFileName('Attach PDF or photo (optional)');
    setFileDrawerOpen(false);
  };

  const q = searchQuery.trim().toLowerCase();
  const filtered = libraryItems.filter((item) => {
    const matchSubj = subjectFilter === 'All' || item.subject === subjectFilter;
    const matchType =
      typeFilter === 'All' ||
      (typeFilter === 'Bookmarked' ? item.bookmarked : item.type === typeFilter);
    const matchQuery =
      !q || item.title.toLowerCase().includes(q) || item.subject.toLowerCase().includes(q);
    return matchSubj && matchType && matchQuery;
  });

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-section">
      {/* Page Title & Action CTAs */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-sm">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Subject Vault
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Add subjects and organize PDFs, notes &amp; AI solutions
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              setSubjectDrawerOpen((prev) => !prev);
              setFileDrawerOpen(false);
              setSubjectError('');
            }}
            className="min-h-[42px] px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              library_add
            </span>
            <span>Add Subject</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFileDrawerOpen((prev) => !prev);
              setSubjectDrawerOpen(false);
            }}
            className="min-h-[42px] px-gutter-md py-gutter-xs rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-md inline-flex items-center justify-center gap-gutter-xs transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              upload_file
            </span>
            <span>Store File</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px] absolute left-3 pointer-events-none"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your subjects, notes & formulas..."
            aria-label="Search stored notes and solutions"
            className="w-full min-h-[44px] pl-10 pr-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          />
        </div>
      </section>

      {/* Add Subject Drawer */}
      {subjectDrawerOpen && (
        <section className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Add New Subject
            </h2>
            <button
              type="button"
              onClick={() => setSubjectDrawerOpen(false)}
              aria-label="Close add subject form"
              className="w-8 h-8 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <form onSubmit={handleAddSubject} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Subject Name
              </span>
              <input
                type="text"
                required
                value={subjectNameInput}
                onChange={(e) => {
                  setSubjectNameInput(e.target.value);
                  setSubjectError('');
                }}
                placeholder="e.g. Data Structures, Thermodynamics, Maths I"
                className="w-full min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Course Code or Semester (Optional)
              </span>
              <input
                type="text"
                value={subjectCodeInput}
                onChange={(e) => setSubjectCodeInput(e.target.value)}
                placeholder="e.g. CS201 · Sem 3"
                className="w-full min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Subject Icon
              </span>
              <div className="grid grid-cols-4 gap-gutter-xs">
                {SUBJECT_ICON_OPTIONS.map((opt) => {
                  const selected = subjectIcon === opt.icon;
                  return (
                    <button
                      key={opt.icon}
                      type="button"
                      onClick={() => setSubjectIcon(opt.icon)}
                      className={`min-h-[40px] px-gutter-xs rounded-md border flex flex-col items-center justify-center gap-0.5 transition-colors duration-state-change ${
                        selected
                          ? 'bg-primary-95 dark:bg-dark-primary-container/30 border-light-primary text-light-primary dark:text-dark-primary'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {opt.icon}
                      </span>
                      <span className="font-body text-[10px]">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Color Tag
              </span>
              <div className="grid grid-cols-2 gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => setSubjectTone('primary')}
                  className={`min-h-[40px] rounded-md font-body text-label-md border ${
                    subjectTone === 'primary'
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  Cobalt Blue
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectTone('secondary')}
                  className={`min-h-[40px] rounded-md font-body text-label-md border ${
                    subjectTone === 'secondary'
                      ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  Academic Violet
                </button>
              </div>
            </div>

            {subjectError && (
              <p className="font-body text-body-sm p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container">
                {subjectError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg transition-colors duration-state-change"
            >
              Add Subject
            </button>
          </form>
        </section>
      )}

      {/* Store New PDF / Note Drawer */}
      {fileDrawerOpen && (
        <section className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-secondary rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
              Save to Subject Vault
            </h2>
            <button
              type="button"
              onClick={() => setFileDrawerOpen(false)}
              aria-label="Close form"
              className="w-8 h-8 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <form onSubmit={handleSaveItem} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Subject
                </span>
                {subjects.length > 0 ? (
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="min-h-[44px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.name}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={customFileSubject}
                    onChange={(e) => setCustomFileSubject(e.target.value)}
                    placeholder="Subject name"
                    className="min-h-[44px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                )}
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Category
                </span>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="min-h-[44px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                >
                  <option value="PDF Notes">PDF Notes</option>
                  <option value="AI Solution">AI Solution</option>
                  <option value="Formulas">Formulas</option>
                  <option value="Revision">Revision</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Title or Topic
              </span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Unit 1 Lecture Notes.pdf"
                className="w-full min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary cursor-pointer">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                attach_file
              </span>
              <span className="font-body text-label-md truncate">{attachedFileName}</span>
              <input type="file" accept=".pdf,image/*" className="hidden" onChange={handleAttachFile} />
            </label>

            <button
              type="submit"
              className="w-full min-h-[44px] px-gutter-lg rounded-md bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-body text-label-lg transition-colors duration-state-change"
            >
              Save to Subject
            </button>
          </form>
        </section>
      )}

      {/* My Subjects Manager */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            My Subjects
          </h2>
          <span className="font-mono text-label-md text-light-primary dark:text-dark-primary tabular-nums">
            {subjects.length} subject{subjects.length === 1 ? '' : 's'}
          </span>
        </div>

        {subjects.length === 0 ? (
          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col items-center text-center gap-gutter-sm">
            <div className="w-11 h-11 rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                library_books
              </span>
            </div>
            <div>
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                No subjects added yet
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Add your subjects or topics to organize notes, key points, and AI study chats.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubjectDrawerOpen(true)}
              className="mt-1 min-h-[40px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary font-body text-label-md inline-flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Add Your First Subject</span>
            </button>
          </article>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {subjects.map((sub) => {
              const count = libraryItems.filter((i) => i.subject === sub.name).length;
              const isEditing = editingSubjectId === sub.id;

              if (isEditing) {
                return (
                  <form
                    key={sub.id}
                    onSubmit={(e) => handleSaveRename(e, sub.id)}
                    className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
                  >
                    <input
                      type="text"
                      required
                      value={editNameValue}
                      onChange={(e) => {
                        setEditNameValue(e.target.value);
                        setEditError('');
                      }}
                      placeholder="Subject name"
                      aria-label="Edit subject name"
                      className="w-full min-h-[40px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                    />
                    <input
                      type="text"
                      value={editCodeValue}
                      onChange={(e) => setEditCodeValue(e.target.value)}
                      placeholder="Course code or tag (optional)"
                      aria-label="Edit course code"
                      className="w-full min-h-[40px] px-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                    />
                    {editError && (
                      <p className="font-body text-body-sm text-light-error dark:text-dark-error">
                        {editError}
                      </p>
                    )}
                    <div className="flex items-center gap-gutter-xs justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingSubjectId(null)}
                        className="min-h-[36px] px-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="min-h-[36px] px-gutter-md rounded-md bg-light-primary text-light-on-primary font-body text-label-sm"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <article
                  key={sub.id}
                  className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <button
                    type="button"
                    onClick={() => setSubjectFilter(subjectFilter === sub.name ? 'All' : sub.name)}
                    className="flex items-center gap-gutter-md flex-1 min-w-0 text-left"
                  >
                    <span
                      className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${
                        sub.tone === 'primary'
                          ? 'bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary'
                          : 'bg-secondary-95 dark:bg-dark-secondary-container/30 text-light-secondary dark:text-dark-secondary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {sub.icon}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {sub.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {sub.code ? `${sub.code} · ` : ''}
                        {count} stored item{count === 1 ? '' : 's'}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditingSubject(sub.id, sub.name, sub.code)}
                      aria-label={`Rename ${sub.name}`}
                      className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSubject(sub.id)}
                      aria-label={`Delete ${sub.name}`}
                      className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Subject & Type Filter Rows */}
      <section className="flex flex-col gap-gutter-sm">
        <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          FILTER BY SUBJECT
        </span>
        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
          {subjectChips.map((subj) => {
            const active = subjectFilter === subj;
            return (
              <button
                key={subj}
                type="button"
                aria-pressed={active}
                onClick={() => setSubjectFilter(subj)}
                className={`shrink-0 min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {subj}
              </button>
            );
          })}
        </div>

        <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          CONTENT TYPE
        </span>
        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
          {typeChips.map((tc) => {
            const active = typeFilter === tc.key;
            return (
              <button
                key={tc.key}
                type="button"
                aria-pressed={active}
                onClick={() => setTypeFilter(tc.key)}
                className={`shrink-0 min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {tc.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filtered Results */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Stored Items
          </h2>
          <span className="font-mono text-label-md text-light-primary dark:text-dark-primary tabular-nums">
            {filtered.length} item{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {filtered.length === 0 ? (
            <div className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg text-center">
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {libraryItems.length === 0
                  ? 'No files stored yet. Tap Store File above to save notes, PDFs, or formulas.'
                  : 'No saved notes match this filter.'}
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const isAI = item.type === 'AI Solution';
              return (
                <article
                  key={item.id}
                  className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <button
                    type="button"
                    onClick={() => navigate(isAI ? 'ask-ai' : 'upload', { subject: item.subject })}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="flex items-center gap-gutter-xs mb-1">
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm ${
                          isAI
                            ? 'bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container'
                            : 'bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary'
                        }`}
                      >
                        {item.type}
                      </span>
                      <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {item.subject}
                      </span>
                    </div>
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.meta}
                    </p>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleLibraryBookmark(item.id)}
                      aria-label="Toggle bookmark"
                      className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center"
                    >
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={{ fontVariationSettings: item.bookmarked ? "'FILL' 1" : "'FILL' 0" }}
                        aria-hidden="true"
                      >
                        {item.bookmarked ? 'bookmark' : 'bookmark_border'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLibraryItem(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
