import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const ROOT = process.cwd();
const CURRICULUM_DIR = path.join(ROOT, '.ai', 'curriculum');
const TRACKS_PATH = path.join(CURRICULUM_DIR, 'tracks.yaml');
const SKILLS_DIR = path.join(CURRICULUM_DIR, 'skills');
const TEST_LESSONS_PATH = path.join(CURRICULUM_DIR, 'test-lessons.yaml');

function readYamlFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return yaml.load(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    throw new Error(`Invalid YAML in ${path.relative(ROOT, filePath)}: ${err.message}`);
  }
}

export function loadCurriculum() {
  if (!fs.existsSync(TRACKS_PATH)) {
    throw new Error(`Missing modular curriculum tracks file: ${path.relative(ROOT, TRACKS_PATH)}`);
  }

  const tracksData = readYamlFile(TRACKS_PATH);
  if (!tracksData || typeof tracksData !== 'object') {
    throw new Error('.ai/curriculum/tracks.yaml must parse to an object');
  }

  const tracks = Array.isArray(tracksData.career_paths) ? tracksData.career_paths : [];
  const skills = [];

  if (fs.existsSync(SKILLS_DIR)) {
    const skillFiles = fs
      .readdirSync(SKILLS_DIR)
      .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
      .sort();

    for (const file of skillFiles) {
      const fullPath = path.join(SKILLS_DIR, file);
      const skill = readYamlFile(fullPath);
      if (!skill || typeof skill !== 'object' || !skill.id) {
        throw new Error(`Skill file ${path.relative(ROOT, fullPath)} must define an "id"`);
      }
      skills.push({ ...skill, _source_file: fullPath });
    }
  }

  const testCourse = readYamlFile(TEST_LESSONS_PATH);
  const courses = [...skills];
  if (testCourse && typeof testCourse === 'object' && testCourse.id) {
    courses.push({ ...testCourse, _source_file: TEST_LESSONS_PATH });
  }

  const lessons = [];
  const seenIds = new Map();
  const seenSlugs = new Map();
  const skillIds = new Set(skills.map((s) => s.id));

  for (const course of courses) {
    const usedInCareerPaths = tracks
      .filter((t) => Array.isArray(t.skill_ids) && t.skill_ids.includes(course.id))
      .map((t) => t.id);

    for (const chapter of course.chapters ?? []) {
      for (const lesson of chapter.lessons ?? []) {
        if (!lesson.id || !lesson.slug) {
          throw new Error(
            `Lesson missing id or slug in ${path.relative(ROOT, course._source_file || TRACKS_PATH)}`
          );
        }
        if (seenIds.has(lesson.id)) {
          throw new Error(
            `Duplicate lesson ID "${lesson.id}" found in ${path.relative(ROOT, course._source_file)} (already defined in ${path.relative(ROOT, seenIds.get(lesson.id))})`
          );
        }
        if (seenSlugs.has(lesson.slug)) {
          throw new Error(
            `Duplicate lesson slug "${lesson.slug}" found in ${path.relative(ROOT, course._source_file)}`
          );
        }
        seenIds.set(lesson.id, course._source_file);
        seenSlugs.set(lesson.slug, course._source_file);

        const itemType = lesson.type || 'lesson';
        if (!['lesson', 'case_study', 'capstone'].includes(itemType)) {
          throw new Error(
            `Invalid item type "${itemType}" for "${lesson.id}" in ${path.relative(ROOT, course._source_file)}`
          );
        }

        const lessonMdxPath = path.join(ROOT, lesson.target_path || '', 'lesson.mdx');
        const isDone = lesson.status === 'published' || fs.existsSync(lessonMdxPath);

        lessons.push({
          ...lesson,
          type: itemType,
          priority: lesson.priority ?? Number.MAX_SAFE_INTEGER,
          prerequisite_lesson_ids: Array.isArray(lesson.prerequisite_lesson_ids)
            ? lesson.prerequisite_lesson_ids
            : [],
          course_id: course.id,
          course_slug: course.slug,
          course_title: course.title,
          chapter_id: chapter.id,
          chapter_title: chapter.title,
          used_in_career_paths: usedInCareerPaths,
          used_in_skill_paths: skillIds.has(course.id) ? [course.id] : [],
          _source_file: course._source_file,
          _isDone: isDone,
        });
      }
    }
  }

  const lessonIds = new Set(lessons.map((l) => l.id));
  for (const track of tracks) {
    for (const sid of track.skill_ids ?? []) {
      if (!skillIds.has(sid)) {
        throw new Error(`Track "${track.id}" references unknown skill_id "${sid}"`);
      }
    }
    for (const lid of track.lesson_ids ?? []) {
      if (!lessonIds.has(lid)) {
        throw new Error(`Track "${track.id}" references unknown lesson_id "${lid}"`);
      }
    }
  }

  return {
    version: tracksData.version || '1.0',
    tracks,
    career_paths: tracks,
    skills,
    skill_paths: skills,
    courses,
    lessons,
  };
}

export function getLessonById(id) {
  const { lessons } = loadCurriculum();
  return lessons.find((l) => l.id === id) || null;
}

export function getNextQueuedLesson() {
  const { lessons } = loadCurriculum();
  const doneIds = new Set(lessons.filter((l) => l._isDone).map((l) => l.id));

  const eligible = lessons
    .filter(
      (l) =>
        !l.test_only &&
        l.status === 'queued' &&
        !l._isDone &&
        l.prerequisite_lesson_ids.every((pid) => doneIds.has(pid))
    )
    .sort((a, b) => a.priority - b.priority);

  return eligible[0] || null;
}

export function saveLessonStatus(id, updates) {
  const lesson = getLessonById(id);
  if (!lesson || !lesson._source_file) {
    throw new Error(`Cannot update status: lesson "${id}" not found`);
  }

  const doc = readYamlFile(lesson._source_file);
  let updated = false;

  for (const chapter of doc.chapters ?? []) {
    for (const item of chapter.lessons ?? []) {
      if (item.id === id) {
        Object.assign(item, updates);
        updated = true;
      }
    }
  }

  if (!updated) {
    throw new Error(`Lesson "${id}" not found inside ${lesson._source_file}`);
  }

  fs.writeFileSync(lesson._source_file, yaml.dump(doc, { lineWidth: -1 }), 'utf8');
  return lesson._source_file;
}
