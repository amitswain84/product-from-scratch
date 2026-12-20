import fs from 'node:fs';
import path from 'node:path';
import { loadCurriculum } from './curriculum';

export interface SearchItem {
  id: string;
  slug: string;
  skillId: string;
  skillTitle: string;
  title: string;
  type: 'lesson' | 'case_study' | 'capstone';
  level: string;
  status: 'ready' | 'queued';
  href: string;
}

export function getSearchIndex(): SearchItem[] {
  const curriculum = loadCurriculum();
  const items: SearchItem[] = [];

  for (const course of curriculum.courses) {
    const skillSlug = course.slug || course.id;
    for (const chapter of course.chapters ?? []) {
      for (const lesson of chapter.lessons ?? []) {
        const mdxPath = path.resolve(process.cwd(), lesson.target_path, 'lesson.mdx');
        const isReady = fs.existsSync(mdxPath);
        items.push({
          id: lesson.id,
          slug: lesson.slug,
          skillId: course.id,
          skillTitle: course.title,
          title: lesson.title,
          type: (lesson.type as SearchItem['type']) || 'lesson',
          level: lesson.level || lesson.difficulty || 'beginner',
          status: isReady ? 'ready' : 'queued',
          href: isReady ? `/learn/${skillSlug}/${lesson.slug}` : `/tracks#${course.id}`,
        });
      }
    }
  }

  return items;
}
