'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookMarked,
  Clock,
  Flame,
  FolderKanban,
  Layers,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { DashboardData } from '@/lib/dashboard-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

function formatArrow(text: string): string {
  return text.replace(/->/g, '→');
}

export function BentoDashboard({ data }: { data: DashboardData }) {
  const { tracks, featuredLesson, totals } = data;
  const firstTrackHref = tracks[0]?.href || '/tracks';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {totals.trackCount} Skill Tracks · {totals.totalItems} lessons, case studies &amp; capstones
          </p>
        </div>
        <Link href={firstTrackHref} className="shrink-0">
          <Button variant="outline" className="rounded-lg">
            View Track
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Top Bento Row (12-col grid) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left (7 cols): Featured "Up Next" Card */}
        <Card className="group lg:col-span-7 flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5 shadow-none transition-colors hover:border-foreground/20">
          {featuredLesson ? (
            <div className="flex h-full flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default" className="rounded-md">
                    Up Next
                  </Badge>
                  <Badge variant="outline" className="rounded-md">
                    <span className="font-mono">{featuredLesson.skillCode}</span>
                    <span>· Foundations</span>
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {featuredLesson.estimatedMinutes} min
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                    {featuredLesson.title}
                  </h2>
                  {featuredLesson.goal && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {featuredLesson.goal.replace(/\.+$/, '')}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <Link href={featuredLesson.href}>
                    <Button size="sm" className="rounded-lg">
                      Start Lesson
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>

              {featuredLesson.posterUrl && (
                <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-border bg-zinc-950 sm:w-48">
                  <img
                    src={featuredLesson.posterUrl}
                    alt={`${featuredLesson.title} preview`}
                    className="block h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.01]"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <Badge variant="outline" className="rounded-md">
                Ready
              </Badge>
              <h2 className="text-lg font-semibold">No generated lessons yet</h2>
              <p className="text-sm text-muted-foreground">
                Run the content engine to generate your first lesson bundle
              </p>
            </div>
          )}
        </Card>

        {/* Right (5 cols): Compact 2x2 Stats Grid */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
          <Card className="rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Streak</span>
              <Flame className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">0 days</p>
            <p className="mt-1 text-xs text-muted-foreground">Complete 1 lesson today</p>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">XP Earned</span>
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">0 XP</p>
            <p className="mt-1 text-xs text-muted-foreground">50 XP per lesson</p>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Ready Now</span>
              <Layers className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
              {totals.generatedCount} lessons
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Live in S1 Foundations</p>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card p-4 shadow-none transition-colors hover:border-foreground/20">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Curriculum</span>
              <FolderKanban className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
              {totals.totalItems} total
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Across {totals.trackCount} skill tracks
            </p>
          </Card>
        </div>
      </div>

      {/* Middle Row: Skill Tracks Bento Grid */}
      <h2 className="mt-8 mb-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Skill Tracks
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {tracks.map((track) => {
          const percent =
            track.totalCount > 0 ? (track.generatedCount / track.totalCount) * 100 : 0;

          return (
            <Link key={track.id} href={track.href} className="group block">
              <Card className="flex h-full flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-5 shadow-none transition-colors hover:border-foreground/20">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="rounded-md font-mono">
                        {track.code}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatArrow(track.levelRange)}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {track.generatedCount} / {track.totalCount} ready
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold tracking-tight">{track.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                      {track.chapterCount} chapters · {track.caseStudyCount} case studies ·{' '}
                      {track.capstoneCount} capstone
                    </p>
                  </div>

                  <Progress value={percent} />
                </div>

                <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
                  <span className="text-muted-foreground tabular-nums">
                    {track.totalCount} items total
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    Open Track
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Bottom Row: Practice & Reference */}
      <h2 className="mt-8 mb-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Practice &amp; Reference
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link href="/tracks/foundations" className="group block h-full">
          <Card className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border/80 bg-card p-5 shadow-none transition-colors hover:border-foreground/20">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-medium">Case Studies</span>
                <FolderKanban className="h-4 w-4" />
              </div>
              <p className="text-xl font-semibold tracking-tight tabular-nums">
                {totals.caseStudyCount} teardowns
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Real PM scenarios with raw inputs and trade-offs across S1–S4
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs font-medium text-foreground">
              <span>Browse Case Studies</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </div>
          </Card>
        </Link>

        <Link href="/tracks/foundations" className="group block h-full">
          <Card className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border/80 bg-card p-5 shadow-none transition-colors hover:border-foreground/20">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-medium">Capstones</span>
                <Trophy className="h-4 w-4" />
              </div>
              <p className="text-xl font-semibold tracking-tight tabular-nums">
                {totals.capstoneCount} projects
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                End-of-track deliverables with self-grading rubrics
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs font-medium text-foreground">
              <span>Explore Capstones</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </div>
          </Card>
        </Link>

        <Link href="/library" className="group block h-full">
          <Card className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border/80 bg-card p-5 shadow-none transition-colors hover:border-foreground/20">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-xs font-medium">Library &amp; Cheatsheets</span>
                <BookMarked className="h-4 w-4" />
              </div>
              <p className="text-xl font-semibold tracking-tight tabular-nums">
                {totals.cheatsheetCount} live sheets
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Field cards, checklists, and reusable templates
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs font-medium text-foreground">
              <span>Open Library</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </div>
          </Card>
        </Link>
      </div>
    </motion.div>
  );
}
