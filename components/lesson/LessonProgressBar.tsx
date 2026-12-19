'use client';

import { useEffect, useState } from 'react';

export function LessonProgressBar({ slug }: { slug: string }) {
  const [scrollPct, setScrollPct] = useState(0);
  const [completed, setCompleted] = useState(false);

  const storageKey = `pfs-completed:${slug}`;

  useEffect(() => {
    function syncCompletion() {
      try {
        setCompleted(window.localStorage.getItem(storageKey) === 'true');
      } catch {
        setCompleted(false);
      }
    }

    function handleScroll() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setScrollPct(100);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
      setScrollPct(pct);
    }

    syncCompletion();
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('storage', syncCompletion);
    window.addEventListener('pfs:lesson-progress-updated', syncCompletion);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', syncCompletion);
      window.removeEventListener('pfs:lesson-progress-updated', syncCompletion);
    };
  }, [storageKey]);

  const effectivePct = completed ? 100 : scrollPct;

  return (
    <div className="mb-3 space-y-1.5">
      <div className="flex items-center justify-between font-mono text-[11px] text-fd-muted-foreground">
        <span className="tabular-nums">Reading progress · {effectivePct}%</span>
        {completed && (
          <span className="rounded border border-fd-foreground bg-fd-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase text-fd-background">
            Completed
          </span>
        )}
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-fd-border">
        <div
          className="h-full bg-fd-foreground transition-all duration-150"
          style={{ width: `${effectivePct}%` }}
        />
      </div>
    </div>
  );
}
