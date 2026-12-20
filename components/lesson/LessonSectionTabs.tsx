'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';

interface SectionInfo {
  id: string;
  tabLabel: string;
  elements: HTMLElement[];
}

function extractCleanHeadingText(h2: HTMLElement): string {
  const clone = h2.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('button, svg, [aria-hidden="true"], .sr-only').forEach((el) => el.remove());
  return (clone.textContent || '').replace(/Copy Anchor Link/gi, '').trim();
}

function deriveShortTabLabel(rawTitle: string, usedLabels: Set<string>): string | null {
  const cleaned = rawTitle
    .replace(/Copy Anchor Link/gi, '')
    .replace(/^(?:Step\s*\d+\s*[:.-]?\s*|\d+\.\s*)/i, '')
    .replace(/^(?:The|A|An)\s+/i, '')
    .trim();

  if (!cleaned) return null;

  let label = '';
  if (cleaned.includes(':')) {
    label = cleaned.split(':')[0].trim();
    label = label.replace(/^(?:The|A|An)\s+/i, '').trim();
  } else {
    const words = cleaned.split(/\s+/).filter(Boolean);
    const picked: string[] = [];
    for (const w of words) {
      if (picked.length >= 3) break;
      const candidate = [...picked, w].join(' ');
      if (candidate.length > 22 && picked.length >= 1) break;
      picked.push(w);
    }
    label = picked
      .join(' ')
      .replace(/[.,;!?:-]+$/, '')
      .replace(/\s+(?:and|or|for|of|to|in|on|with)$/i, '')
      .trim();
  }

  if (!label) return null;

  let candidate = label;
  let suffix = 2;
  while (usedLabels.has(candidate)) {
    candidate = `${label} ${suffix}`;
    suffix += 1;
  }
  usedLabels.add(candidate);
  return candidate;
}

function SectionSlot({ elements }: { elements: HTMLElement[] }) {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    for (const el of elements) {
      el.removeAttribute('hidden');
      el.removeAttribute('aria-hidden');
      slot.appendChild(el);
    }
  }, [elements]);

  return <div ref={slotRef} className="lesson-cards" />;
}

export function LessonSectionTabs({
  children,
  sectionTitles = [],
}: {
  children: ReactNode;
  sectionTitles?: string[];
}) {
  const stagingRef = useRef<HTMLDivElement>(null);
  const tabsRootRef = useRef<HTMLDivElement>(null);
  const [sections, setSections] = useState<SectionInfo[]>([]);

  useEffect(() => {
    const root = stagingRef.current;
    if (!root) return;

    const childrenEls = Array.from(root.children) as HTMLElement[];
    const grouped: SectionInfo[] = [];
    const usedLabels = new Set<string>();
    let current: SectionInfo | null = null;

    for (const el of childrenEls) {
      if (el.tagName === 'H2') {
        const rawTitle = sectionTitles[grouped.length] || extractCleanHeadingText(el);
        const tabLabel = deriveShortTabLabel(rawTitle, usedLabels);
        if (!tabLabel) {
          // If any heading has no extractable text, abort tabbing and show raw sections
          return;
        }
        current = {
          id: el.id || `sec-${grouped.length}`,
          tabLabel,
          elements: [el],
        };
        grouped.push(current);
      } else if (current) {
        current.elements.push(el);
      }
    }

    if (grouped.length >= 2) {
      setSections(grouped);
    }

    function syncFromHash() {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash || grouped.length < 2) return;
      const idx = grouped.findIndex(
        (s) =>
          s.id === hash ||
          s.elements.some((el) => el.id === hash || el.querySelector(`#${CSS.escape(hash)}`))
      );
      if (idx !== -1) {
        const triggers = tabsRootRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
        triggers?.[idx]?.click();
      }
    }

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [sectionTitles]);

  return (
    <div ref={tabsRootRef}>
      {sections.length >= 2 && (
        <Tabs items={sections.map((s) => s.tabLabel)} defaultIndex={0}>
          {sections.map((sec) => (
            <Tab key={sec.id} value={sec.tabLabel}>
              <SectionSlot elements={sec.elements} />
            </Tab>
          ))}
        </Tabs>
      )}
      <div
        ref={stagingRef}
        className={sections.length >= 2 ? 'hidden' : 'lesson-cards'}
        aria-hidden={sections.length >= 2 ? 'true' : undefined}
      >
        {children}
      </div>
    </div>
  );
}
