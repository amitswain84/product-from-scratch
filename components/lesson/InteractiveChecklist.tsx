'use client';

import { useEffect, useState } from 'react';

export type ChecklistItem = string | { id: string; label: string };

export function InteractiveChecklist({
  storageKey,
  items,
  title = 'Action Checklist',
}: {
  storageKey: string;
  items: ChecklistItem[];
  title?: string;
}) {
  const normalized = items.map((item, idx) =>
    typeof item === 'string'
      ? { id: `item-${idx}`, label: item }
      : item
  );

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  const fullKey = `pfs:checklist:${storageKey}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(fullKey);
      if (saved) {
        setCheckedMap(JSON.parse(saved) as Record<string, boolean>);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, [fullKey]);

  function toggleItem(id: string) {
    setCheckedMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(fullKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function handleReset() {
    setCheckedMap({});
    try {
      window.localStorage.removeItem(fullKey);
    } catch {
      // ignore storage errors
    }
  }

  const doneCount = hydrated
    ? normalized.filter((item) => Boolean(checkedMap[item.id])).length
    : 0;

  return (
    <div className="my-5 rounded-lg border border-fd-border bg-fd-card p-4 text-fd-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider">
            {title}
          </span>
          <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[11px] text-fd-muted-foreground tabular-nums">
            {doneCount} / {normalized.length} done
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={doneCount === 0}
          className="rounded border border-fd-border px-2.5 py-1 font-mono text-[11px] text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          Reset
        </button>
      </div>

      <ul className="mt-3 space-y-2">
        {normalized.map((item) => {
          const isChecked = hydrated && Boolean(checkedMap[item.id]);
          return (
            <li key={item.id}>
              <label className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 text-sm transition hover:bg-fd-accent/50">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleItem(item.id)}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-fd-foreground"
                />
                <span
                  className={
                    isChecked
                      ? 'text-fd-muted-foreground line-through'
                      : 'text-fd-foreground'
                  }
                >
                  {item.label}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
