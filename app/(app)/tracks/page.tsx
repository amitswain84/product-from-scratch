import { TracksView } from '@/components/app/TracksView';
import { getSkillTracksWithLessons } from '@/lib/app-catalog';

export const metadata = {
  title: 'Skill Tracks | Product From Scratch',
};

export default function TracksPage() {
  const tracks = getSkillTracksWithLessons();
  return <TracksView tracks={tracks} />;
}
