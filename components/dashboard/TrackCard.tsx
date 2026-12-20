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

const BOOKMARK_STORAGE_KEY = 'pfs_bookmarked_tracks_v1';

const TRACK_DISPLAY_TITLES: Record<string, string> = {
  foundations: 'Foundations & Discovery',
  strategy: 'Strategy & Prioritization',
  'data-analytics': 'Data & Experimentation',
  'execution-design': 'Execution & Design Sense',
};

const TRACK_SUBTITLES: Record<string, string> = {
  foundations: 'Problem framing, discovery, and outcome ownership',
  strategy: 'Vision, roadmaps, and high-leverage product bets',
  'data-analytics': 'Metric trees, funnels, retention, and A/B tests',
  'execution-design': 'Crisp specs, delivery cadence, and UX craft',
};

function TrackVisualGraphic({ slug }: { slug: string }) {
  switch (slug) {
    case 'foundations':
      return (
        <svg
          viewBox="0 0 240 80"
          className="h-[64px] w-full max-w-[160px] text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M66 40H94M146 40H174"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <rect
            x="12"
            y="20"
            width="54"
            height="40"
            rx="6"
            className="fill-background/85 stroke-foreground/25"
            strokeWidth="1"
          />
          <rect x="20" y="31" width="26" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.35" />
          <rect x="20" y="40" width="36" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.18" />

          <rect
            x="94"
            y="14"
            width="52"
            height="52"
            rx="7"
            className="fill-background stroke-foreground/50"
            strokeWidth="1.15"
          />
          <circle cx="106" cy="27" r="3" fill="currentColor" fillOpacity="0.8" />
          <rect x="114" y="25.2" width="22" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.6" />
          <rect x="103" y="37" width="34" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />
          <rect x="103" y="46" width="24" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />

          <rect
            x="174"
            y="20"
            width="54"
            height="40"
            rx="6"
            className="fill-background/85 stroke-foreground/25"
            strokeWidth="1"
          />
          <rect x="182" y="31" width="30" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.4" />
          <rect x="182" y="40" width="22" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );

    case 'strategy':
      return (
        <svg
          viewBox="0 0 240 80"
          className="h-[64px] w-full max-w-[160px] text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="40"
            y="8"
            width="160"
            height="64"
            rx="8"
            className="fill-background/80 stroke-foreground/25"
            strokeWidth="1"
          />
          <line x1="120" y1="8" x2="120" y2="72" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="40" y1="40" x2="200" y2="40" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />

          <rect
            x="127"
            y="14"
            width="66"
            height="20"
            rx="4"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <rect x="135" y="22.5" width="38" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.75" />
          <rect x="50" y="20" width="46" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />
          <rect x="50" y="28" width="30" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.15" />
          <rect x="50" y="53" width="40" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.2" />
          <rect x="134" y="53" width="48" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );

    case 'data-analytics':
      return (
        <svg
          viewBox="0 0 240 80"
          className="h-[64px] w-full max-w-[160px] text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="38"
            y="8"
            width="164"
            height="64"
            rx="7"
            className="fill-background/80 stroke-foreground/25"
            strokeWidth="1"
          />
          <line x1="52" y1="60" x2="188" y2="60" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          <rect x="60" y="45" width="18" height="15" rx="2.5" fill="currentColor" fillOpacity="0.18" />
          <rect x="86" y="37" width="18" height="23" rx="2.5" fill="currentColor" fillOpacity="0.28" />
          <rect x="112" y="28" width="18" height="32" rx="2.5" fill="currentColor" fillOpacity="0.4" />
          <rect x="138" y="19" width="18" height="41" rx="2.5" fill="currentColor" fillOpacity="0.65" />
          <path
            d="M68 41L95 33L121 24L147 16L176 20"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="147" cy="16" r="3" fill="currentColor" />
        </svg>
      );

    case 'execution-design':
    default:
      return (
        <svg
          viewBox="0 0 240 80"
          className="h-[64px] w-full max-w-[160px] text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
          fill="none"
          aria-hidden="true"
        >
          {[34, 94, 154].map((x, colIdx) => (
            <g key={x}>
              <rect
                x={x}
                y="10"
                width="52"
                height="60"
                rx="6"
                className="fill-background/80 stroke-foreground/25"
                strokeWidth="1"
              />
              <rect x={x + 8} y="19" width="22" height="3" rx="1.5" fill="currentColor" fillOpacity="0.38" />
              <rect
                x={x + 8}
                y="28"
                width="36"
                height="14"
                rx="3"
                fill="currentColor"
                fillOpacity={colIdx === 1 ? 0.16 : 0.08}
                stroke="currentColor"
                strokeOpacity={colIdx === 1 ? 0.5 : 0.2}
                strokeWidth="1"
              />
              <rect
                x={x + 8}
                y="47"
                width="36"
                height="14"
                rx="3"
                fill="currentColor"
                fillOpacity="0.06"
                stroke="currentColor"
                strokeOpacity="0.18"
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
  const displayTitle = TRACK_DISPLAY_TITLES[track.slug] || track.title;
  const subtitle = TRACK_SUBTITLES[track.slug] || 'Structured product management track';

  return (
    <Link
      href={track.href}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <article className="group relative flex h-full flex-col gap-0 overflow-hidden rounded-xl border border-border/80 bg-card p-0 shadow-none transition-colors hover:border-foreground/20 dark:border-white/[0.08] dark:bg-zinc-950/90 dark:hover:border-white/[0.18]">
        {/* Compact Visual Stage */}
        <div className="relative flex h-24 w-full shrink-0 items-center justify-center overflow-hidden border-b border-border/60 bg-muted/40 px-24 dark:bg-zinc-900/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.12] dark:opacity-[0.16]"
            style={{
              backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          />

          <TrackVisualGraphic slug={track.slug} />

          {/* Status Pill (top-left) */}
          <div className="absolute top-2.5 left-2.5 z-10">
            {isLive ? (
              <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-border/80 bg-background/85 px-2 text-[11px] font-medium text-foreground backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Available
              </span>
            ) : (
              <span className="inline-flex h-6 items-center rounded-md border border-border/70 bg-background/85 px-2 text-[11px] font-medium text-muted-foreground backdrop-blur-xs">
                Coming soon
              </span>
            )}
          </div>

          {/* Bookmark Button (top-right) */}
          <button
            type="button"
            onClick={toggleBookmark}
            disabled={!hydrated}
            aria-label={isSaved ? `Remove ${displayTitle} bookmark` : `Bookmark ${displayTitle}`}
            aria-pressed={hydrated ? isSaved : false}
            className="absolute top-2.5 right-2.5 z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border/70 bg-background/85 text-muted-foreground backdrop-blur-xs transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={hydrated && isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Body (exact 14px breathing room under divider) */}
        <div className="flex flex-1 flex-col px-4 pt-3.5 pb-3.5">
          <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-foreground">
            {displayTitle}
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground sm:line-clamp-1">
            {subtitle}
          </p>

          {/* Metadata Row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground tabular-nums">
            <span className="inline-flex items-center gap-1">
              <BarChart2 className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
              {track.shortLevel}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
              {track.estimatedHoursLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
              {track.totalCount} lessons
            </span>
          </div>

          {/* Progress / Chapter Slot (identical baseline across all 4 cards) */}
          <div className="mt-3.5 flex min-h-[28px] flex-col justify-end">
            {isLive ? (
              <div>
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-muted-foreground">
                    {track.generatedCount} of {track.totalCount} lessons ready
                  </span>
                  <span className="text-muted-foreground">{percent}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-muted">
                  <div
                    className="h-full rounded-full bg-foreground transition-all duration-300"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-end text-[12px] text-muted-foreground tabular-nums">
                {track.chapterCount} chapters · {track.caseStudyCount} case studies ·{' '}
                {track.capstoneCount} capstone
              </div>
            )}
          </div>

          {/* Footer Row */}
          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-[12px]">
            <span className="truncate text-muted-foreground">
              {isLive ? 'Start: What a PM Owns' : 'Releasing weekly'}
            </span>
            <span
              className={[
                'inline-flex shrink-0 items-center gap-1 font-medium',
                isLive ? 'text-foreground' : 'text-muted-foreground',
              ].join(' ')}
            >
              {isLive ? 'Open Track' : 'Preview'}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
