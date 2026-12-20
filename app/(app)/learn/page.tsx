import { LearnPathView } from '@/components/app/LearnPathView';
import { getSkillTracksWithLessons } from '@/lib/app-catalog';

export const metadata = {
  title: 'Learn Path | Product From Scratch',
};

export default async function LearnPathPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const { track } = await searchParams;
  const tracks = getSkillTracksWithLessons();

  return <LearnPathView tracks={tracks} initialTrackId={track} />;
}
