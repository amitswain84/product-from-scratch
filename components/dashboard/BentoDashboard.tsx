'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookMarked,
  FolderKanban,
  Trophy,
} from 'lucide-react';
import type { DashboardData } from '@/lib/dashboard-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { StreakCard } from '@/components/dashboard/StreakCard';
import { SkillGraphCard } from '@/components/dashboard/SkillGraphCard';
import { TrackCard } from '@/components/dashboard/TrackCard';

const UNIVERSAL_CARD_CLASS =
  'overflow-hidden rounded-xl border border-border/80 bg-card shadow-none transition-colors duration-150 hover:border-foreground/20 dark:border-white/[0.08] dark:bg-zinc-950/90 dark:hover:border-white/[0.18]';

export function BentoDashboard({ data }: { data: DashboardData }) {
  const { tracks, featuredLesson, totals } = data;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {/* Page Header */}
      <div className="mb-6 border-b border-border pb-4">
        <h1 className="text-2xl font-semibold leading-tight tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your curated path to thinking like a Product Manager
        </p>
      </div>

      {/* 2-Column Asymmetric Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main Feed (~70% desktop) */}
        <div className="contents lg:block lg:min-w-0 lg:space-y-8">
          {/* 1. Continue Learning Hero Card */}
          <div className="order-1">
            <Card className={`group p-4 sm:p-5 ${UNIVERSAL_CARD_CLASS}`}>
              {featuredLesson ? (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch sm:gap-5">
                  {featuredLesson.posterUrl && (
                    <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-border/80 bg-zinc-950 sm:w-[230px] lg:w-[248px]">
                      <img
                        src={featuredLesson.posterUrl}
                        alt={`${featuredLesson.title} preview`}
                        className="block h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.01]"
                      />
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          Up Next
                        </span>
                        <Badge variant="secondary" className="rounded-md font-normal">
                          Foundations
                        </Badge>
                      </div>

                      <h2 className="text-lg font-semibold leading-snug tracking-tight sm:text-xl">
                        {featuredLesson.title}
                      </h2>

                      <p className="text-sm leading-relaxed text-muted-foreground">
                        Learn how product managers own user and business outcomes rather than just shipping tickets
                      </p>
                    </div>

                    <div className="space-y-2.5">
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
                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Up Next
                  </span>
                  <h2 className="text-lg font-semibold">No lessons published yet</h2>
                  <p className="text-sm text-muted-foreground">
                    New lessons will appear here as soon as they are published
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

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {tracks.map((track) => (
                <TrackCard key={track.id} track={track} />
              ))}
            </div>
          </section>

          {/* 3. Practice & Reference 3-Column Row */}
          <section className="order-6">
            <h2 className="mb-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Practice &amp; Reference
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Link href="/tracks/foundations" className="group block h-full">
                <Card className={`flex h-full flex-col gap-3 p-4 ${UNIVERSAL_CARD_CLASS}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-muted-foreground">
                      Case Studies
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-muted/40 text-muted-foreground">
                      <FolderKanban className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                  <p className="leading-none tracking-tight tabular-nums">
                    <span className="text-2xl font-semibold">{totals.caseStudyCount}</span>
                    <span className="ml-1 text-sm font-normal text-muted-foreground">teardowns</span>
                  </p>
                  <p className="text-[12.5px] leading-snug text-muted-foreground">
                    Hands-on scenarios with raw inputs, trade-offs, and post-mortems
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-2.5 text-[12px] font-medium text-foreground">
                    <span>Browse Case Studies</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </div>
                </Card>
              </Link>

              <Link href="/tracks/foundations" className="group block h-full">
                <Card className={`flex h-full flex-col gap-3 p-4 ${UNIVERSAL_CARD_CLASS}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-muted-foreground">
                      Capstones
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-muted/40 text-muted-foreground">
                      <Trophy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                  <p className="leading-none tracking-tight tabular-nums">
                    <span className="text-2xl font-semibold">{totals.capstoneCount}</span>
                    <span className="ml-1 text-sm font-normal text-muted-foreground">projects</span>
                  </p>
                  <p className="text-[12.5px] leading-snug text-muted-foreground">
                    End-of-track deliverables with self-grading rubrics
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-2.5 text-[12px] font-medium text-foreground">
                    <span>Explore Capstones</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </div>
                </Card>
              </Link>

              <Link href="/library" className="group block h-full">
                <Card className={`flex h-full flex-col gap-3 p-4 ${UNIVERSAL_CARD_CLASS}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-muted-foreground">
                      Library &amp; Cheatsheets
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-muted/40 text-muted-foreground">
                      <BookMarked className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                  <p className="leading-none tracking-tight tabular-nums">
                    <span className="text-2xl font-semibold">{totals.cheatsheetCount}</span>
                    <span className="ml-1 text-sm font-normal text-muted-foreground">field guides</span>
                  </p>
                  <p className="text-[12.5px] leading-snug text-muted-foreground">
                    Field cards, checklists, and reusable templates
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-2.5 text-[12px] font-medium text-foreground">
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
            <Card className={`p-4 ${UNIVERSAL_CARD_CLASS}`}>
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-muted-foreground">
                  Your Library
                </span>
                <span className="text-[11px] text-muted-foreground">Saved locally</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border/60 pt-3">
                <div>
                  <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums">
                    {totals.generatedCount}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">Available lessons</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold leading-none tracking-tight tabular-nums">
                    {totals.totalItems}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">Planned lessons</p>
                </div>
              </div>
            </Card>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
