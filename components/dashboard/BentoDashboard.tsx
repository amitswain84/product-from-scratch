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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function BentoDashboard({ data }: { data: DashboardData }) {
  const { tracks, featuredLesson, totals } = data;
  const firstTrackHref = tracks[0]?.href || '/tracks';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {totals.trackCount} Skill Tracks · {totals.totalItems} lessons, case studies &amp; capstones
          </p>
        </div>
        <Link href={firstTrackHref} className="shrink-0">
          <Button>
            Continue S1
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Top Bento Row (12-col grid) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left (7 cols): Featured "Up Next" Card */}
        <Card className="lg:col-span-7 flex flex-col justify-between p-5">
          {featuredLesson ? (
            <div className="flex h-full flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">Up Next</Badge>
                  <Badge variant="outline">
                    {featuredLesson.skillCode} · {featuredLesson.level}
                  </Badge>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {featuredLesson.estimatedMinutes} min
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                    {featuredLesson.title}
                  </h2>
                  {featuredLesson.goal && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {featuredLesson.goal}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <Link href={featuredLesson.href}>
                    <Button size="sm">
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
                    className="block h-full w-full object-cover object-center"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <Badge variant="outline">Ready</Badge>
              <h2 className="text-lg font-semibold">No generated lessons yet</h2>
              <p className="text-sm text-muted-foreground">
                Run the content engine to generate your first lesson bundle.
              </p>
            </div>
          )}
        </Card>

        {/* Right (5 cols): Compact 2x2 Stats Grid */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-mono text-[11px] uppercase tracking-wider">Streak</span>
              <Flame className="h-4 w-4" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">0 days</p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-mono text-[11px] uppercase tracking-wider">XP Earned</span>
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">0 XP</p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-mono text-[11px] uppercase tracking-wider">Ready Now</span>
              <Layers className="h-4 w-4" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {totals.generatedCount} lessons
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-mono text-[11px] uppercase tracking-wider">Curriculum</span>
              <FolderKanban className="h-4 w-4" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {totals.totalItems} total
            </p>
          </Card>
        </div>
      </div>

      {/* Middle Row: Skill Tracks Bento Grid */}
      <div className="space-y-3">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Skill Tracks
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {tracks.map((track) => {
            const percent =
              track.totalCount > 0 ? (track.generatedCount / track.totalCount) * 100 : 0;

            return (
              <Card key={track.id} className="flex flex-col justify-between p-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{track.code}</Badge>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {track.levelRange}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {track.generatedCount} / {track.totalCount} ready
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold tracking-tight">{track.title}</h3>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {track.chapterCount} chapters · {track.totalCount} items ·{' '}
                      {track.caseStudyCount} case studies · {track.capstoneCount} capstone
                    </p>
                  </div>

                  <Progress value={percent} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {track.slug}
                  </span>
                  <Link
                    href={track.href}
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                  >
                    Open Track
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Quick Access Split */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-5">
          <CardHeader className="p-0 pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-mono text-[11px] uppercase tracking-wider">Case Studies</span>
              <FolderKanban className="h-4 w-4" />
            </div>
            <CardTitle className="font-mono text-xl tabular-nums">
              {totals.caseStudyCount} teardowns
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 text-xs text-muted-foreground">
            Real PM scenarios with raw inputs and trade-offs across S1–S4.
          </CardContent>
        </Card>

        <Card className="p-5">
          <CardHeader className="p-0 pb-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="font-mono text-[11px] uppercase tracking-wider">Capstones</span>
              <Trophy className="h-4 w-4" />
            </div>
            <CardTitle className="font-mono text-xl tabular-nums">
              {totals.capstoneCount} projects
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 text-xs text-muted-foreground">
            End-of-track deliverables with self-grading rubrics.
          </CardContent>
        </Card>

        <Link href="/library" className="block">
          <Card className="h-full p-5 transition-colors hover:border-zinc-500">
            <CardHeader className="p-0 pb-2">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="font-mono text-[11px] uppercase tracking-wider">
                  Library &amp; Cheatsheets
                </span>
                <BookMarked className="h-4 w-4" />
              </div>
              <CardTitle className="font-mono text-xl tabular-nums">
                {totals.cheatsheetCount} live sheets
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between p-0 text-xs text-muted-foreground">
              <span>Field cards &amp; reusable templates</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </CardContent>
          </Card>
        </Link>
      </div>
    </motion.div>
  );
}
