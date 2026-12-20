'use client';

import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { Card } from '@/components/ui/card';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export function StreakCard({
  streakCount = 0,
  completedDays = [],
}: {
  streakCount?: number;
  completedDays?: number[];
}) {
  // 0 = Monday ... 6 = Sunday (hydrated safely on client)
  const [todayIdx, setTodayIdx] = useState<number | null>(null);

  useEffect(() => {
    const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon ...
    setTodayIdx(jsDay === 0 ? 6 : jsDay - 1);
  }, []);

  return (
    <Card className="rounded-xl border border-border/80 bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 hover:border-foreground/20 dark:border-white/[0.08] dark:bg-zinc-950/90 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-white/[0.18]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-lg font-semibold tracking-tight tabular-nums">
            {streakCount} day streak
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Complete 1 lesson (50 XP) to start a streak
          </p>
        </div>
        <Flame
          className={
            streakCount > 0
              ? 'h-4 w-4 shrink-0 text-amber-500'
              : 'h-4 w-4 shrink-0 text-muted-foreground/60'
          }
          strokeWidth={1.75}
        />
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((day, idx) => {
          const isToday = todayIdx === idx;
          const isDone = completedDays.includes(idx);

          return (
            <div key={`${day}-${idx}`} className="flex flex-col items-center">
              <span
                className={[
                  'flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-medium transition-colors',
                  isDone
                    ? 'bg-foreground text-background'
                    : isToday
                      ? 'border border-foreground/70 bg-muted/50 text-foreground ring-2 ring-foreground/15'
                      : 'border border-border/80 bg-muted/20 text-muted-foreground',
                ].join(' ')}
              >
                {day}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
