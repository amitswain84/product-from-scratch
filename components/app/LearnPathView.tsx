'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { CatalogLessonItem, CatalogSkillTrack } from '@/lib/app-catalog';
import { useProgress } from '@/lib/progress-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LearnPathViewProps {
  tracks: CatalogSkillTrack[];
  initialTrackId?: string;
}

export function LearnPathView({ tracks, initialTrackId }: LearnPathViewProps) {
  const populatedTracks = useMemo(
    () => tracks.filter((t) => t.chapters.length > 0),
    [tracks]
  );

  const defaultTrackId = useMemo(() => {
    if (
      initialTrackId &&
      populatedTracks.some(
        (t) => t.id === initialTrackId || t.slug === initialTrackId || t.code.toLowerCase() === initialTrackId.toLowerCase()
      )
    ) {
      const matched = populatedTracks.find(
        (t) => t.id === initialTrackId || t.slug === initialTrackId || t.code.toLowerCase() === initialTrackId.toLowerCase()
      );
      if (matched) return matched.id;
    }
    return populatedTracks[0]?.id || tracks[0]?.id || '';
  }, [initialTrackId, populatedTracks, tracks]);

  const [selectedTrackId, setSelectedTrackId] = useState(defaultTrackId);
  const { progress, hydrated } = useProgress();

  const allGeneratedItems = useMemo(
    () =>
      tracks.flatMap((t) =>
        t.chapters.flatMap((ch) => ch.items.filter((i) => i.isGenerated))
      ),
    [tracks]
  );

  const completedGeneratedCount = useMemo(() => {
    if (!hydrated) return 0;
    return allGeneratedItems.filter((i) => Boolean(progress.completedLessons[i.id])).length;
  }, [allGeneratedItems, hydrated, progress.completedLessons]);

  const nextLesson: CatalogLessonItem | null = useMemo(() => {
    if (!hydrated) {
      return allGeneratedItems[0] || null;
    }
    return (
      allGeneratedItems.find((item) => !progress.completedLessons[item.id]) || null
    );
  }, [allGeneratedItems, hydrated, progress.completedLessons]);

  const activeTrack = useMemo(
    () => populatedTracks.find((t) => t.id === selectedTrackId) || populatedTracks[0],
    [populatedTracks, selectedTrackId]
  );

  return (
    <div className="space-y-8">
      {/* Top "Continue Learning" Hero Card */}
      <Card className="border-zinc-300 dark:border-zinc-800">
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="default">
              {nextLesson ? 'Continue Learning' : 'All Caught Up'}
            </Badge>
            <div className="flex items-center gap-3 font-mono text-xs text-fd-muted-foreground tabular-nums">
              <span>🔥 {hydrated ? progress.streakCount : 0} day streak</span>
              <span>·</span>
              <span>{hydrated ? progress.xp : 0} XP</span>
              <span>·</span>
              <span>
                {completedGeneratedCount} / {allGeneratedItems.length} live
              </span>
            </div>
          </div>

          {nextLesson ? (
            <>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Badge variant="outline">{nextLesson.skillTitle}</Badge>
                {nextLesson.type !== 'lesson' && (
                  <Badge variant="secondary">
                    {nextLesson.type.replace('_', ' ')}
                  </Badge>
                )}
                <span className="font-mono text-[11px] text-fd-muted-foreground">
                  ~{nextLesson.estimatedMinutes} min
                </span>
              </div>
              <CardTitle className="text-xl font-bold sm:text-2xl">
                {nextLesson.title}
              </CardTitle>
              {nextLesson.goal && (
                <p className="max-w-2xl text-sm leading-relaxed text-fd-muted-foreground">
                  {nextLesson.goal}
                </p>
              )}
            </>
          ) : (
            <>
              <CardTitle className="text-xl font-bold sm:text-2xl">
                You completed every live lesson!
              </CardTitle>
              <p className="max-w-2xl text-sm leading-relaxed text-fd-muted-foreground">
                Review any node below or explore your saved cheatsheets while new lessons are published.
              </p>
            </>
          )}
        </CardHeader>

        {nextLesson && (
          <CardContent>
            <Link href={nextLesson.href}>
              <Button>
                {hydrated && (progress.completedSteps[nextLesson.id]?.length ?? 0) > 0
                  ? 'Continue →'
                  : 'Start Lesson →'}
              </Button>
            </Link>
          </CardContent>
        )}
      </Card>

      {/* Track Filter Pills */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {populatedTracks.map((track) => {
            const active = track.id === activeTrack?.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrackId(track.id)}
                className={[
                  'inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-fd-border bg-fd-background text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground',
                ].join(' ')}
              >
                <span className="font-mono font-semibold">{track.code}</span>
                <span className="truncate max-w-[180px] sm:max-w-none">{track.title}</span>
              </button>
            );
          })}
        </div>

        {/* Vertical Node Path */}
        {activeTrack && (
          <div className="space-y-8 pt-2">
            {activeTrack.chapters.map((chapter, chIdx) => (
              <section key={chapter.id} className="space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-fd-border pb-2">
                  <h2 className="text-sm font-semibold tracking-tight text-fd-foreground sm:text-base">
                    <span className="mr-2 font-mono text-xs text-fd-muted-foreground">
                      0{chIdx + 1}
                    </span>
                    {chapter.title}
                  </h2>
                  <span className="font-mono text-[11px] text-fd-muted-foreground">
                    {chapter.items.length} items
                  </span>
                </div>

                <div className="relative space-y-3 pl-7">
                  {/* Vertical Hairline Connector */}
                  <div
                    className="absolute top-4 bottom-4 left-[11px] w-px bg-fd-border"
                    aria-hidden="true"
                  />

                  {chapter.items.map((item) => {
                    const isCompleted = hydrated && Boolean(progress.completedLessons[item.id]);
                    const isReady = item.isGenerated;

                    return (
                      <div key={item.id} className="relative">
                        {/* Path Node Indicator */}
                        <span
                          aria-hidden="true"
                          className={[
                            'absolute -left-7 top-4 flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold',
                            isCompleted
                              ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
                              : isReady
                                ? 'border-2 border-zinc-900 bg-fd-background text-zinc-900 dark:border-zinc-100 dark:text-zinc-100'
                                : 'border-dashed border-fd-border bg-fd-background text-fd-muted-foreground',
                          ].join(' ')}
                        >
                          {isCompleted ? '✓' : isReady ? '•' : ''}
                        </span>

                        {isReady ? (
                          <Link href={item.href} className="block">
                            <Card
                              className={[
                                'transition-colors hover:border-zinc-500',
                                isCompleted ? 'bg-fd-muted/30 opacity-90' : 'bg-fd-card',
                              ].join(' ')}
                            >
                              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0 space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono text-[10px] text-fd-muted-foreground">
                                      {item.id}
                                    </span>
                                    {item.type === 'case_study' && (
                                      <Badge variant="secondary">CASE STUDY</Badge>
                                    )}
                                    {item.type === 'capstone' && (
                                      <Badge variant="secondary">CAPSTONE</Badge>
                                    )}
                                    {isCompleted && (
                                      <Badge variant="outline">Completed</Badge>
                                    )}
                                  </div>
                                  <p className="text-sm font-semibold text-fd-foreground sm:text-[15px]">
                                    {item.title}
                                  </p>
                                  {item.goal && (
                                    <p className="line-clamp-2 text-xs text-fd-muted-foreground">
                                      {item.goal}
                                    </p>
                                  )}
                                </div>
                                <div className="shrink-0">
                                  <span className="inline-flex h-8 items-center rounded-md border border-fd-border px-3 font-mono text-xs font-medium text-fd-foreground">
                                    {isCompleted ? 'Review' : 'Start'}
                                  </span>
                                </div>
                              </div>
                            </Card>
                          </Link>
                        ) : (
                          <Card className="border-dashed bg-fd-background/50 opacity-65">
                            <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[10px] text-fd-muted-foreground">
                                    {item.id}
                                  </span>
                                  {item.type === 'case_study' && (
                                    <Badge variant="outline">CASE STUDY</Badge>
                                  )}
                                  {item.type === 'capstone' && (
                                    <Badge variant="outline">CAPSTONE</Badge>
                                  )}
                                </div>
                                <p className="text-sm font-medium text-fd-foreground">
                                  {item.title}
                                </p>
                              </div>
                              <Badge variant="outline" className="w-fit shrink-0">
                                Queued
                              </Badge>
                            </div>
                          </Card>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
