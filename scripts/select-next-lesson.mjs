#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const ROOT = process.cwd();
const CURRICULUM_PATH = path.join(ROOT, '.ai', 'curriculum.yaml');

function parseArgs(argv) {
  const args = { id: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--id' && argv[i + 1]) {
      args.id = argv[i + 1];
      i += 1;
    } else if (argv[i].startsWith('--id=')) {
      args.id = argv[i].slice('--id='.length);
    }
  }
  return args;
}

function main() {
  if (!fs.existsSync(CURRICULUM_PATH)) {
    console.error(`Missing ${path.relative(ROOT, CURRICULUM_PATH)}`);
    process.exit(1);
  }

  const curriculum = yaml.load(fs.readFileSync(CURRICULUM_PATH, 'utf8'));
  const careerPaths = Array.isArray(curriculum?.career_paths) ? curriculum.career_paths : [];
  const skillPaths = Array.isArray(curriculum?.skill_paths) ? curriculum.skill_paths : [];
  const courses = Array.isArray(curriculum?.courses) ? curriculum.courses : [];

  const allLessons = [];

  for (const course of courses) {
    const usedInCareerPaths = careerPaths
      .filter((cp) => Array.isArray(cp.course_ids) && cp.course_ids.includes(course.id))
      .map((cp) => cp.id);

    const usedInSkillPaths = skillPaths
      .filter((sp) => Array.isArray(sp.course_ids) && sp.course_ids.includes(course.id))
      .map((sp) => sp.id);

    for (const chapter of course.chapters ?? []) {
      for (const lesson of chapter.lessons ?? []) {
        const lessonMdxPath = path.join(ROOT, lesson.target_path, 'lesson.mdx');
        const isDone = lesson.status === 'published' || fs.existsSync(lessonMdxPath);

        allLessons.push({
          id: lesson.id,
          slug: lesson.slug,
          title: lesson.title,
          difficulty: lesson.difficulty,
          estimated_minutes: lesson.estimated_minutes,
          status: lesson.status,
          priority: lesson.priority ?? Number.MAX_SAFE_INTEGER,
          target_path: lesson.target_path,
          course_id: course.id,
          course_slug: course.slug,
          course_title: course.title,
          chapter_id: chapter.id,
          chapter_title: chapter.title,
          prerequisite_lesson_ids: Array.isArray(lesson.prerequisite_lesson_ids)
            ? lesson.prerequisite_lesson_ids
            : [],
          used_in_career_paths: usedInCareerPaths,
          used_in_skill_paths: usedInSkillPaths,
          _isDone: isDone,
        });
      }
    }
  }

  const doneIds = new Set(allLessons.filter((l) => l._isDone).map((l) => l.id));
  const queuedLessons = allLessons.filter((l) => l.status === 'queued' && !l._isDone);
  const eligibleLessons = queuedLessons
    .filter((l) => l.prerequisite_lesson_ids.every((pid) => doneIds.has(pid)))
    .sort((a, b) => a.priority - b.priority);

  const queueStats = {
    total_lessons: allLessons.length,
    done_count: doneIds.size,
    queued_count: queuedLessons.length,
    eligible_count: eligibleLessons.length,
  };

  const { id: requestedId } = parseArgs(process.argv.slice(2));

  let selected = null;
  if (requestedId) {
    selected = allLessons.find((l) => l.id === requestedId) || null;
    if (!selected) {
      console.log(
        JSON.stringify(
          {
            next_lesson: null,
            reason: `Requested lesson ID "${requestedId}" not found in .ai/curriculum.yaml`,
            queue_stats: queueStats,
          },
          null,
          2
        )
      );
      process.exit(0);
    }
  } else {
    selected = eligibleLessons[0] || null;
  }

  if (!selected) {
    console.log(
      JSON.stringify(
        {
          next_lesson: null,
          reason:
            queuedLessons.length === 0
              ? 'No queued lessons remaining.'
              : 'No queued lessons have all prerequisites satisfied.',
          queue_stats: queueStats,
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  const { _isDone, status, priority, ...nextLesson } = selected;
  console.log(
    JSON.stringify(
      {
        next_lesson: nextLesson,
        queue_stats: queueStats,
      },
      null,
      2
    )
  );
}

main();
