import { ProgressView } from '@/components/app/ProgressView';
import { getSkillTracksWithLessons } from '@/lib/app-catalog';

export const metadata = {
  title: 'Your Progress | Product From Scratch',
};

export default function ProgressPage() {
  const tracks = getSkillTracksWithLessons();
  return <ProgressView tracks={tracks} />;
}
