'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import type { SearchItem } from '@/lib/curriculum-index';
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
        item.level.toLowerCase().includes(q) ||
        item.skillTitle.toLowerCase().includes(q)
    );
  }, [items, query]);

  const availableNow = useMemo(
    () => filtered.filter((item) => item.isGenerated),
    [filtered]
  );
  const upcoming = useMemo(
    () => filtered.filter((item) => !item.isGenerated).slice(0, 12),
    [filtered]
  );

  const handleSelect = (item: SearchItem) => {
    onOpenChange(false);
    router.push(item.href);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <div className="flex items-center border-b border-fd-border px-3.5">
        <Search className="h-4 w-4 shrink-0 text-fd-muted-foreground" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search lessons, frameworks, cases..."
          className="h-11 w-full bg-transparent px-3 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:outline-none"
        />
        <kbd className="rounded border border-fd-border px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
          ESC
        </kbd>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-2">
        {availableNow.length === 0 && upcoming.length === 0 && (
          <p className="py-8 text-center text-xs text-fd-muted-foreground">
            No matching items found.
          </p>
        )}

        {availableNow.length > 0 && (
          <div className="mb-2">
            <p className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
              Available Now
            </p>
            <div className="space-y-0.5">
              {availableNow.map((item) => (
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
                      {item.id} · {item.skillTitle} · {item.level}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {item.type === 'case_study' && (
                      <Badge variant="secondary">CASE STUDY</Badge>
                    )}
                    {item.type === 'capstone' && (
                      <Badge variant="secondary">CAPSTONE</Badge>
                    )}
                    {item.type === 'lesson' && (
                      <Badge variant="outline">LESSON</Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {upcoming.length > 0 && (
          <div>
            <p className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
              Coming Soon
            </p>
            <div className="space-y-0.5">
              {upcoming.map((item) => (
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
                  <div className="flex shrink-0 items-center gap-1.5">
                    {item.type === 'case_study' && (
                      <Badge variant="outline">CASE STUDY</Badge>
                    )}
                    {item.type === 'capstone' && (
                      <Badge variant="outline">CAPSTONE</Badge>
                    )}
                    <Badge variant="outline">Coming soon</Badge>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </CommandDialog>
  );
}
