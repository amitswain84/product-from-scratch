'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart2,
  Bookmark,
  BookOpen,
  Clock,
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

function TrackVisualGraphic({ slug }: { slug: string }) {
  switch (slug) {
    case 'foundations':
      return (
        <svg
          viewBox="0 0 240 84"
          className="h-20 w-56 text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M66 42H96M144 42H174"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.25"
            strokeDasharray="2 2"
          />
          <rect
            x="14"
            y="24"
            width="52"
            height="36"
            rx="6"
            className="fill-background/80 stroke-foreground/20"
            strokeWidth="1"
          />
          <rect x="22" y="34" width="24" height="3" rx="1.5" fill="currentColor" fillOpacity="0.3" />
          <rect x="22" y="42" width="34" height="3" rx="1.5" fill="currentColor" fillOpacity="0.16" />

          <rect
            x="96"
            y="20"
            width="48"
            height="44"
            rx="7"
            className="fill-background stroke-foreground/45"
            strokeWidth="1.2"
          />
          <circle cx="107" cy="31" r="3" fill="currentColor" fillOpacity="0.75" />
          <rect x="115" y="29.5" width="20" height="3" rx="1.5" fill="currentColor" fillOpacity="0.55" />
          <rect x="104" y="40" width="32" height="3" rx="1.5" fill="currentColor" fillOpacity="0.22" />
          <rect x="104" y="48" width="22" height="3" rx="1.5" fill="currentColor" fillOpacity="0.22" />

          <rect
            x="174"
            y="24"
            width="52"
            height="36"
            rx="6"
            className="fill-background/80 stroke-foreground/20"
            strokeWidth="1"
          />
          <rect x="182" y="34" width="28" height="3" rx="1.5" fill="currentColor" fillOpacity="0.35" />
          <rect x="182" y="42" width="20" height="3" rx="1.5" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );

    case 'strategy':
      return (
        <svg
          viewBox="0 0 240 84"
          className="h-20 w-56 text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="48"
            y="10"
            width="144"
            height="64"
            rx="8"
            className="fill-background/70 stroke-foreground/20"
            strokeWidth="1"
          />
          <line x1="120" y1="10" x2="120" y2="74" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="48" y1="42" x2="192" y2="42" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />

          <rect
            x="126"
            y="16"
            width="60"
            height="20"
            rx="4"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          <rect x="133" y="24" width="32" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.7" />
          <rect x="56" y="22" width="42" height="3" rx="1.5" fill="currentColor" fillOpacity="0.22" />
          <rect x="56" y="30" width="28" height="3" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          <rect x="56" y="54" width="36" height="3" rx="1.5" fill="currentColor" fillOpacity="0.18" />
          <rect x="132" y="54" width="44" height="3" rx="1.5" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );

    case 'data-analytics':
      return (
        <svg
          viewBox="0 0 240 84"
          className="h-20 w-56 text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="44"
            y="12"
            width="152"
            height="60"
            rx="7"
            className="fill-background/70 stroke-foreground/20"
            strokeWidth="1"
          />
          <line x1="58" y1="60" x2="182" y2="60" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
          <rect x="66" y="46" width="16" height="14" rx="2" fill="currentColor" fillOpacity="0.16" />
          <rect x="90" y="38" width="16" height="22" rx="2" fill="currentColor" fillOpacity="0.24" />
          <rect x="114" y="30" width="16" height="30" rx="2" fill="currentColor" fillOpacity="0.34" />
          <rect x="138" y="22" width="16" height="38" rx="2" fill="currentColor" fillOpacity="0.55" />
          <path
            d="M72 42L98 34L122 26L146 18L170 21"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="146" cy="18" r="2.5" fill="currentColor" />
        </svg>
      );

    case 'execution-design':
    default:
      return (
        <svg
          viewBox="0 0 240 84"
          className="h-20 w-56 text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          {[40, 96, 152].map((x, colIdx) => (
            <g key={x}>
              <rect
                x={x}
                y="14"
                width="48"
                height="56"
                rx="6"
                className="fill-background/70 stroke-foreground/20"
                strokeWidth="1"
              />
              <rect x={x + 7} y="22" width="20" height="3" rx="1.5" fill="currentColor" fillOpacity="0.35" />
              <rect
                x={x + 7}
                y="31"
                width="34"
                height="12"
                rx="3"
                fill="currentColor"
                fillOpacity={colIdx === 1 ? 0.16 : 0.08}
                stroke="currentColor"
                strokeOpacity={colIdx === 1 ? 0.45 : 0.18}
                strokeWidth="1"
              />
              <rect
                x={x + 7}
                y="48"
                width="34"
                height="12"
                rx="3"
                fill="currentColor"
                fillOpacity="0.06"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
            </g>
          ))}
        </svg>
      );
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
      <Card className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border/80 bg-card p-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 hover:border-foreground/20 dark:border-white/[0.08] dark:bg-zinc-950/90 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-white/[0.18]">
        {/* Top-edge hover sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        {/* Bespoke Visual Stage */}
        <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-t-xl border-b border-border/60 bg-muted/30 dark:bg-zinc-900/60">
          {/* Faint radial dot-grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.12] dark:opacity-[0.16]"
            style={{
              backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          />

          <TrackVisualGraphic slug={track.slug} />

          {/* Status Pill Overlay (top-left) */}
          <div className="absolute top-3 left-3 z-10">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background/80 px-2 py-0.5 text-[11px] font-medium text-foreground backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Available
              </span>
            ) : (
              <span className="inline-flex items-center rounded-md border border-border/70 bg-background/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground backdrop-blur-xs">
                Coming soon
              </span>
            )}
          </div>

          {/* Bookmark Button Overlay (top-right) */}
          <button
            type="button"
            onClick={toggleBookmark}
            disabled={!hydrated}
            aria-label={isSaved ? `Remove ${track.title} bookmark` : `Bookmark ${track.title}`}
            aria-pressed={hydrated ? isSaved : false}
            className="absolute top-2.5 right-2.5 z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border/70 bg-background/70 text-muted-foreground backdrop-blur-xs transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={hydrated && isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Card Content */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {/* Title & Subtitle (locked heights for identical baseline) */}
          <div>
            <h3 className="min-h-[2.75rem] line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-foreground">
              {track.title}
            </h3>
            <p className="mt-1 min-h-[2.5rem] line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          </div>

          {/* Metadata Micro-Row */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted-foreground tabular-nums">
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

          {/* Progress (Available) vs Chapter Summary (Upcoming) */}
          {isLive ? (
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <span className="text-muted-foreground">
                  {track.generatedCount} of {track.totalCount} lessons live
                </span>
                <span className="font-medium text-foreground/80">Live</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-muted">
                <div
                  className="h-full rounded-full bg-foreground transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="mt-4 border-t border-dashed border-border/70 pt-2.5 text-[11px] text-muted-foreground tabular-nums">
              {track.chapterCount} chapters · {track.caseStudyCount} case studies ·{' '}
              {track.capstoneCount} capstone
            </div>
          )}

          {/* Footer Row */}
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-3.5 text-xs">
            <span className="truncate text-muted-foreground">
              {isLive ? 'Start: What a PM Owns' : 'Releasing weekly'}
            </span>
            <span
              className={[
                'inline-flex shrink-0 items-center gap-1 font-medium',
                isLive ? 'text-foreground' : 'text-muted-foreground',
              ].join(' ')}
            >
              {isLive ? 'Open Track' : 'Preview syllabus'}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
