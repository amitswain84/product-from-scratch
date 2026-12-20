'use client';

import { useEffect, useState } from 'react';
import { Cell, Pie, PieChart } from 'recharts';
import type { DashboardTrackSummary } from '@/lib/dashboard-data';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const SHORT_TRACK_NAMES: Record<string, string> = {
  foundations: 'Foundations',
  strategy: 'Strategy',
  'data-analytics': 'Data & Analytics',
  'execution-design': 'Execution & Design',
};

export function SkillGraphCard({ tracks }: { tracks: DashboardTrackSummary[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = tracks.reduce((acc, t) => acc + t.totalCount, 0);
  const completedItems = 0; // Connected to local progress store in Step 5
  const overallPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const chartData = [
    { name: 'Completed', value: Math.max(overallPercent, 0.001) },
    { name: 'Remaining', value: Math.max(100 - overallPercent, 0) },
  ];

  return (
    <Card className="rounded-xl border border-border/80 bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 hover:border-foreground/20 dark:border-white/[0.08] dark:bg-zinc-950/90 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-white/[0.18]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Skill Graph</span>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {overallPercent}%
        </span>
      </div>

      {/* Semi-circle Gauge */}
      <div className="relative mx-auto mt-2 flex h-[116px] w-[200px] items-end justify-center">
        {mounted ? (
          <PieChart width={200} height={116}>
            <Pie
              data={chartData}
              dataKey="value"
              cx={100}
              cy={102}
              startAngle={180}
              endAngle={0}
              innerRadius={64}
              outerRadius={82}
              stroke="none"
              isAnimationActive={false}
            >
              <Cell
                fill={overallPercent > 0 ? 'currentColor' : 'transparent'}
                className="text-foreground"
              />
              <Cell className="fill-zinc-200 dark:fill-zinc-800" />
            </Pie>
          </PieChart>
        ) : (
          <div className="h-[100px] w-[164px] rounded-t-full border-[14px] border-b-0 border-zinc-200/80 dark:border-zinc-800" />
        )}
        <div className="pointer-events-none absolute bottom-2 text-center">
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{overallPercent}%</p>
          <p className="text-[11px] text-muted-foreground">overall mastery</p>
        </div>
      </div>

      {/* 4 Track Progress Bars */}
      <div className="mt-4 space-y-3 border-t border-border/60 pt-3.5">
        {tracks.map((track) => {
          const done = 0;
          const pct = track.totalCount > 0 ? (done / track.totalCount) * 100 : 0;
          const label = SHORT_TRACK_NAMES[track.slug] || track.title;

          return (
            <div key={track.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-medium text-foreground">{label}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {done}/{track.totalCount}
                </span>
              </div>
              <Progress value={pct} />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
