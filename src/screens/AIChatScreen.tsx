import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ChatMessage } from '../types';

export function AIChatScreen({
  composerInput,
  setComposerInput,
  sending,
  errorMsg,
  onSendMessage,
}: {
  composerInput: string;
  setComposerInput: (v: string) => void;
  sending: boolean;
  errorMsg: string;
  onSendMessage: (text: string) => void;
}) {
  const {
    subjects,
    chatSubject,
    setChatSubject,
    chatMessages,
    setChatMessages,
    resetChat,
    pendingChatPrompt,
    clearPendingChatPrompt,
    navigate,
  } = useApp();

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (pendingChatPrompt) {
      const p = pendingChatPrompt;
      clearPendingChatPrompt();
      onSendMessage(p);
    }
  }, [pendingChatPrompt, clearPendingChatPrompt, onSendMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, sending]);

  const subjectList = subjects.length > 0 ? subjects.map((s) => s.name) : ['General'];

  const toggleSaveCard = (id: string) => {
    setChatMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, bookmarked: !m.bookmarked } : m))
    );
  };

  return (
    <>
      {/* Chat Header & Subject Context Chips */}
      <section className="px-page-margin pt-gutter-lg pb-gutter-sm flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              AI Tutor Chat
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Zero-jargon explanations for complete beginners
            </p>
          </div>
          <button
            type="button"
            onClick={resetChat}
            className="inline-flex items-center gap-gutter-xs min-h-[36px] px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              refresh
            </span>
            <span className="font-body text-label-md">New Chat</span>
          </button>
        </div>

        <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
          {subjectList.map((sub) => {
            const active = chatSubject === sub;
            return (
              <button
                key={sub}
                type="button"
                aria-pressed={active}
                onClick={() => setChatSubject(sub)}
                className={`shrink-0 min-h-[36px] px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {sub}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => navigate('subjects')}
            className="shrink-0 min-h-[36px] px-gutter-md py-gutter-xs rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-body text-label-md inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span>Subject</span>
          </button>
        </div>
      </section>

      {/* Chat Conversation Stream */}
      <main className="flex-1 px-page-margin flex flex-col gap-gutter-lg">
        {chatMessages.length === 0 ? (
          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-9 h-9 rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  CampusMate AI Tutor
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Active subject: {chatSubject}
                </p>
              </div>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ask any question in {chatSubject} below and get a clear step-by-step explanation, simple analogy, and key formulas.
            </p>
          </article>
        ) : (
          chatMessages.map((msg) =>
            msg.role === 'student' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] bg-light-primary text-light-on-primary rounded-lg rounded-br-sm p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-primary-95">
                    You · {msg.subject}
                  </span>
                  <p className="font-body text-body-md text-light-on-primary text-pretty">
                    {msg.text}
                  </p>
                </div>
              </div>
            ) : (
              <article
                key={msg.id}
                className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-8 h-8 rounded-full bg-secondary-95 dark:bg-dark-secondary-container text-light-secondary dark:text-dark-on-secondary-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        auto_awesome
                      </span>
                    </span>
                    <div>
                      <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block">
                        {msg.title || 'CampusMate AI'}
                      </span>
                      <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary block">
                        Beginner Mode · Step-by-Step
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveCard(msg.id)}
                    aria-label="Bookmark explanation"
                    className="w-9 h-9 rounded-full bg-primary-95 dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: msg.bookmarked ? "'FILL' 1" : "'FILL' 0" }}
                      aria-hidden="true"
                    >
                      {msg.bookmarked ? 'bookmark' : 'bookmark_border'}
                    </span>
                  </button>
                </header>

                {msg.analogy && (
                  <div className="p-gutter-md rounded-md bg-secondary-95 dark:bg-dark-secondary-container/25 flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                      SIMPLE ANALOGY
                    </span>
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                      {msg.analogy}
                    </p>
                  </div>
                )}

                {msg.steps && msg.steps.length > 0 && (
                  <div className="flex flex-col gap-gutter-sm">
                    {msg.steps.map((s, idx) => (
                      <div key={idx} className="flex items-start gap-gutter-sm">
                        <span className="w-6 h-6 rounded-full bg-primary-95 dark:bg-dark-primary-container/30 text-light-primary dark:text-dark-primary font-mono text-label-sm flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                          <strong className="text-light-on-surface dark:text-dark-on-surface">
                            {s.label}
                          </strong>{' '}
                          {s.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {msg.formula && (
                  <div className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface overflow-x-auto">
                    {msg.formula}
                  </div>
                )}

                {msg.summary && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {msg.summary}
                  </p>
                )}
              </article>
            )
          )
        )}

        {sending && (
          <article className="theme-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-light-secondary text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              CampusMate AI is writing a step-by-step explanation for {chatSubject}...
            </p>
          </article>
        )}

        {errorMsg && (
          <p className="font-body text-body-sm p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container">
            {errorMsg}
          </p>
        )}

        <div ref={bottomRef} />
      </main>
    </>
  );
}

export function AIChatComposerBar({
  composerInput,
  setComposerInput,
  sending,
  onSendMessage,
}: {
  composerInput: string;
  setComposerInput: (v: string) => void;
  sending: boolean;
  onSendMessage: (text: string) => void;
}) {
  const { navigate } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerInput.trim() || sending) return;
    onSendMessage(composerInput);
    setComposerInput('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="px-page-margin py-gutter-sm flex items-center gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      <button
        type="button"
        onClick={() => navigate('upload')}
        aria-label="Attach note or photo"
        className="w-11 h-11 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          add_photo_alternate
        </span>
      </button>
      <input
        type="text"
        value={composerInput}
        onChange={(e) => setComposerInput(e.target.value)}
        placeholder="Ask any question..."
        className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
      />
      <button
        type="submit"
        disabled={sending}
        aria-label="Send question"
        className="w-11 h-11 rounded-md bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0 hover:bg-light-secondary-container transition-colors duration-state-change disabled:opacity-60"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          send
        </span>
      </button>
    </form>
  );
}

export function useAIChatController() {
  const { chatSubject, chatMessages, setChatMessages, adminState } = useApp();
  const [composerInput, setComposerInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || sending) return;
    setErrorMsg('');

    const studentMsg: ChatMessage = {
      id: 'st_' + Date.now(),
      role: 'student',
      subject: chatSubject,
      text: clean,
    };

    const nextHistory = [...chatMessages, studentMsg];
    setChatMessages(nextHistory);
    setSending(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          subject: chatSubject,
          beginnerMode: adminState.beginnerMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI response.');
      }

      const aiMsg: ChatMessage = {
        id: 'ai_' + Date.now(),
        role: 'ai',
        subject: chatSubject,
        title: data.title || `Step-by-step for ${chatSubject}`,
        analogy: data.analogy || '',
        steps: Array.isArray(data.steps) ? data.steps : [],
        formula: data.formula || '',
        summary: data.summary || '',
        bookmarked: false,
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach Gemini AI.');
    } finally {
      setSending(false);
    }
  };

  return {
    composerInput,
    setComposerInput,
    sending,
    errorMsg,
    sendMessage,
  };
}
