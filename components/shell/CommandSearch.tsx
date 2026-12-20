'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CornerDownLeft, Search } from 'lucide-react';
import type { SearchItem } from '@/lib/curriculum-index';
import { Badge } from '@/components/ui/badge';
import { Command, CommandDialog } from '@/components/ui/command';

interface CommandSearchProps {
  items: SearchItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CLEAN_TRACK_NAMES: Record<string, string> = {
  's1-foundations': 'Foundations',
  's2-strategy': 'Strategy',
  's3-data-analytics': 'Data & Analytics',
  's4-execution-design': 'Execution & Design',
};

const QUICK_JUMP_ITEMS = [
  { label: 'Overview', subtitle: 'Your learning dashboard', href: '/dashboard' },
  { label: 'Foundations & Discovery', subtitle: 'Skill track', href: '/tracks/foundations' },
  {
    label: 'What a Product Manager Actually Owns',
    subtitle: 'Featured lesson',
    href: '/learn/foundations/what-a-pm-actually-owns',
  },
  { label: 'Field Guides', subtitle: 'Cheatsheets & templates', href: '/library' },
] as const;

export function CommandSearch({ items, open, onOpenChange }: CommandSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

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
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const trimmedQuery = query.trim();

  const filtered = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    if (!q) return [];
    return items.filter((item) => {
      const cleanTrack = CLEAN_TRACK_NAMES[item.skillId] || item.skillTitle;
      return (
        item.title.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q) ||
        cleanTrack.toLowerCase().includes(q)
      );
    });
  }, [items, trimmedQuery]);

  const availableNow = useMemo(
    () => filtered.filter((item) => item.isGenerated),
    [filtered]
  );
  const upcoming = useMemo(
    () => filtered.filter((item) => !item.isGenerated).slice(0, 10),
    [filtered]
  );

  const selectableHrefs = useMemo(() => {
    if (!trimmedQuery) {
      return QUICK_JUMP_ITEMS.map((q) => q.href);
    }
    return [...availableNow, ...upcoming].map((i) => i.href);
  }, [availableNow, trimmedQuery, upcoming]);

  useEffect(() => {
    setActiveIndex(0);
  }, [trimmedQuery]);

  const handleSelectHref = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (selectableHrefs.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % selectableHrefs.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + selectableHrefs.length) % selectableHrefs.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = selectableHrefs[activeIndex] || selectableHrefs[0];
      if (target) handleSelectHref(target);
    }
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      className="max-w-lg rounded-xl border border-border/80 p-0 shadow-2xl"
    >
      <Command className="rounded-xl bg-popover p-0">
        <div className="flex items-center border-b border-border px-3.5">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search lessons, frameworks, cases..."
            className="h-11 w-full bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            Esc
          </kbd>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {!trimmedQuery ? (
            <div>
              <p className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Quick Jump
              </p>
              <div className="space-y-0.5">
                {QUICK_JUMP_ITEMS.map((entry, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={entry.href}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelectHref(entry.href)}
                      className={[
                        'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                        isActive ? 'bg-accent text-foreground' : 'hover:bg-accent/60',
                      ].join(' ')}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {entry.label}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {entry.subtitle}
                        </p>
                      </div>
                      <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : availableNow.length === 0 && upcoming.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-foreground">
                No matches for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try broader keywords like framing, metrics, strategy, or onboarding.
              </p>
            </div>
          ) : (
            <>
              {availableNow.length > 0 && (
                <div className="mb-2">
                  <p className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Available Now
                  </p>
                  <div className="space-y-0.5">
                    {availableNow.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      const cleanTrack = CLEAN_TRACK_NAMES[item.skillId] || item.skillTitle;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelectHref(item.href)}
                          className={[
                            'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                            isActive ? 'bg-accent text-foreground' : 'hover:bg-accent/60',
                          ].join(' ')}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {cleanTrack} · {item.level}
                            </p>
                          </div>
                          <Badge variant="secondary" className="shrink-0 rounded-md">
                            Available
                          </Badge>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {upcoming.length > 0 && (
                <div>
                  <p className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Coming Soon
                  </p>
                  <div className="space-y-0.5">
                    {upcoming.map((item, idx) => {
                      const globalIdx = availableNow.length + idx;
                      const isActive = globalIdx === activeIndex;
                      const cleanTrack = CLEAN_TRACK_NAMES[item.skillId] || item.skillTitle;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          onClick={() => handleSelectHref(item.href)}
                          className={[
                            'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                            isActive
                              ? 'bg-accent text-foreground'
                              : 'opacity-80 hover:bg-accent/60 hover:opacity-100',
                          ].join(' ')}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm text-foreground">{item.title}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {cleanTrack}
                            </p>
                          </div>
                          <Badge variant="outline" className="shrink-0 rounded-md">
                            Coming soon
                          </Badge>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border px-3.5 py-2 text-[11px] text-muted-foreground">
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
        </div>
      </Command>
    </CommandDialog>
  );
}
