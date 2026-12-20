'use client';

import Link from 'next/link';
import type { CatalogSkillTrack } from '@/lib/app-catalog';
import { useProgress } from '@/lib/progress-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function TracksView({ tracks }: { tracks: CatalogSkillTrack[] }) {
  const { progress, hydrated } = useProgress();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Skill Tracks</h1>
        <p className="mt-1 text-sm text-fd-muted-foreground">
          Structured product management &amp; design tracks from fundamentals to AI-native execution.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {tracks.map((track) => {
          const isUpcoming = track.chapters.length === 0;
          const allItemIds = track.chapters.flatMap((ch) => ch.items.map((i) => i.id));
          const completedCount = hydrated
            ? allItemIds.filter((id) => Boolean(progress.completedLessons[id])).length
            : 0;
          const denom = track.generatedItems > 0 ? track.generatedItems : track.totalItems;
          const percent = denom > 0 ? (completedCount / denom) * 100 : 0;

          return (
            <Card
              key={track.id}
              id={track.id}
              className={isUpcoming ? 'border-dashed opacity-75' : ''}
            >
              <CardHeader className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={isUpcoming ? 'outline' : 'default'}>{track.code}</Badge>
                    <span className="font-mono text-[11px] text-fd-muted-foreground">
                      {track.levelRange}
                    </span>
                  </div>
                  {isUpcoming ? (
                    <Badge variant="outline">Upcoming</Badge>
                  ) : (
                    <span className="font-mono text-[11px] text-fd-muted-foreground">
                      {track.generatedItems} / {track.totalItems} live
                    </span>
                  )}
                </div>
                <CardTitle className="text-lg">{track.title}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3 font-mono text-[11px] text-fd-muted-foreground">
                  <span>{track.chapters.length} chapters</span>
                  <span>·</span>
                  <span>{track.totalItems} items</span>
                  {track.caseStudyCount > 0 && (
                    <>
                      <span>·</span>
                      <span>{track.caseStudyCount} case studies</span>
                    </>
                  )}
                  {track.capstoneCount > 0 && (
                    <>
                      <span>·</span>
                      <span>{track.capstoneCount} capstone</span>
                    </>
                  )}
                </div>

                {!isUpcoming && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-[11px] text-fd-muted-foreground tabular-nums">
                      <span>Completed</span>
                      <span>
                        {completedCount} / {denom}
                      </span>
                    </div>
                    <Progress value={percent} />
                  </div>
                )}

                {!isUpcoming && (
                  <Link href={`/learn?track=${encodeURIComponent(track.id)}`} className="inline-block">
                    <Button variant="outline" size="sm">
                      Open Path →
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
