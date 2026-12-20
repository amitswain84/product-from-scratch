'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { GeneratedCheatsheetItem } from '@/lib/app-catalog';
import { useProgress } from '@/lib/progress-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheatsheetCard } from '@/components/lesson/CheatsheetCard';
import { ArtifactCard } from '@/components/lesson/ArtifactCard';

type FilterTab = 'all' | 'saved' | 'cheatsheets' | 'artifacts';

export function CheatsheetsView({ items }: { items: GeneratedCheatsheetItem[] }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [activeItem, setActiveItem] = useState<GeneratedCheatsheetItem | null>(null);
  const { progress, hydrated, toggleBookmark } = useProgress();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'saved' && (!hydrated || !progress.bookmarks.includes(item.lessonId))) {
        return false;
      }
      if (filter === 'cheatsheets' && !item.hasCheatsheet) return false;
      if (filter === 'artifacts' && !item.hasArtifact) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.lessonId.toLowerCase().includes(q) ||
        item.skillTitle.toLowerCase().includes(q)
      );
    });
  }, [filter, hydrated, items, progress.bookmarks, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Cheatsheets &amp; Artifacts
        </h1>
        <p className="mt-1 text-sm text-fd-muted-foreground">
          Field cards, red-flag checklists, and reusable templates from completed lessons.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by title, ID, or skill..."
          className="h-9 w-full rounded-lg border border-fd-border bg-fd-background px-3 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:outline-none focus:ring-2 focus:ring-fd-ring sm:max-w-xs"
        />

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'All'],
              ['saved', 'Saved'],
              ['cheatsheets', 'Cheatsheets'],
              ['artifacts', 'Artifacts'],
            ] as Array<[FilterTab, string]>
          ).map(([key, label]) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={[
                  'cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-fd-border bg-fd-background text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground',
                ].join(' ')}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid or Empty State */}
      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-base">
              {filter === 'saved' ? 'No saved cheatsheets yet' : 'No matching references'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-fd-muted-foreground">
            {filter === 'saved'
              ? 'Bookmark any cheatsheet from the Wrap-Up step or click the bookmark button on a card below to save it here.'
              : 'Try clearing your search query or switching filters.'}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const isSaved = hydrated && progress.bookmarks.includes(item.lessonId);
            return (
              <Card key={item.lessonId} className="flex flex-col justify-between">
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-fd-muted-foreground">
                      {item.lessonId} · {item.skillTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(item.lessonId)}
                      disabled={!hydrated}
                      aria-label={isSaved ? 'Remove bookmark' : 'Save bookmark'}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-fd-border text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill={isSaved ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                      </svg>
                    </button>
                  </div>

                  <CardTitle className="text-base">{item.title}</CardTitle>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.hasCheatsheet && <Badge variant="secondary">Cheatsheet</Badge>}
                    {item.hasArtifact && <Badge variant="outline">Artifact</Badge>}
                  </div>
                </CardHeader>

                <CardContent className="flex items-center justify-between gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveItem(item)}
                  >
                    Open
                  </Button>
                  <Link
                    href={item.lessonHref}
                    className="font-mono text-xs text-fd-muted-foreground hover:text-fd-foreground"
                  >
                    Open Lesson →
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Drawer for Full Reference */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-fd-border bg-fd-background p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-fd-border pb-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-fd-muted-foreground">
                  {activeItem.lessonId} · {activeItem.skillTitle}
                </p>
                <h2 className="truncate text-lg font-semibold">{activeItem.title}</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setActiveItem(null)}>
                Close
              </Button>
            </div>

            <div className="space-y-6">
              {activeItem.cheatsheetMarkdown && (
                <CheatsheetCard
                  markdown={activeItem.cheatsheetMarkdown}
                  slug={activeItem.slug}
                />
              )}
              {activeItem.artifactMarkdown && (
                <ArtifactCard
                  markdown={activeItem.artifactMarkdown}
                  slug={activeItem.slug}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
