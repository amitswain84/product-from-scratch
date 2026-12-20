'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface SectionInfo {
  id: string;
  title: string;
  elements: HTMLElement[];
}

export function LessonSectionTabs({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sections, setSections] = useState<SectionInfo[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const childrenEls = Array.from(root.children) as HTMLElement[];
    const grouped: SectionInfo[] = [];
    let current: SectionInfo | null = null;

    for (const el of childrenEls) {
      if (el.tagName === 'H2') {
        current = {
          id: el.id || `sec-${grouped.length}`,
          title: (el.textContent || `Section ${grouped.length + 1}`).replace(/^#\s*/, '').trim(),
          elements: [el],
        };
        grouped.push(current);
      } else if (current) {
        current.elements.push(el);
      }
    }

    setSections(grouped);

    function syncFromHash() {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return;
      const idx = grouped.findIndex(
        (s) => s.id === hash || s.elements.some((el) => el.id === hash || el.querySelector(`#${CSS.escape(hash)}`))
      );
      if (idx !== -1) {
        setActiveIdx(idx);
      }
    }

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    if (sections.length < 2) return;
    sections.forEach((sec, idx) => {
      const isVisible = idx === activeIdx;
      for (const el of sec.elements) {
        if (isVisible) {
          el.removeAttribute('hidden');
          el.removeAttribute('aria-hidden');
        } else {
          el.setAttribute('hidden', 'true');
          el.setAttribute('aria-hidden', 'true');
        }
      }
    });
  }, [sections, activeIdx]);

  return (
    <div>
      {sections.length >= 2 && (
        <div
          role="tablist"
          aria-label="Lesson sections"
          className="mb-5 flex flex-nowrap gap-1.5 overflow-x-auto border-b border-fd-border pb-3"
        >
          {sections.map((sec, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIdx(idx)}
                className={
                  active
                    ? 'shrink-0 rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1.5 font-mono text-[11px] font-medium text-fd-background'
                    : 'shrink-0 rounded-md border border-fd-border bg-fd-background px-3 py-1.5 font-mono text-[11px] font-medium text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-foreground'
                }
              >
                {idx + 1}. {sec.title}
              </button>
            );
          })}
        </div>
      )}

      <div ref={containerRef} className="lesson-cards">
        {children}
      </div>

      {sections.length >= 2 && (
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-fd-border pt-4">
          <button
            type="button"
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            disabled={activeIdx === 0}
            className="rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous Section
          </button>
          <span className="font-mono text-[11px] text-fd-muted-foreground tabular-nums">
            {activeIdx + 1} / {sections.length}
          </span>
          <button
            type="button"
            onClick={() => setActiveIdx((i) => Math.min(sections.length - 1, i + 1))}
            disabled={activeIdx >= sections.length - 1}
            className="rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1.5 font-mono text-xs font-medium text-fd-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next Section →
          </button>
        </div>
      )}
    </div>
  );
}
