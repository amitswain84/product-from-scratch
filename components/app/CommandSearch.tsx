'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SearchItem } from '@/lib/search-index';
import { Badge } from '@/components/ui/badge';
import { CommandDialog } from '@/components/ui/command';

interface CommandSearchProps {
  items: SearchItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandSearch({ items, open, onOpenChange }: CommandSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.skillTitle.toLowerCase().includes(q)
    );
  }, [items, query]);

  const readyItems = useMemo(
    () => filtered.filter((item) => item.status === 'ready'),
    [filtered]
  );
  const queuedItems = useMemo(
    () => filtered.filter((item) => item.status === 'queued').slice(0, 12),
    [filtered]
  );

  const handleSelect = (item: SearchItem) => {
    onOpenChange(false);
    router.push(item.href);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <div className="flex items-center border-b border-fd-border px-3.5">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 text-fd-muted-foreground"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search lessons by title, ID (s1-01-01), or type..."
          className="h-11 w-full bg-transparent px-3 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:outline-none"
        />
        <kbd className="rounded border border-fd-border px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
          ESC
        </kbd>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-2">
        {readyItems.length === 0 && queuedItems.length === 0 && (
          <p className="py-8 text-center text-xs text-fd-muted-foreground">
            No matching lessons found.
          </p>
        )}

        {readyItems.length > 0 && (
          <div className="mb-2">
            <p className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
              Generated Lessons
            </p>
            <div className="space-y-0.5">
              {readyItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-fd-accent"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fd-foreground">
                      {item.title}
                    </p>
                    <p className="truncate font-mono text-[11px] text-fd-muted-foreground">
                      {item.id} · {item.skillTitle}
                    </p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {item.type.replace('_', ' ')}
                  </Badge>
                </button>
              ))}
            </div>
          </div>
        )}

        {queuedItems.length > 0 && (
          <div>
            <p className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
              Upcoming Curriculum
            </p>
            <div className="space-y-0.5">
              {queuedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left opacity-75 transition-colors hover:bg-fd-accent hover:opacity-100"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-fd-foreground">{item.title}</p>
                    <p className="truncate font-mono text-[11px] text-fd-muted-foreground">
                      {item.id} · {item.skillTitle}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    Queued
                  </Badge>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </CommandDialog>
  );
}
