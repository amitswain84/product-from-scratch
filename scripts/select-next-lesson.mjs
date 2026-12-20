#!/usr/bin/env node
import { getLessonById, getNextQueuedLesson, loadCurriculum } from './lib/curriculum-loader.mjs';

function parseArgs(argv) {
  const args = { id: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--id' && argv[i + 1]) {
      args.id = argv[++i];
    } else if (argv[i].startsWith('--id=')) {
      args.id = argv[i].slice('--id='.length);
    }
  }
  return args;
}

function sanitizeLesson(lesson) {
  if (!lesson) return null;
  const { _isDone, _source_file, status, priority, ...clean } = lesson;
  return clean;
}

function main() {
  const curriculum = loadCurriculum();
  const { lessons } = curriculum;

  const doneCount = lessons.filter((l) => l._isDone).length;
  const queuedLessons = lessons.filter((l) => !l.test_only && l.status === 'queued' && !l._isDone);
  const doneIds = new Set(lessons.filter((l) => l._isDone).map((l) => l.id));
  const eligibleCount = queuedLessons.filter((l) =>
    l.prerequisite_lesson_ids.every((pid) => doneIds.has(pid))
  ).length;

  const queueStats = {
    total_lessons: lessons.length,
    done_count: doneCount,
    queued_count: queuedLessons.length,
    eligible_count: eligibleCount,
  };

  const { id: requestedId } = parseArgs(process.argv.slice(2));
  const selected = requestedId ? getLessonById(requestedId) : getNextQueuedLesson();

  if (!selected) {
    console.log(
      JSON.stringify(
        {
          next_lesson: null,
          reason: requestedId
            ? `Requested lesson ID "${requestedId}" not found in .ai/curriculum/`
            : queuedLessons.length === 0
              ? 'No queued production lessons remaining.'
              : 'No queued lessons have all prerequisites satisfied.',
          queue_stats: queueStats,
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  console.log(
    JSON.stringify(
      {
        next_lesson: sanitizeLesson(selected),
        queue_stats: queueStats,
      },
      null,
      2
    )
  );
}

main();
