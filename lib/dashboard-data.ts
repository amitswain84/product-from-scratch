import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadCurriculum } from './curriculum';

export interface DashboardTrackSummary {
  id: string;
  code: string;
  slug: string;
  title: string;
  levelRange: string;
  chapterCount: number;
  totalCount: number;
  generatedCount: number;
  caseStudyCount: number;
  capstoneCount: number;
  estimatedHoursLabel: string;
  shortLevel: string;
  nextLessonTitle: string | null;
  href: string;
}

export interface FeaturedLessonSummary {
  id: string;
  slug: string;
  title: string;
  skillCode: string;
  skillTitle: string;
  level: string;
  goal: string;
  estimatedMinutes: number;
  posterUrl: string | null;
  href: string;
}

export interface DashboardData {
  tracks: DashboardTrackSummary[];
  featuredLesson: FeaturedLessonSummary | null;
  totals: {
    trackCount: number;
    totalItems: number;
    generatedCount: number;
    caseStudyCount: number;
    capstoneCount: number;
    cheatsheetCount: number;
  };
}

function getCacheBustedPoster(slug: string): string | null {
  for (const ext of ['png', 'webp', 'jpg', 'svg']) {
    const file = path.join(process.cwd(), 'public', 'diagrams', `${slug}.${ext}`);
    if (fs.existsSync(file)) {
      const hash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(file))
        .digest('hex')
        .slice(0, 8);
      return `/diagrams/${slug}.${ext}?v=${hash}`;
    }
  }
  return null;
}

export function getDashboardData(): DashboardData {
  const curriculum = loadCurriculum();
  const tracks: DashboardTrackSummary[] = [];
  let featuredLesson: FeaturedLessonSummary | null = null;

  let totalItems = 0;
  let generatedCount = 0;
  let caseStudyCount = 0;
  let capstoneCount = 0;
  let cheatsheetCount = 0;

  const skillCourses = curriculum.courses.filter(
    (c) => /^s[1-4]-/i.test(c.id) || (c.chapters && c.chapters.length > 0 && /^s\d+-/i.test(c.id))
  );

  skillCourses.forEach((course, idx) => {
    const codeMatch = course.id.match(/^s(\d+)/i);
    const code = codeMatch ? `S${codeMatch[1]}` : `S${idx + 1}`;
    const skillSlug = course.slug || course.id;

    let trackTotal = 0;
    let trackGenerated = 0;
    let trackCaseStudies = 0;
    let trackCapstones = 0;
    let trackMinutes = 0;
    let nextLessonTitle: string | null = null;

    for (const ch of course.chapters ?? []) {
      for (const lesson of ch.lessons ?? []) {
        const dir = path.resolve(process.cwd(), lesson.target_path);
        const isGenerated = fs.existsSync(path.join(dir, 'lesson.mdx'));
        const itemType = lesson.type || 'lesson';

        trackTotal += 1;
        totalItems += 1;
        trackMinutes += lesson.estimated_minutes || 6;

        if (itemType === 'case_study') {
          trackCaseStudies += 1;
          caseStudyCount += 1;
        } else if (itemType === 'capstone') {
          trackCapstones += 1;
          capstoneCount += 1;
        }

        if (isGenerated) {
          trackGenerated += 1;
          generatedCount += 1;
          if (!nextLessonTitle) {
            nextLessonTitle = lesson.title;
          }
          if (
            fs.existsSync(path.join(dir, 'cheatsheet.md')) ||
            fs.existsSync(path.join(dir, 'artifact.md'))
          ) {
            cheatsheetCount += 1;
          }
          if (!featuredLesson) {
            featuredLesson = {
              id: lesson.id,
              slug: lesson.slug,
              title: lesson.title,
              skillCode: code,
              skillTitle: course.title,
              level: lesson.level || lesson.difficulty || 'foundation',
              goal: lesson.goal || '',
              estimatedMinutes: lesson.estimated_minutes || 6,
              posterUrl: getCacheBustedPoster(lesson.slug),
              href: `/learn/${skillSlug}/${lesson.slug}`,
            };
          }
        }
      }
    }

    const rawHours = Math.max(1, Math.round((trackMinutes / 60) * 2) / 2);
    const estimatedHoursLabel = `~${rawHours}h`;
    const rawLevel = (course.level_range || '').replace(/->/g, '→').trim();
    const shortLevel = /beginner/i.test(rawLevel) && !/intermediate/i.test(rawLevel)
      ? 'Beginner'
      : /advanced|expert/i.test(rawLevel)
        ? 'Advanced'
        : 'Intermediate';

    tracks.push({
      id: course.id,
      code,
      slug: skillSlug,
      title: course.title,
      levelRange: course.level_range || 'Structured Track',
      chapterCount: (course.chapters ?? []).length,
      totalCount: trackTotal,
      generatedCount: trackGenerated,
      caseStudyCount: trackCaseStudies,
      capstoneCount: trackCapstones,
      estimatedHoursLabel,
      shortLevel,
      nextLessonTitle,
      href: `/tracks/${skillSlug}`,
    });
  });

  return {
    tracks,
    featuredLesson,
    totals: {
      trackCount: tracks.length,
      totalItems,
      generatedCount,
      caseStudyCount,
      capstoneCount,
      cheatsheetCount,
    },
  };
}
