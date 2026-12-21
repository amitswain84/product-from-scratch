import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TrackPathView } from '@/components/tracks/TrackPathView';
import { getAllTrackRouteParams, getTrackPathDetail } from '@/lib/tracks-data';

export function generateStaticParams() {
  return getAllTrackRouteParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ skill: string }>;
}): Promise<Metadata> {
  const { skill } = await params;
  const track = getTrackPathDetail(skill);
  if (!track) {
    return { title: 'Track Not Found | Product From Scratch' };
  }
  return {
    title: `${track.title} | Product From Scratch`,
    description: track.subtitle,
  };
}

export default async function TrackSkillPage({
  params,
}: {
  params: Promise<{ skill: string }>;
}) {
  const { skill } = await params;
  const track = getTrackPathDetail(skill);

  if (!track) {
    notFound();
  }

  return <TrackPathView track={track} />;
}
