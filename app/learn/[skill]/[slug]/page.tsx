import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LessonPlayer } from '@/components/player/LessonPlayer';
import { loadCurriculum } from '@/lib/curriculum';
import { parseLessonToSteps, type LessonItemType } from '@/lib/lesson-steps';

interface LearnPageParams {
  skill: string;
  slug: string;
}

function findLessonEntry(skillParam: string, slugParam: string) {
  const curriculum = loadCurriculum();
  for (const course of curriculum.courses) {
    if (course.slug !== skillParam && course.id !== skillParam) continue;
    for (const chapter of course.chapters ?? []) {
      for (const lesson of chapter.lessons ?? []) {
        if (lesson.slug === slugParam || lesson.id === slugParam) {
          return { course, chapter, lesson };
        }
      }
    }
  }
  return null;
}

export async function generateStaticParams(): Promise<LearnPageParams[]> {
  const curriculum = loadCurriculum();
  const params: LearnPageParams[] = [];

  for (const course of curriculum.courses) {
    const skillKey = course.slug || course.id;
    for (const chapter of course.chapters ?? []) {
      for (const lesson of chapter.lessons ?? []) {
        const mdxPath = path.resolve(process.cwd(), lesson.target_path, 'lesson.mdx');
        if (fs.existsSync(mdxPath)) {
          params.push({ skill: skillKey, slug: lesson.slug });
        }
      }
    }
  }

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LearnPageParams>;
}): Promise<Metadata> {
  const { skill, slug } = await params;
  const match = findLessonEntry(skill, slug);
  if (!match) {
    return { title: 'Lesson Not Found | Product From Scratch' };
  }

  const mdxPath = path.resolve(process.cwd(), match.lesson.target_path, 'lesson.mdx');
  if (!fs.existsSync(mdxPath)) {
    return { title: 'Lesson Not Found | Product From Scratch' };
  }

  const deck = parseLessonToSteps(match.lesson.target_path, {
    id: match.lesson.id,
    slug: match.lesson.slug,
    skillId: match.course.id,
    title: match.lesson.title,
    itemType: (match.lesson.type as LessonItemType) || 'lesson',
    level: match.lesson.level || match.lesson.difficulty,
    goal: match.lesson.goal,
  });

  return {
    title: `${deck.title} | Product From Scratch`,
    description: match.lesson.goal || undefined,
  };
}

export default async function LearnLessonPage({
  params,
}: {
  params: Promise<LearnPageParams>;
}) {
  const { skill, slug } = await params;
  const match = findLessonEntry(skill, slug);
  if (!match) {
    notFound();
  }

  const mdxPath = path.resolve(process.cwd(), match.lesson.target_path, 'lesson.mdx');
  if (!fs.existsSync(mdxPath)) {
    notFound();
  }

  const deck = parseLessonToSteps(match.lesson.target_path, {
    id: match.lesson.id,
    slug: match.lesson.slug,
    skillId: match.course.id,
    title: match.lesson.title,
    itemType: (match.lesson.type as LessonItemType) || 'lesson',
    level: match.lesson.level || match.lesson.difficulty,
    goal: match.lesson.goal,
  });

  return <LessonPlayer deck={deck} backHref="/courses" />;
}
