'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart2,
  Bookmark,
  BookOpen,
  Briefcase,
  ChevronRight,
  Clock,
  Play,
  Trophy,
} from 'lucide-react';
import type { TrackPathDetail, TrackPathLesson } from '@/lib/tracks-data';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

const BOOKMARK_STORAGE_KEY = 'pfs_bookmarked_tracks_v1';

function getTypeLabel(type: TrackPathLesson['type']): string {
  if (type === 'case_study') return 'Case Study';
  if (type === 'capstone') return 'Capstone';
  return 'Lesson';
}

export function TrackPathView({ track }: { track: TrackPathDetail }) {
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

  const toggleBookmark = () => {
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

  const hasLiveLessons = track.generatedCount > 0 && Boolean(track.firstLiveHref);
  const percent =
    track.totalCount > 0 ? Math.round((track.generatedCount / track.totalCount) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/tracks" className="transition-colors hover:text-foreground">
          Tracks
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" strokeWidth={1.75} />
        <span className="truncate font-medium text-foreground">{track.title}</span>
      </nav>

      {/* Track Hero Card */}
      <section className="overflow-hidden rounded-xl border border-border/80 bg-card p-4 shadow-none sm:p-5 dark:border-white/[0.08] dark:bg-zinc-950/90">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2">
              {hasLiveLessons ? (
                <span className="inline-flex h-6 items-center gap-1.5 rounded-md border border-border/70 bg-muted/40 px-2 text-[11px] font-medium text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  Available
                </span>
              ) : (
                <span className="inline-flex h-6 items-center rounded-md border border-border/70 bg-muted/30 px-2 text-[11px] font-medium text-muted-foreground">
                  Coming soon
                </span>
              )}
            </div>

            <h1 className="text-xl font-semibold leading-tight tracking-tight text-foreground sm:text-2xl">
              {track.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">{track.subtitle}</p>

            {/* Metadata Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <BarChart2 className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
                {track.shortLevel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
                {track.estimatedHoursLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
                {track.totalCount} lessons
              </span>
            </div>
          </div>

          {/* Actions: Bookmark + Primary CTA */}
          <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={toggleBookmark}
              disabled={!hydrated}
              aria-label={isSaved ? `Remove ${track.title} bookmark` : `Bookmark ${track.title}`}
              aria-pressed={hydrated ? isSaved : false}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground disabled:opacity-50 dark:border-white/[0.08]"
            >
              <Bookmark
                className="h-4 w-4"
                strokeWidth={1.75}
                fill={hydrated && isSaved ? 'currentColor' : 'none'}
              />
            </button>

            {hasLiveLessons && track.firstLiveHref ? (
              <Link href={track.firstLiveHref}>
                <Button className="group h-9 rounded-lg px-4 text-xs sm:text-sm">
                  Start First Lesson
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.75}
                  />
                </Button>
              </Link>
            ) : (
              <a href="#syllabus">
                <Button variant="outline" className="h-9 rounded-lg px-4 text-xs sm:text-sm">
                  Preview Syllabus
                </Button>
              </a>
            )}
          </div>
        </div>

        {/* Thin Progress Bar */}
        <div className="mt-4 space-y-1.5 border-t border-border/60 pt-3.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
            <span>
              {track.generatedCount} of {track.totalCount} lessons ready
            </span>
            <span>{percent}%</span>
          </div>
          <Progress value={percent} />
        </div>
      </section>

      {/* Chapter-by-Chapter Vertical Node Path */}
      <section id="syllabus" className="space-y-7 pt-1">
        {track.chapters.map((chapter) => (
          <div key={chapter.id} className="space-y-3">
            {/* Chapter Header */}
            <div className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2">
              <h2 className="text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
                Chapter {chapter.number} · {chapter.title}
              </h2>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {chapter.lessons.length}{' '}
                {chapter.lessons.length === 1 ? 'lesson' : 'lessons'}
              </span>
            </div>

            {/* Vertical Spine */}
            <div className="relative ml-2.5 border-l border-border/80 pl-5 sm:ml-3 sm:pl-6 dark:border-white/[0.1]">
              <div className="space-y-3">
                {chapter.lessons.map((lesson) => {
                  const isMilestone =
                    lesson.type === 'case_study' || lesson.type === 'capstone';
                  const typeLabel = getTypeLabel(lesson.type);

                  const cardSurface = isMilestone
                    ? 'border-foreground/15 bg-muted/30 dark:border-white/[0.14] dark:bg-zinc-900/55'
                    : 'border-border/80 bg-card dark:border-white/[0.08] dark:bg-zinc-950/90';

                  const nodeContent = (
                    <article
                      className={[
                        'group relative rounded-xl border p-3.5 transition-colors sm:p-4',
                        cardSurface,
                        lesson.isLive
                          ? 'hover:border-foreground/25 dark:hover:border-white/[0.22]'
                          : 'opacity-85',
                      ].join(' ')}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={[
                                'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium',
                                isMilestone
                                  ? 'border-foreground/20 bg-background/80 text-foreground dark:border-white/[0.14]'
                                  : 'border-border/70 bg-muted/40 text-muted-foreground',
                              ].join(' ')}
                            >
                              {lesson.type === 'case_study' && (
                                <Briefcase className="h-3 w-3" strokeWidth={1.75} />
                              )}
                              {lesson.type === 'capstone' && (
                                <Trophy className="h-3 w-3" strokeWidth={1.75} />
                              )}
                              {typeLabel}
                            </span>

                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                              <Clock className="h-3 w-3 text-muted-foreground/70" strokeWidth={1.75} />
                              {lesson.estimatedMinutes} min
                            </span>
                          </div>

                          <h3 className="text-[14.5px] font-semibold leading-snug tracking-tight text-foreground">
                            {lesson.title}
                          </h3>

                          {lesson.goal && (
                            <p className="line-clamp-1 text-[12.5px] leading-snug text-muted-foreground">
                              {lesson.goal}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center justify-end">
                          {lesson.isLive ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-foreground/15 bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-transform duration-150 group-hover:translate-x-0.5">
                              Start
                              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/30 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                              Coming soon
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );

                  return (
                    <div key={lesson.id} className="relative">
                      {/* Spine Node Indicator */}
                      {lesson.isLive ? (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[29px] top-4 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-foreground bg-foreground text-background sm:-left-[33px]"
                        >
                          <Play className="h-2.5 w-2.5 translate-x-[0.5px]" fill="currentColor" strokeWidth={1.5} />
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[26px] top-5 h-2.5 w-2.5 rounded-full border-2 border-muted-foreground/40 bg-background sm:-left-[30px]"
                        />
                      )}

                      {lesson.isLive && lesson.href ? (
                        <Link
                          href={lesson.href}
                          className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {nodeContent}
                        </Link>
                      ) : (
                        nodeContent
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </section>
    </motion.div>
  );
}
