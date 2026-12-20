'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart2,
  BarChart3,
  Bookmark,
  BookOpen,
  Clock,
  Compass,
  GitBranch,
  LayoutGrid,
} from 'lucide-react';
import type { DashboardTrackSummary } from '@/lib/dashboard-data';
import { Card } from '@/components/ui/card';

const BOOKMARK_STORAGE_KEY = 'pfs_bookmarked_tracks_v1';

const TRACK_SUBTITLES: Record<string, string> = {
  foundations: 'Problem framing, user discovery, and outcome ownership',
  strategy: 'Vision, roadmaps, positioning, and prioritization bets',
  'data-analytics': 'Metric trees, funnels, retention, and experimentation',
  'execution-design': 'Crisp specs, delivery cadence, UX sense, and technical fluency',
};

function TrackEmblem({ slug }: { slug: string }) {
  const cls = 'h-4 w-4 text-foreground/80';
  switch (slug) {
    case 'foundations':
      return <Compass className={cls} strokeWidth={1.6} />;
    case 'strategy':
      return <GitBranch className={cls} strokeWidth={1.6} />;
    case 'data-analytics':
      return <BarChart3 className={cls} strokeWidth={1.6} />;
    case 'execution-design':
    default:
      return <LayoutGrid className={cls} strokeWidth={1.6} />;
  }
}

export function TrackCard({ track }: { track: DashboardTrackSummary }) {
  const [isSaved, setIsSaved] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setIsSaved(parsed.includes(track.id));
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, [track.id]);

  const toggleBookmark = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    setIsSaved((prev) => {
      const next = !prev;
      try {
        const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
        const list: string[] = raw ? JSON.parse(raw) : [];
        const updated = next
          ? Array.from(new Set([...(Array.isArray(list) ? list : []), track.id]))
          : (Array.isArray(list) ? list : []).filter((id) => id !== track.id);
        window.localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const isLive = track.generatedCount > 0;
  const percent =
    track.totalCount > 0 ? Math.round((track.generatedCount / track.totalCount) * 100) : 0;
  const subtitle = TRACK_SUBTITLES[track.slug] || 'Structured product management track';

  return (
    <Link
      href={track.href}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Card className="flex h-full flex-col rounded-xl border border-border/80 bg-card p-4 shadow-none transition-all duration-150 hover:border-foreground/20 hover:bg-card/80 sm:p-5">
        {/* 1. Header Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/40 transition-colors group-hover:border-foreground/25 group-hover:bg-muted/70">
              <TrackEmblem slug={track.slug} />
            </span>

            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Available
              </span>
            ) : (
              <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/30 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                Coming soon
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleBookmark}
            disabled={!hydrated}
            aria-label={isSaved ? `Remove ${track.title} bookmark` : `Bookmark ${track.title}`}
            aria-pressed={hydrated ? isSaved : false}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <Bookmark
              className="h-4 w-4"
              strokeWidth={1.75}
              fill={hydrated && isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* 2. Title & Subtitle */}
        <div className="mt-4">
          <h3 className="min-h-[2.6rem] text-[15px] font-semibold leading-snug tracking-tight text-foreground">
            {track.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>

        {/* 3. Metadata Micro-Row */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1">
            <BarChart2 className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
            {track.shortLevel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
            {track.estimatedHoursLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
            {track.totalCount} lessons
          </span>
        </div>

        {/* 4. Progress Micro-Bar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-muted-foreground">
              {track.generatedCount} / {track.totalCount} ready
            </span>
            <span className="font-medium text-foreground/80">{percent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-muted">
            <div
              className="h-full rounded-full bg-foreground transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* 5. Footer Row */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-3.5 text-xs">
          <span className="truncate text-muted-foreground">
            {isLive ? 'Start: What a PM Owns' : 'In editing — releasing soon'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground">
            Open Track
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </span>
        </div>
      </Card>
    </Link>
  );
}
