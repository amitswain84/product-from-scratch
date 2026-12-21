'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowRight, Clock, FolderKanban, Play, Trophy } from 'lucide-react';
import type { DashboardTrackSummary } from '@/lib/dashboard-data';
import type { TrackMilestoneItem } from '@/lib/tracks-data';
import { TrackCard } from '@/components/dashboard/TrackCard';
import { Button } from '@/components/ui/button';

type AvailabilityFilter = 'all' | 'available' | 'coming_soon';
type TypeFilter = 'case_study' | 'capstone' | null;

const AVAILABILITY_TABS: Array<{ id: AvailabilityFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'Available' },
  { id: 'coming_soon', label: 'Coming soon' },
];

export function TracksDirectory({
  tracks,
  milestones,
}: {
  tracks: DashboardTrackSummary[];
  milestones: TrackMilestoneItem[];
}) {
  const router = useRouter();
  const pathname = usePathname() || '/tracks';
  const searchParams = useSearchParams();

  const rawType = searchParams.get('type');
  const activeType: TypeFilter =
    rawType === 'case_study' || rawType === 'capstone' ? rawType : null;

  const [availability, setAvailability] = useState<AvailabilityFilter>('all');

  const setTypeFilter = (nextType: TypeFilter) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextType === null || nextType === activeType) {
      params.delete('type');
    } else {
      params.set('type', nextType);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const filteredTracks = useMemo(() => {
    return tracks.filter((track) => {
      if (availability === 'available' && track.generatedCount === 0) return false;
      if (availability === 'coming_soon' && track.generatedCount > 0) return false;
      if (activeType === 'case_study' && track.caseStudyCount === 0) return false;
      if (activeType === 'capstone' && track.capstoneCount === 0) return false;
      return true;
    });
  }, [tracks, availability, activeType]);

  const filteredMilestones = useMemo(() => {
    if (!activeType) return [];
    return milestones.filter((item) => {
      if (item.type !== activeType) return false;
      if (availability === 'available' && !item.isLive) return false;
      if (availability === 'coming_soon' && item.isLive) return false;
      return true;
    });
  }, [milestones, activeType, availability]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold leading-tight tracking-tight">Skill Tracks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Structured paths from first principles to shipping
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Availability Tabs */}
        <div
          role="tablist"
          aria-label="Filter tracks by availability"
          className="inline-flex w-fit items-center rounded-lg border border-border/80 bg-muted/40 p-1 dark:border-white/[0.08] dark:bg-zinc-900/60"
        >
          {AVAILABILITY_TABS.map((tab) => {
            const isActive = availability === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setAvailability(tab.id)}
                className={[
                  'relative cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'text-background'
                    : 'text-muted-foreground hover:text-foreground',
                ].join(' ')}
              >
                {isActive && (
                  <motion.span
                    layoutId="tracks-filter"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-md bg-foreground"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Type Quick Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTypeFilter('case_study')}
            aria-pressed={activeType === 'case_study'}
            className={[
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              activeType === 'case_study'
                ? 'border-foreground bg-foreground text-background'
                : 'border-border/80 bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground dark:border-white/[0.08] dark:bg-zinc-950/90',
            ].join(' ')}
          >
            <FolderKanban className="h-3.5 w-3.5" strokeWidth={1.75} />
            Case Studies
          </button>

          <button
            type="button"
            onClick={() => setTypeFilter('capstone')}
            aria-pressed={activeType === 'capstone'}
            className={[
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              activeType === 'capstone'
                ? 'border-foreground bg-foreground text-background'
                : 'border-border/80 bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground dark:border-white/[0.08] dark:bg-zinc-950/90',
            ].join(' ')}
          >
            <Trophy className="h-3.5 w-3.5" strokeWidth={1.75} />
            Capstones
          </button>
        </div>
      </div>

      {/* Track Grid */}
      {filteredTracks.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTracks.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border/80 bg-card p-5 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-zinc-950/90">
          <div>
            <p className="text-sm font-medium text-foreground">No tracks match this filter</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Reset filters to view all available and upcoming skill tracks.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setAvailability('all');
              setTypeFilter(null);
            }}
          >
            Reset filters
          </Button>
        </div>
      )}

      {/* Filtered Case Studies / Capstones List when ?type= is active */}
      {activeType && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
            <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {activeType === 'case_study' ? 'Case Studies Across Tracks' : 'Capstones Across Tracks'}
            </h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {filteredMilestones.length}{' '}
              {filteredMilestones.length === 1 ? 'project' : 'projects'}
            </span>
          </div>

          {filteredMilestones.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredMilestones.map((item) => {
                const Icon = item.type === 'capstone' ? Trophy : FolderKanban;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <article className="flex h-full flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 transition-colors hover:border-foreground/20 dark:border-white/[0.08] dark:bg-zinc-950/90 dark:hover:border-white/[0.18]">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                            <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                            {item.skillTitle}
                          </span>
                          {item.isLive ? (
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/30 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                              Coming soon
                            </span>
                          )}
                        </div>

                        <h3 className="text-[14.5px] font-semibold leading-snug tracking-tight text-foreground">
                          {item.title}
                        </h3>

                        {item.goal && (
                          <p className="line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">
                            {item.goal}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-border/60 pt-2.5 text-[12px]">
                        <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground/70" strokeWidth={1.75} />
                          {item.estimatedMinutes} min
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                          {item.isLive ? (
                            <>
                              <Play className="h-3 w-3" strokeWidth={2} />
                              Start
                            </>
                          ) : (
                            <>
                              View in track
                              <ArrowRight
                                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                                strokeWidth={1.75}
                              />
                            </>
                          )}
                        </span>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-border/80 bg-card p-4 text-xs text-muted-foreground dark:border-white/[0.08] dark:bg-zinc-950/90">
              No {activeType === 'case_study' ? 'case studies' : 'capstones'} match the selected availability filter.
            </div>
          )}
        </section>
      )}
    </motion.div>
  );
}
