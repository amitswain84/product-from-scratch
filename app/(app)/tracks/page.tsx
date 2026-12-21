import { Suspense } from 'react';
import { TracksDirectory } from '@/components/tracks/TracksDirectory';
import { getTracksDirectoryData } from '@/lib/tracks-data';

export const metadata = {
  title: 'Skill Tracks | Product From Scratch',
};

export default function TracksPage() {
  const { tracks, milestones } = getTracksDirectoryData();

  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted/40" />}>
      <TracksDirectory tracks={tracks} milestones={milestones} />
    </Suspense>
  );
}
