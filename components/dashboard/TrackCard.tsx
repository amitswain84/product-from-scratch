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
  const svgClass =
    'w-[64%] max-w-[230px] h-auto text-foreground transition-transform duration-300 group-hover:scale-[1.03]';

  switch (slug) {
    case 'foundations':
      return (
        <svg viewBox="0 0 240 100" className={svgClass} fill="none" aria-hidden="true">
          <path
            d="M68 50H94M146 50H172"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.25"
            strokeDasharray="2.5 2.5"
          />
          <rect
            x="10"
            y="26"
            width="58"
            height="48"
            rx="7"
            className="fill-background/85 stroke-foreground/25"
            strokeWidth="1"
          />
          <rect x="19" y="40" width="28" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.35" />
          <rect x="19" y="50" width="40" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.18" />

          <rect
            x="94"
            y="18"
            width="52"
            height="64"
            rx="8"
            className="fill-background stroke-foreground/50"
            strokeWidth="1.2"
          />
          <circle cx="107" cy="33" r="3.5" fill="currentColor" fillOpacity="0.8" />
          <rect x="115" y="31.2" width="22" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.6" />
          <rect x="103" y="46" width="34" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />
          <rect x="103" y="56" width="24" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />
          <rect x="103" y="66" width="29" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.15" />

          <rect
            x="172"
            y="26"
            width="58"
            height="48"
            rx="7"
            className="fill-background/85 stroke-foreground/25"
            strokeWidth="1"
          />
          <rect x="181" y="40" width="32" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.4" />
          <rect x="181" y="50" width="24" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );

    case 'strategy':
      return (
        <svg viewBox="0 0 240 100" className={svgClass} fill="none" aria-hidden="true">
          <rect
            x="28"
            y="10"
            width="184"
            height="80"
            rx="9"
            className="fill-background/80 stroke-foreground/25"
            strokeWidth="1"
          />
          <line x1="120" y1="10" x2="120" y2="90" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="28" y1="50" x2="212" y2="50" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />

          <rect
            x="128"
            y="18"
            width="76"
            height="24"
            rx="5"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <rect x="137" y="28.2" width="44" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.75" />
          <rect x="40" y="24" width="54" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />
          <rect x="40" y="34" width="34" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.15" />
          <rect x="40" y="66" width="46" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.2" />
          <rect x="136" y="66" width="54" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );

    case 'data-analytics':
      return (
        <svg viewBox="0 0 240 100" className={svgClass} fill="none" aria-hidden="true">
          <rect
            x="28"
            y="10"
            width="184"
            height="80"
            rx="8"
            className="fill-background/80 stroke-foreground/25"
            strokeWidth="1"
          />
          <line x1="44" y1="76" x2="196" y2="76" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          <rect x="54" y="56" width="20" height="20" rx="3" fill="currentColor" fillOpacity="0.18" />
          <rect x="84" y="46" width="20" height="30" rx="3" fill="currentColor" fillOpacity="0.28" />
          <rect x="114" y="35" width="20" height="41" rx="3" fill="currentColor" fillOpacity="0.4" />
          <rect x="144" y="24" width="20" height="52" rx="3" fill="currentColor" fillOpacity="0.65" />
          <path
            d="M62 50L94 40L124 29L154 19L184 24"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="154" cy="19" r="3.5" fill="currentColor" />
        </svg>
      );

    case 'execution-design':
    default:
      return (
        <svg viewBox="0 0 240 100" className={svgClass} fill="none" aria-hidden="true">
          {[22, 92, 162].map((x, colIdx) => (
            <g key={x}>
              <rect
                x={x}
                y="12"
                width="56"
                height="76"
                rx="7"
                className="fill-background/80 stroke-foreground/25"
                strokeWidth="1"
              />
              <rect x={x + 9} y="23" width="24" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.38" />
              <rect
                x={x + 9}
                y="34"
                width="38"
                height="16"
                rx="4"
                fill="currentColor"
                fillOpacity={colIdx === 1 ? 0.16 : 0.08}
                stroke="currentColor"
                strokeOpacity={colIdx === 1 ? 0.5 : 0.2}
                strokeWidth="1"
              />
              <rect
                x={x + 9}
                y="57"
                width="38"
                height="16"
                rx="4"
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

export function TrackCard({
  track,
  coverImage,
}: {
  track: DashboardTrackSummary;
  coverImage?: string;
}) {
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
      <article className="relative flex h-full flex-col gap-0 overflow-hidden rounded-xl border border-border/80 bg-card p-0 shadow-none transition-colors hover:border-foreground/20 dark:border-white/[0.08] dark:bg-zinc-950/90 dark:hover:border-white/[0.18]">
        {/* 16:9 Cover Stage */}
        <div className="relative flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden border-b border-border/60 bg-muted/40 dark:bg-zinc-900/70">
          {coverImage ? (
            <img
              src={coverImage}
              alt={displayTitle}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.12] dark:opacity-[0.16]"
                style={{
                  backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
                  backgroundSize: '14px 14px',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/10 to-transparent dark:from-transparent dark:via-transparent dark:to-white/[0.03]"
              />
              <TrackVisualGraphic slug={track.slug} />
            </>
          )}

          {/* Status Pill (top-left) */}
          <div className="absolute top-3 left-3 z-10">
            {isLive ? (
              <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-border/70 bg-background/85 px-2 text-[11px] font-medium text-foreground backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Available
              </span>
            ) : (
              <span className="inline-flex h-6 items-center rounded-md border border-border/70 bg-background/85 px-2 text-[11px] font-medium text-muted-foreground backdrop-blur-sm">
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
            className="absolute top-3 right-3 z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border/70 bg-background/85 text-muted-foreground backdrop-blur-sm transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
          >
            <Bookmark
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              fill={hydrated && isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Tight Card Body */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-foreground">
            {displayTitle}
          </h3>
          <p className="mt-1 line-clamp-1 text-[13px] leading-snug text-muted-foreground">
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

          {/* Progress / Chapter Slot */}
          <div className="mt-3 flex min-h-[26px] flex-col justify-end">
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
          <div className="mt-auto pt-2.5 border-t border-border/60 flex items-center justify-between gap-2 text-[12px] mt-3">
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
