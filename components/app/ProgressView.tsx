'use client';

import type { CatalogSkillTrack } from '@/lib/app-catalog';
import { useProgress } from '@/lib/progress-store';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function ProgressView({ tracks }: { tracks: CatalogSkillTrack[] }) {
  const { progress, hydrated } = useProgress();

  const completedEntries = hydrated ? Object.values(progress.completedLessons) : [];
  const lessonsDone = completedEntries.filter((e) => e.itemType === 'lesson').length;
  const caseStudiesDone = completedEntries.filter((e) => e.itemType === 'case_study').length;
  const capstonesDone = completedEntries.filter((e) => e.itemType === 'capstone').length;

  const populatedTracks = tracks.filter((t) => t.chapters.length > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your Progress</h1>
        <p className="mt-1 text-sm text-fd-muted-foreground">
          Track your daily learning streak, XP, and skill completion.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
              Current Streak
            </p>
            <CardTitle className="font-mono text-2xl tabular-nums">
              🔥 {hydrated ? progress.streakCount : 0} days
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
              Total XP
            </p>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {hydrated ? progress.xp : 0} XP
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
              Completed
            </p>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {completedEntries.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 font-mono text-[11px] text-fd-muted-foreground">
            {lessonsDone}L · {caseStudiesDone}CS · {capstonesDone}Cap
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
              Saved Sheets
            </p>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {hydrated ? progress.bookmarks.length : 0}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Per-Track Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Track Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {populatedTracks.map((track) => {
            const itemIds = track.chapters.flatMap((ch) => ch.items.map((i) => i.id));
            const done = hydrated
              ? itemIds.filter((id) => Boolean(progress.completedLessons[id])).length
              : 0;
            const denom = track.generatedItems > 0 ? track.generatedItems : track.totalItems;
            const percent = denom > 0 ? (done / denom) * 100 : 0;

            return (
              <div key={track.id} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{track.code}</Badge>
                    <span className="font-medium text-fd-foreground">{track.title}</span>
                  </div>
                  <span className="font-mono text-xs text-fd-muted-foreground tabular-nums">
                    {done} / {denom} live ({track.totalItems} total)
                  </span>
                </div>
                <Progress value={percent} />
              </div>
            );
          })}
        </CardContent>
      </Card>

      <p className="text-center font-mono text-xs text-fd-muted-foreground">
        Progress is stored locally on this device. Cloud sync with account sign-in is coming soon.
      </p>
    </div>
  );
}
