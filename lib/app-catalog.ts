import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { loadCurriculum } from './curriculum';

export type CatalogItemType = 'lesson' | 'case_study' | 'capstone';

export interface CatalogLessonItem {
  id: string;
  slug: string;
  skillId: string;
  skillSlug: string;
  skillTitle: string;
  chapterId: string;
  chapterTitle: string;
  title: string;
  type: CatalogItemType;
  level: string;
  goal: string;
  estimatedMinutes: number;
  isGenerated: boolean;
  href: string;
}

export interface CatalogChapter {
  id: string;
  title: string;
  items: CatalogLessonItem[];
}

export interface CatalogSkillTrack {
  id: string;
  code: string;
  slug: string;
  title: string;
  levelRange: string;
  chapters: CatalogChapter[];
  totalItems: number;
  generatedItems: number;
  caseStudyCount: number;
  capstoneCount: number;
}

export interface GeneratedCheatsheetItem {
  lessonId: string;
  slug: string;
  skillId: string;
  skillTitle: string;
  title: string;
  hasCheatsheet: boolean;
  hasArtifact: boolean;
  cheatsheetMarkdown?: string;
  artifactMarkdown?: string;
  lessonHref: string;
}

function extractTrackCode(skillId: string, index: number): string {
  const m = skillId.match(/^s(\d+)/i);
  return m ? `S${m[1]}` : `S${index + 1}`;
}

export function getSkillTracksWithLessons(): CatalogSkillTrack[] {
  const curriculum = loadCurriculum();
  const skillCourses = curriculum.courses.filter((c) => /^s\d+-/i.test(c.id));

  return skillCourses.map((course, idx) => {
    const skillSlug = course.slug || course.id;
    let totalItems = 0;
    let generatedItems = 0;
    let caseStudyCount = 0;
    let capstoneCount = 0;

    const chapters: CatalogChapter[] = (course.chapters ?? []).map((ch) => {
      const items: CatalogLessonItem[] = (ch.lessons ?? []).map((lesson) => {
        const mdxPath = path.resolve(process.cwd(), lesson.target_path, 'lesson.mdx');
        const isGenerated = fs.existsSync(mdxPath);
        const type: CatalogItemType = (lesson.type as CatalogItemType) || 'lesson';

        totalItems += 1;
        if (isGenerated) generatedItems += 1;
        if (type === 'case_study') caseStudyCount += 1;
        if (type === 'capstone') capstoneCount += 1;

        return {
          id: lesson.id,
          slug: lesson.slug,
          skillId: course.id,
          skillSlug,
          skillTitle: course.title,
          chapterId: ch.id,
          chapterTitle: ch.title,
          title: lesson.title,
          type,
          level: lesson.level || lesson.difficulty || 'foundation',
          goal: lesson.goal || '',
          estimatedMinutes: lesson.estimated_minutes || 5,
          isGenerated,
          href: `/learn/${skillSlug}/${lesson.slug}`,
        };
      });

      return {
        id: ch.id,
        title: ch.title,
        items,
      };
    });

    return {
      id: course.id,
      code: extractTrackCode(course.id, idx),
      slug: skillSlug,
      title: course.title,
      levelRange: course.level_range || 'Structured Track',
      chapters,
      totalItems,
      generatedItems,
      caseStudyCount,
      capstoneCount,
    };
  });
}

export function getGeneratedCheatsheets(): GeneratedCheatsheetItem[] {
  const curriculum = loadCurriculum();
  const items: GeneratedCheatsheetItem[] = [];

  for (const course of curriculum.courses) {
    const skillSlug = course.slug || course.id;
    for (const chapter of course.chapters ?? []) {
      for (const lesson of chapter.lessons ?? []) {
        const dir = path.resolve(process.cwd(), lesson.target_path);
        const mdxPath = path.join(dir, 'lesson.mdx');
        if (!fs.existsSync(mdxPath)) continue;

        const cheatsheetPath = path.join(dir, 'cheatsheet.md');
        const artifactPath = path.join(dir, 'artifact.md');

        const cheatsheetMarkdown = fs.existsSync(cheatsheetPath)
          ? fs.readFileSync(cheatsheetPath, 'utf8').trim()
          : undefined;
        const artifactRaw = fs.existsSync(artifactPath)
          ? fs.readFileSync(artifactPath, 'utf8').trim()
          : undefined;
        const artifactMarkdown = artifactRaw ? matter(artifactRaw).content.trim() : undefined;

        if (!cheatsheetMarkdown && !artifactMarkdown) continue;

        items.push({
          lessonId: lesson.id,
          slug: lesson.slug,
          skillId: course.id,
          skillTitle: course.title,
          title: lesson.title,
          hasCheatsheet: Boolean(cheatsheetMarkdown),
          hasArtifact: Boolean(artifactMarkdown),
          cheatsheetMarkdown,
          artifactMarkdown,
          lessonHref: `/learn/${skillSlug}/${lesson.slug}`,
        });
      }
    }
  }

  return items;
}
