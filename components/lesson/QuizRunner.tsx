'use client';

import { useState } from 'react';
import type { QuizData } from '@/lib/curriculum';

export function QuizRunner({ quiz }: { quiz: QuizData }) {
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) {
    return null;
  }

  const question = questions[currentIdx];
  const options = Array.isArray(question.options) ? question.options : [];
  const correctIds = options.filter((o) => o.is_correct).map((o) => o.id);
  const isMultiSelect = correctIds.length > 1;

  const isAnswerCorrect =
    submitted &&
    selectedIds.length === correctIds.length &&
    correctIds.every((id) => selectedIds.includes(id));

  function toggleOption(optionId: string) {
    if (submitted) return;
    if (isMultiSelect) {
      setSelectedIds((prev) =>
        prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId]
      );
    } else {
      setSelectedIds([optionId]);
    }
  }

  function handleCheck() {
    if (selectedIds.length === 0 || submitted) return;
    const correct =
      selectedIds.length === correctIds.length &&
      correctIds.every((id) => selectedIds.includes(id));
    if (correct) {
      setScore((s) => s + 1);
    }
    setSubmitted(true);
  }

  function handleNext() {
    if (currentIdx + 1 >= questions.length) {
      try {
        window.localStorage.setItem(
          `pfs-quiz-score:${quiz.target_id}`,
          `${score} / ${questions.length}`
        );
      } catch {
        // ignore storage errors
      }
      setFinished(true);
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedIds([]);
    setSubmitted(false);
  }

  function handleRetake() {
    setCurrentIdx(0);
    setSelectedIds([]);
    setSubmitted(false);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <section className="my-8 rounded-lg border border-fd-border bg-fd-card p-6 text-fd-foreground">
        <div className="font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
          Scenario Quiz Complete
        </div>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="font-mono text-3xl font-bold tabular-nums">
            {score} / {questions.length}
          </span>
          <span className="font-mono text-sm text-fd-muted-foreground tabular-nums">
            ({pct}%)
          </span>
        </div>
        <p className="mt-2 text-sm text-fd-muted-foreground">
          {score === questions.length
            ? 'All scenarios passed. You avoided every production trap.'
            : 'Review the tempting wrong reasons on missed scenarios and retake to lock in the mental model.'}
        </p>
        <button
          type="button"
          onClick={handleRetake}
          className="mt-4 rounded-md border border-fd-foreground bg-fd-foreground px-4 py-2 font-mono text-xs font-medium text-fd-background transition hover:opacity-90"
        >
          Retake Quiz
        </button>
      </section>
    );
  }

  const wrongSelected = submitted
    ? options.filter((o) => selectedIds.includes(o.id) && !o.is_correct)
    : [];

  return (
    <section className="my-8 rounded-lg border border-fd-border bg-fd-card p-5 text-fd-foreground">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-3">
        <div className="flex items-center gap-2">
          <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[11px] uppercase text-fd-muted-foreground">
            Scenario Quiz
          </span>
          {isMultiSelect && (
            <span className="font-mono text-[11px] text-fd-muted-foreground">
              (Select all that apply)
            </span>
          )}
        </div>
        <span className="font-mono text-xs text-fd-muted-foreground tabular-nums">
          Question {currentIdx + 1} / {questions.length}
        </span>
      </div>

      {/* Scenario & Prompt */}
      <div className="mt-4 rounded-md border border-fd-border bg-fd-background p-4">
        <div className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
          Scenario
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">
          {question.scenario}
        </p>
        <p className="mt-3 text-sm font-semibold">{question.prompt}</p>
      </div>

      {/* Options: mobile 2x2 only if <=22 chars, desktop 2x2 if <=65 chars */}
      <div
        className={`mt-4 grid ${(() => {
          const maxLen = Math.max(0, ...options.map((o) => o.text.length));
          const mobileCols = maxLen <= 22 ? 'grid-cols-2 gap-2' : 'grid-cols-1 gap-2.5';
          const desktopCols =
            maxLen <= 65 ? 'sm:grid-cols-2 sm:gap-3' : 'sm:grid-cols-1 sm:gap-2.5';
          return `${mobileCols} ${desktopCols}`;
        })()}`}
      >
        {options.map((opt) => {
          const isSelected = selectedIds.includes(opt.id);
          let containerClass =
            'w-full rounded-md border border-fd-border bg-fd-background px-4 py-3 text-left text-sm transition hover:bg-fd-accent';

          if (submitted) {
            if (opt.is_correct) {
              containerClass =
                'w-full rounded-md border-2 border-emerald-500 bg-emerald-500/10 px-4 py-3 text-left text-sm';
            } else if (isSelected && !opt.is_correct) {
              containerClass =
                'w-full rounded-md border-2 border-red-500 bg-red-500/10 px-4 py-3 text-left text-sm';
            } else {
              containerClass =
                'w-full rounded-md border border-fd-border bg-fd-background px-4 py-3 text-left text-sm opacity-55';
            }
          } else if (isSelected) {
            containerClass =
              'w-full rounded-md border-2 border-fd-foreground bg-fd-accent px-4 py-3 text-left text-sm font-medium';
          }

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleOption(opt.id)}
              disabled={submitted}
              className={containerClass}
            >
              <div className="flex items-start justify-between gap-3">
                <span>{opt.text}</span>
                {submitted && opt.is_correct && (
                  <span
                    aria-label="Correct option"
                    className="mt-0.5 shrink-0 text-emerald-500"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                    </svg>
                  </span>
                )}
                {submitted && isSelected && !opt.is_correct && (
                  <span
                    aria-label="Incorrect option"
                    className="mt-0.5 shrink-0 text-rose-500"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4l8 8M12 4l-8 8" />
                    </svg>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {submitted && (
        <div className="mt-4 rounded-md border border-fd-border bg-fd-background p-4 text-sm">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold">
            {isAnswerCorrect ? (
              <span className="text-emerald-500">✓ CORRECT</span>
            ) : (
              <span className="text-red-500">✕ RETRY / PRODUCTION TRAP</span>
            )}
          </div>
          {wrongSelected.map((w) =>
            w.tempting_wrong_reason ? (
              <p key={w.id} className="mt-2 text-xs leading-relaxed text-fd-muted-foreground">
                <strong className="text-fd-foreground">Why that fails:</strong>{' '}
                {w.tempting_wrong_reason}
              </p>
            ) : null
          )}
          {isAnswerCorrect && (
            <p className="mt-1.5 text-xs text-fd-muted-foreground">
              Solid judgment — you prioritized validation and user outcomes over building blind.
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex justify-end gap-2">
        {!submitted ? (
          <button
            type="button"
            onClick={handleCheck}
            disabled={selectedIds.length === 0}
            className="rounded-md border border-fd-foreground bg-fd-foreground px-4 py-2 font-mono text-xs font-medium text-fd-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Check Answer
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="rounded-md border border-fd-foreground bg-fd-foreground px-4 py-2 font-mono text-xs font-medium text-fd-background transition hover:opacity-90"
          >
            {currentIdx + 1 >= questions.length ? 'Finish Quiz' : 'Next Question'}
          </button>
        )}
      </div>
    </section>
  );
}
