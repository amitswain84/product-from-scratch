'use client';

import { useEffect, useState } from 'react';

export function LessonCompleteCard({
  slug,
  lessonId,
}: {
  slug: string;
  lessonId?: string;
}) {
  const [completed, setCompleted] = useState(false);
  const [quizSummary, setQuizSummary] = useState<string | null>(null);

  const storageKey = `pfs-completed:${slug}`;

  useEffect(() => {
    try {
      setCompleted(window.localStorage.getItem(storageKey) === 'true');
      const scoreKey = lessonId ? `pfs-quiz-score:${lessonId}` : `pfs-quiz-score:${slug}`;
      const savedScore =
        window.localStorage.getItem(scoreKey) ??
        window.localStorage.getItem(`pfs-quiz-score:${slug}`);
      if (savedScore) {
        setQuizSummary(savedScore);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey, lessonId, slug]);

  function toggleComplete() {
    const next = !completed;
    setCompleted(next);
    try {
      if (next) {
        window.localStorage.setItem(storageKey, 'true');
      } else {
        window.localStorage.removeItem(storageKey);
      }
      window.dispatchEvent(new Event('pfs:lesson-progress-updated'));
    } catch {
      // ignore storage errors
    }
  }

  return (
    <section className="mt-8 rounded-lg border border-fd-border bg-fd-card p-5 text-fd-foreground">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
            {completed ? 'Lesson Completed' : 'Finish Lesson'}
          </div>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            {completed
              ? 'Marked complete on this device. Revisit the artifact or quiz anytime.'
              : 'Ready to move on? Mark this lesson complete to track your progress.'}
          </p>
          {quizSummary && (
            <p className="mt-1 font-mono text-xs text-fd-foreground tabular-nums">
              Last quiz score: {quizSummary}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={toggleComplete}
          className={
            completed
              ? 'min-h-10 shrink-0 rounded-md border border-fd-border bg-fd-background px-4 py-2 font-mono text-xs font-medium text-fd-foreground transition hover:bg-fd-accent'
              : 'min-h-10 shrink-0 rounded-md border border-fd-foreground bg-fd-foreground px-4 py-2 font-mono text-xs font-medium text-fd-background transition hover:opacity-90'
          }
        >
          {completed ? '✓ Completed (Undo)' : 'Mark Lesson Complete'}
        </button>
      </div>
    </section>
  );
}
