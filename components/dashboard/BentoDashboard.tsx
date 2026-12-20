'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart2,
  Bookmark,
  BookMarked,
  Clock,
  FolderKanban,
  Layers,
  Trophy,
} from 'lucide-react';
import type { DashboardData } from '@/lib/dashboard-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { StreakCard } from '@/components/dashboard/StreakCard';
import { SkillGraphCard } from '@/components/dashboard/SkillGraphCard';

export function BentoDashboard({ data }: { data: DashboardData }) {
  const { tracks, featuredLesson, totals } = data;
  const [bookmarkedTracks, setBookmarkedTracks] = useState<Record<string, boolean>>({});

  const toggleTrackBookmark = (e: React.MouseEvent, trackId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setBookmarkedTracks((prev) => ({ ...prev, [trackId]: !prev[trackId] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {/* Page Header */}
      <div className="mb-6 border-b border-border pb-4">
        <h1 className="text-2xl font-semibold leading-tight tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          {totals.trackCount} Skill Tracks · {totals.totalItems} items
        </p>
      </div>

      {/* 2-Column Asymmetric Layout (mobile flattens via display:contents for exact habit order) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main Feed (~70% desktop) */}
        <div className="contents lg:block lg:min-w-0 lg:space-y-8">
          {/* 1. Continue Learning Hero Card with Stacked Deck Depth */}
          <div className="order-1 relative pb-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-0 h-3 rounded-b-xl border border-t-0 border-border/50 bg-card/60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2 bottom-1 h-3 rounded-b-xl border border-t-0 border-border/70 bg-card/80"
            />
            <Card className="group relative rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20 sm:p-5">
              {featuredLesson ? (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch sm:gap-5">
                  {featuredLesson.posterUrl && (
                    <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-border/80 bg-zinc-950 ring-1 ring-black/5 sm:w-52 sm:self-center lg:w-60">
                      <img
                        src={featuredLesson.posterUrl}
                        alt={`${featuredLesson.title} preview`}
                        className="block h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.01]"
                      />
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          Up Next
                        </span>
                        <Badge variant="secondary" className="rounded-md font-normal">
                          <span className="font-mono">{featuredLesson.skillCode}</span>
                          <span className="ml-1">· Foundations</span>
                        </Badge>
                      </div>

                      <h2 className="text-lg font-semibold leading-snug tracking-tight sm:text-xl">
                        {featuredLesson.title}
                      </h2>

                      {featuredLesson.goal && (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {featuredLesson.goal.replace(/\.+$/, '')}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                          <span>Progress</span>
                          <span>0% · {featuredLesson.estimatedMinutes} min left</span>
                        </div>
                        <Progress value={0} />
                      </div>

                      <Link href={featuredLesson.href} className="block">
                        <Button className="group/btn h-9 w-full rounded-lg text-sm">
                          Start Lesson
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:translate-x-0.5"
                            strokeWidth={1.75}
                          />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Up Next
                  </span>
                  <h2 className="text-lg font-semibold">No generated lessons yet</h2>
                  <p className="text-sm text-muted-foreground">
                    Run the content engine to generate your first lesson bundle
                  </p>
                </div>
              )}
            </Card>
          </div>

          {/* 2. Skill Tracks 2x2 Grid */}
          <section className="order-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Skill Tracks
              </h2>
              <Link
                href="/tracks"
                className="group/all inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>View all</span>
                <ArrowRight
                  className="h-3 w-3 transition-transform duration-150 group-hover/all:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
              {tracks.map((track) => {
                const percent =
                  track.totalCount > 0 ? (track.generatedCount / track.totalCount) * 100 : 0;
                const isLive = track.generatedCount > 0;
                const isSaved = Boolean(bookmarkedTracks[track.id]);

                return (
                  <Link key={track.id} href={track.href} className="group block">
                    <Card className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card p-0 shadow-none transition-colors hover:border-foreground/20">
                      {/* Top Header Band */}
                      <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="rounded-md font-mono">
                            {track.code}
                          </Badge>
                          <span className="rounded-md border border-border/80 bg-background px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            {isLive ? 'LIVE' : 'QUEUED'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => toggleTrackBookmark(e, track.id)}
                          aria-label={isSaved ? 'Remove track bookmark' : 'Bookmark track'}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            strokeWidth={1.75}
                            fill={isSaved ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>

                      {/* Body */}
                      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-base font-semibold leading-snug tracking-tight">
                              {track.title}
                            </h3>
                            <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                              {track.generatedCount}/{track.totalCount}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <BarChart2 className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
                              {track.shortLevel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
                              {track.estimatedHoursLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Layers className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
                              {track.totalCount} items
                            </span>
                          </div>

                          <Progress value={percent} />
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs">
                          <span className="truncate text-muted-foreground">
                            {isLive && track.nextLessonTitle
                              ? `Next: ${track.nextLessonTitle}`
                              : 'Queued for generation'}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground">
                            Open Track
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
              })}
            </div>
          </section>

          {/* 3. Practice & Reference 3-Column Row */}
          <section className="order-6">
            <h2 className="mb-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Practice &amp; Reference
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
              <Link href="/tracks/foundations" className="group block h-full">
                <Card className="flex h-full flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20 sm:p-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">Case Studies</span>
                      <FolderKanban className="h-4 w-4 text-muted-foreground/60" strokeWidth={1.75} />
                    </div>
                    <p className="tracking-tight tabular-nums">
                      <span className="text-2xl font-semibold">{totals.caseStudyCount}</span>
                      <span className="ml-1 text-sm font-normal text-muted-foreground">teardowns</span>
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Real PM scenarios with raw inputs and trade-offs across S1–S4
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-medium text-foreground">
                    <span>Browse Case Studies</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </div>
                </Card>
              </Link>

              <Link href="/tracks/foundations" className="group block h-full">
                <Card className="flex h-full flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20 sm:p-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">Capstones</span>
                      <Trophy className="h-4 w-4 text-muted-foreground/60" strokeWidth={1.75} />
                    </div>
                    <p className="tracking-tight tabular-nums">
                      <span className="text-2xl font-semibold">{totals.capstoneCount}</span>
                      <span className="ml-1 text-sm font-normal text-muted-foreground">projects</span>
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      End-of-track deliverables with self-grading rubrics
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-medium text-foreground">
                    <span>Explore Capstones</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </div>
                </Card>
              </Link>

              <Link href="/library" className="group block h-full">
                <Card className="flex h-full flex-col justify-between rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20 sm:p-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        Library &amp; Cheatsheets
                      </span>
                      <BookMarked className="h-4 w-4 text-muted-foreground/60" strokeWidth={1.75} />
                    </div>
                    <p className="tracking-tight tabular-nums">
                      <span className="text-2xl font-semibold">{totals.cheatsheetCount}</span>
                      <span className="ml-1 text-sm font-normal text-muted-foreground">live sheets</span>
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Field cards, checklists, and reusable templates
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-medium text-foreground">
                    <span>Open Library</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </div>
                </Card>
              </Link>
            </div>
          </section>
        </div>

        {/* Right Progress Rail (~300px / 320px on desktop) */}
        <aside className="contents lg:block lg:space-y-4">
          <div className="order-2">
            <StreakCard streakCount={0} completedDays={[]} />
          </div>

          <div className="order-4">
            <SkillGraphCard tracks={tracks} />
          </div>

          <div className="order-5">
            <Card className="rounded-xl border border-border/80 bg-card p-4 shadow-none">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Open Source Snapshot
                </span>
                <span className="text-[11px] text-muted-foreground">MIT · Local-first</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border/60 pt-3">
                <div>
                  <p className="text-2xl font-semibold tracking-tight tabular-nums">
                    {totals.generatedCount}
                  </p>
                  <p className="text-xs text-muted-foreground">Ready now</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-tight tabular-nums">
                    {totals.totalItems}
                  </p>
                  <p className="text-xs text-muted-foreground">Total items</p>
                </div>
              </div>
            </Card>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
