import fs from 'node:fs';
import path from 'node:path';
import { loadCurriculum } from './curriculum';
import { getDashboardData, type DashboardTrackSummary } from './dashboard-data';

export type TrackItemType = 'lesson' | 'case_study' | 'capstone';

export interface TrackMilestoneItem {
  id: string;
  slug: string;
  title: string;
  type: TrackItemType;
  level: string;
  estimatedMinutes: number;
  goal: string;
  isLive: boolean;
  skillSlug: string;
  skillTitle: string;
  chapterTitle: string;
  href: string;
}

export interface TrackPathLesson {
  id: string;
  slug: string;
  title: string;
  type: TrackItemType;
  level: string;
  estimatedMinutes: number;
  goal: string;
  isLive: boolean;
  href: string | null;
}

export interface TrackPathChapter {
  id: string;
  number: number;
  title: string;
  lessons: TrackPathLesson[];
}

export interface TrackPathDetail {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  shortLevel: string;
  estimatedHoursLabel: string;
  totalCount: number;
  generatedCount: number;
  caseStudyCount: number;
  capstoneCount: number;
  firstLiveHref: string | null;
  chapters: TrackPathChapter[];
}

const TRACK_DISPLAY_TITLES: Record<string, string> = {
  foundations: 'Foundations & Discovery',
  strategy: 'Strategy & Prioritization',
  'data-analytics': 'Data & Experimentation',
  'execution-design': 'Execution & Design Sense',
};

const TRACK_SUBTITLES: Record<string, string> = {
  foundations: 'Problem framing, discovery, and outcome ownership',
  strategy: 'Vision, roadmaps, and high-leverage product bets',
  'data-analytics': 'Metric trees, funnels, retention, and A/B tests',
  'execution-design': 'Crisp specs, delivery cadence, and UX craft',
};

function formatLevelLabel(levelRange?: string): string {
  const raw = (levelRange || '').replace(/->/g, '→').trim();
  if (/beginner/i.test(raw) && !/intermediate/i.test(raw)) return 'Beginner';
  if (/advanced|expert/i.test(raw)) return 'Advanced';
  return 'Intermediate';
}

export function getTracksDirectoryData(): {
  tracks: DashboardTrackSummary[];
  milestones: TrackMilestoneItem[];
} {
  const { tracks } = getDashboardData();
  const curriculum = loadCurriculum();
  const milestones: TrackMilestoneItem[] = [];

  const skillCourses = curriculum.courses.filter((c) => /^s\d+-/i.test(c.id));

  for (const course of skillCourses) {
    const skillSlug = course.slug || course.id;
    const skillTitle = TRACK_DISPLAY_TITLES[skillSlug] || course.title;

    for (const ch of course.chapters ?? []) {
      for (const lesson of ch.lessons ?? []) {
        const itemType: TrackItemType =
          lesson.type === 'case_study' || lesson.type === 'capstone' ? lesson.type : 'lesson';
        if (itemType === 'lesson') continue;

        const dir = path.resolve(process.cwd(), lesson.target_path);
        const isLive = fs.existsSync(path.join(dir, 'lesson.mdx'));

        milestones.push({
          id: lesson.id,
          slug: lesson.slug,
          title: lesson.title,
          type: itemType,
          level: lesson.level || 'foundation',
          estimatedMinutes: lesson.estimated_minutes || 8,
          goal: lesson.goal || '',
          isLive,
          skillSlug,
          skillTitle,
          chapterTitle: ch.title,
          href: isLive ? `/learn/${skillSlug}/${lesson.slug}` : `/tracks/${skillSlug}`,
        });
      }
    }
  }

  return { tracks, milestones };
}

export function getAllTrackRouteParams(): Array<{ skill: string }> {
  const curriculum = loadCurriculum();
  const skillCourses = curriculum.courses.filter((c) => /^s\d+-/i.test(c.id));
  const params: Array<{ skill: string }> = [];
  const seen = new Set<string>();

  for (const course of skillCourses) {
    const slug = course.slug || course.id;
    if (!seen.has(slug)) {
      seen.add(slug);
      params.push({ skill: slug });
    }
    const codeMatch = course.id.match(/^(s\d+)-/i);
    if (codeMatch) {
      const shortAlias = codeMatch[1].toLowerCase();
      if (!seen.has(shortAlias)) {
        seen.add(shortAlias);
        params.push({ skill: shortAlias });
      }
    }
  }

  return params;
}

export function getTrackPathDetail(skillParam: string): TrackPathDetail | null {
  const normalized = skillParam.trim().toLowerCase();
  const curriculum = loadCurriculum();
  const skillCourses = curriculum.courses.filter((c) => /^s\d+-/i.test(c.id));

  const course = skillCourses.find((c) => {
    const slug = (c.slug || '').toLowerCase();
    const id = c.id.toLowerCase();
    const shortMatch = id.match(/^(s\d+)-/i);
    const shortCode = shortMatch ? shortMatch[1].toLowerCase() : '';
    return slug === normalized || id === normalized || shortCode === normalized;
  });

  if (!course) return null;

  const skillSlug = course.slug || course.id;
  const title = TRACK_DISPLAY_TITLES[skillSlug] || course.title;
  const subtitle = TRACK_SUBTITLES[skillSlug] || 'Structured product management track';

  let totalCount = 0;
  let generatedCount = 0;
  let caseStudyCount = 0;
  let capstoneCount = 0;
  let totalMinutes = 0;
  let firstLiveHref: string | null = null;

  const chapters: TrackPathChapter[] = (course.chapters ?? []).map((ch, idx) => {
    const lessons: TrackPathLesson[] = (ch.lessons ?? []).map((lesson) => {
      const dir = path.resolve(process.cwd(), lesson.target_path);
      const isLive = fs.existsSync(path.join(dir, 'lesson.mdx'));
      const itemType: TrackItemType =
        lesson.type === 'case_study' || lesson.type === 'capstone' ? lesson.type : 'lesson';
      const estimatedMinutes = lesson.estimated_minutes || 6;

      totalCount += 1;
      totalMinutes += estimatedMinutes;
      if (itemType === 'case_study') caseStudyCount += 1;
      if (itemType === 'capstone') capstoneCount += 1;

      const href = isLive ? `/learn/${skillSlug}/${lesson.slug}` : null;
      if (isLive) {
        generatedCount += 1;
        if (!firstLiveHref && href) {
          firstLiveHref = href;
        }
      }

      return {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        type: itemType,
        level: lesson.level || lesson.difficulty || 'foundation',
        estimatedMinutes,
        goal: lesson.goal || '',
        isLive,
        href,
      };
    });

    return {
      id: ch.id,
      number: idx + 1,
      title: ch.title,
      lessons,
    };
  });

  const rawHours = Math.max(1, Math.round((totalMinutes / 60) * 2) / 2);

  return {
    id: course.id,
    slug: skillSlug,
    title,
    subtitle,
    shortLevel: formatLevelLabel(course.level_range),
    estimatedHoursLabel: `~${rawHours}h`,
    totalCount,
    generatedCount,
    caseStudyCount,
    capstoneCount,
    firstLiveHref,
    chapters,
  };
}
