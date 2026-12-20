import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as yaml from 'js-yaml';

const ROOT = process.cwd();
const CURRICULUM_DIR = path.join(ROOT, '.ai', 'curriculum');
const TRACKS_PATH = path.join(CURRICULUM_DIR, 'tracks.yaml');
const SKILLS_DIR = path.join(CURRICULUM_DIR, 'skills');
const TEST_LESSONS_PATH = path.join(CURRICULUM_DIR, 'test-lessons.yaml');

export interface CurriculumLesson {
  id: string;
  slug: string;
  title: string;
  type?: 'lesson' | 'case_study' | 'capstone';
  level?: string;
  goal?: string;
  difficulty: 'beginner' | 'practitioner' | 'staff';
  estimated_minutes: number;
  status: string;
  priority: number;
  prerequisite_lesson_ids: string[];
  target_path: string;
}

export interface CurriculumChapter {
  id: string;
  title: string;
  lessons: CurriculumLesson[];
}

export interface CurriculumCourse {
  id: string;
  slug: string;
  title: string;
  level_range?: string;
  role_tags: string[];
  chapters: CurriculumChapter[];
}

export interface CurriculumPath {
  id: string;
  title: string;
  skill_path_ids?: string[];
  course_ids: string[];
  capstone_id?: string;
}

export interface CurriculumData {
  version: string;
  career_paths: CurriculumPath[];
  skill_paths: CurriculumPath[];
  courses: CurriculumCourse[];
  case_studies?: Array<{ id: string; title: string; status: string }>;
  capstones?: Array<{ id: string; title: string; status: string }>;
}

export interface SimConfigData {
  lesson_id: string;
  mode: 'step-flow' | 'scrolly-stack';
  title: string;
  metrics: Array<{ id: string; label: string; unit: string }>;
  nodes: Array<{ id: string; label: string; type: string; x?: number; y?: number }>;
  edges: Array<{ id?: string; from: string; to: string; label: string }>;
  steps: Array<{
    step_number: number;
    title: string;
    explanation: string;
    active_node_ids: string[];
    active_edge_ids: string[];
    metric_values: Record<string, number | string>;
  }>;
}

export interface QuizOption {
  id: string;
  text: string;
  is_correct: boolean;
  tempting_wrong_reason: string | null;
}

export interface QuizQuestion {
  id: string;
  scenario: string;
  prompt: string;
  options: QuizOption[];
}

export interface QuizData {
  id: string;
  scope: 'lesson' | 'chapter' | 'course_exam';
  target_id: string;
  questions: QuizQuestion[];
}

export interface CriticReportData {
  lesson_id: string;
  critic_model: string;
  total_score: number;
  breakdown: {
    hook_clarity: number;
    accuracy_depth: number;
    voice_micro_learning: number;
    quiz_diagram_artifact: number;
    schema_compliance: number;
  };
  verdict: 'PASS' | 'FAIL';
  actionable_fixes: string[];
}

export interface AssetPlanData {
  include_sim: boolean;
  include_quiz: boolean;
  include_cheatsheet: boolean;
  include_artifact: boolean;
  visual_type: 'reactflow' | 'editorial' | 'napkin' | 'poster' | 'none';
  visual_reason?: string;
  visual_prompt?: string;
  visual_asset?: string | null;
}

export interface LessonBundleAssets {
  simConfig: SimConfigData | null;
  quiz: QuizData | null;
  cheatsheet: string | null;
  artifact: string | null;
  caseStudy: string | null;
  capstone: string | null;
  criticReport: CriticReportData | null;
  assetPlan: AssetPlanData | null;
  diagramUrl: string | null;
}

function readJsonSafe<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

function readTextSafe(filePath: string): string | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

export function loadCurriculum(): CurriculumData {
  if (!fs.existsSync(TRACKS_PATH)) {
    return {
      version: '0.0',
      career_paths: [],
      skill_paths: [],
      courses: [],
    };
  }

  const tracksData = yaml.load(fs.readFileSync(TRACKS_PATH, 'utf8')) as {
    version?: string;
    career_paths?: CurriculumPath[];
  };

  const skills: CurriculumCourse[] = [];
  if (fs.existsSync(SKILLS_DIR)) {
    const files = fs
      .readdirSync(SKILLS_DIR)
      .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
      .sort();
    for (const file of files) {
      const skill = yaml.load(
        fs.readFileSync(path.join(SKILLS_DIR, file), 'utf8')
      ) as CurriculumCourse;
      if (skill?.id) skills.push(skill);
    }
  }

  const courses: CurriculumCourse[] = [...skills];
  if (fs.existsSync(TEST_LESSONS_PATH)) {
    const testCourse = yaml.load(
      fs.readFileSync(TEST_LESSONS_PATH, 'utf8')
    ) as CurriculumCourse;
    if (testCourse?.id) courses.push(testCourse);
  }

  return {
    version: tracksData?.version || '1.0',
    career_paths: tracksData?.career_paths ?? [],
    skill_paths: skills.map((s) => ({
      id: s.id,
      title: s.title,
      course_ids: [s.id],
    })),
    courses,
  };
}

export interface AdjacentLesson {
  id: string;
  slug: string;
  title: string;
  href: string;
  isLive: boolean;
}

export function getAdjacentLessons(lessonId: string): {
  previous: AdjacentLesson | null;
  next: AdjacentLesson | null;
} {
  const curriculum = loadCurriculum();
  const flat: AdjacentLesson[] = [];

  for (const course of curriculum.courses ?? []) {
    for (const chapter of course.chapters ?? []) {
      for (const lesson of chapter.lessons ?? []) {
        const isLive = fs.existsSync(path.join(ROOT, lesson.target_path, 'lesson.mdx'));
        flat.push({
          id: lesson.id,
          slug: lesson.slug,
          title: lesson.title,
          href: `/courses/${course.slug}/${chapter.id}/${lesson.slug}`,
          isLive,
        });
      }
    }
  }

  const idx = flat.findIndex((l) => l.id === lessonId);
  if (idx === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: idx > 0 ? flat[idx - 1] : null,
    next: idx + 1 < flat.length ? flat[idx + 1] : null,
  };
}

export function loadLessonAssets(targetPath: string, lessonSlug?: string): LessonBundleAssets {
  const absDir = path.resolve(ROOT, targetPath);
  const slug = lessonSlug || path.basename(absDir);
  const diagramCandidates = ['png', 'webp', 'jpg', 'svg'];
  let diagramUrl: string | null = null;
  for (const ext of diagramCandidates) {
    const candidatePath = path.join(ROOT, 'public', 'diagrams', `${slug}.${ext}`);
    if (fs.existsSync(candidatePath)) {
      const hash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(candidatePath))
        .digest('hex')
        .slice(0, 8);
      diagramUrl = `/diagrams/${slug}.${ext}?v=${hash}`;
      break;
    }
  }

  return {
    simConfig: readJsonSafe<SimConfigData>(path.join(absDir, 'sim-config.json')),
    quiz: readJsonSafe<QuizData>(path.join(absDir, 'quiz.json')),
    cheatsheet: readTextSafe(path.join(absDir, 'cheatsheet.md')),
    artifact: readTextSafe(path.join(absDir, 'artifact.md')),
    caseStudy: readTextSafe(path.join(absDir, 'case-study.md')),
    capstone: readTextSafe(path.join(absDir, 'capstone.md')),
    criticReport: readJsonSafe<CriticReportData>(path.join(absDir, 'critic-report.json')),
    assetPlan: readJsonSafe<AssetPlanData>(path.join(absDir, 'asset-plan.json')),
    diagramUrl,
  };
}
