import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { QuizQuestion, SimConfigData } from './curriculum';

export type LessonItemType = 'lesson' | 'case_study' | 'capstone';

export interface HookStep {
  id: string;
  type: 'hook';
  title: string;
  subtitle?: string;
  goal?: string;
  imageUrl?: string;
  introMarkdown: string;
}

export interface ConceptStep {
  id: string;
  type: 'concept';
  title: string;
  tabLabel: string;
  markdown: string;
}

export interface LabStep {
  id: string;
  type: 'lab';
  title: string;
  simConfig: SimConfigData;
}

export interface CaseStudyStep {
  id: string;
  type: 'case_study';
  title: string;
  markdown: string;
}

export interface CapstoneStep {
  id: string;
  type: 'capstone';
  title: string;
  markdown: string;
}

export interface QuizStep {
  id: string;
  type: 'quiz';
  title: string;
  questionIndex: number;
  totalQuestions: number;
  question: QuizQuestion;
}

export interface WrapUpStep {
  id: string;
  type: 'wrap_up';
  title: string;
  cheatsheetMarkdown?: string;
  artifactMarkdown?: string;
  keyTakeaway?: string;
}

export type LessonStep =
  | HookStep
  | ConceptStep
  | LabStep
  | CaseStudyStep
  | CapstoneStep
  | QuizStep
  | WrapUpStep;

export interface ParsedLessonDeck {
  id: string;
  slug: string;
  skillId: string;
  title: string;
  itemType: LessonItemType;
  level: string;
  totalSteps: number;
  estimatedMinutes: number;
  steps: LessonStep[];
}

export interface LessonParserMeta {
  id?: string;
  slug?: string;
  skillId?: string;
  title?: string;
  itemType?: LessonItemType;
  level?: string;
  goal?: string;
}

function deriveShortTabLabel(rawTitle: string, usedLabels: Set<string>): string {
  const cleaned = rawTitle
    .replace(/^(?:Step\s*\d+\s*[:.-]?\s*|\d+\.\s*)/i, '')
    .replace(/^(?:The|A|An)\s+/i, '')
    .trim();

  let label = '';
  if (cleaned.includes(':')) {
    label = cleaned.split(':')[0].trim();
    label = label.replace(/^(?:The|A|An)\s+/i, '').trim();
  } else {
    const words = cleaned.split(/\s+/).filter(Boolean);
    const picked: string[] = [];
    for (const w of words) {
      if (picked.length >= 3) break;
      const candidate = [...picked, w].join(' ');
      if (candidate.length > 22 && picked.length >= 1) break;
      picked.push(w);
    }
    label = picked
      .join(' ')
      .replace(/[.,;!?:-]+$/, '')
      .replace(/\s+(?:and|or|for|of|to|in|on|with)$/i, '')
      .trim();
  }

  if (!label) {
    label = 'Concept';
  }

  let candidate = label;
  let suffix = 2;
  while (usedLabels.has(candidate)) {
    candidate = `${label} ${suffix}`;
    suffix += 1;
  }
  usedLabels.add(candidate);
  return candidate;
}

function stripMdxWrappers(raw: string): string {
  let out = raw.replace(/\r\n/g, '\n');

  // Convert <Tab value="...">...</Tab> to crisp bold sub-blocks
  out = out.replace(/<Tab\s+value=["']([^"']+)["'][^>]*>\s*([\s\S]*?)\s*<\/Tab>/gi, (_m, val, inner) => {
    const body = String(inner).trim();
    return body ? `\n**${val}:**\n${body}\n` : '';
  });

  // Convert <Callout ...>...</Callout> to blockquotes
  out = out.replace(/<Callout[^>]*>\s*([\s\S]*?)\s*<\/Callout>/gi, (_m, inner) => {
    const lines = String(inner)
      .trim()
      .split('\n')
      .map((l) => (l.trim() ? `> ${l.trim()}` : '>'));
    return `\n${lines.join('\n')}\n`;
  });

  // Convert <Step>...</Step> to numbered/bulleted list items
  let stepCounter = 0;
  out = out.replace(/<Steps[^>]*>/gi, () => {
    stepCounter = 0;
    return '\n';
  });
  out = out.replace(/<Step[^>]*>\s*([\s\S]*?)\s*<\/Step>/gi, (_m, inner) => {
    stepCounter += 1;
    return `${stepCounter}. ${String(inner).trim()}\n`;
  });

  // Strip remaining container/self-closing JSX tags (<Tabs>, </Tabs>, </Steps>, <ImageZoom ... />, etc.)
  out = out.replace(/<\/?(?:Tabs|Tab|Steps|Step|Accordions|Accordion|Cards|Card|Callout|ImageZoom)[^>]*\/?>/gi, '');

  // Collapse excessive blank lines
  return out.replace(/\n{3,}/g, '\n\n').trim();
}

function resolveCacheBustedImageUrl(absDir: string, slug: string, rootDir: string): string | undefined {
  let candidateRelPath: string | null = null;
  const assetPlanPath = path.join(absDir, 'asset-plan.json');
  if (fs.existsSync(assetPlanPath)) {
    try {
      const plan = JSON.parse(fs.readFileSync(assetPlanPath, 'utf8'));
      const rawPath = plan?.assets?.visual?.path || plan?.visual_asset;
      if (typeof rawPath === 'string' && rawPath.trim()) {
        candidateRelPath = rawPath.split('?')[0].replace(/^\/+/, '');
      }
    } catch {
      // ignore invalid asset-plan.json
    }
  }

  const candidates = candidateRelPath
    ? [candidateRelPath]
    : ['png', 'webp', 'jpg', 'svg'].map((ext) => `diagrams/${slug}.${ext}`);

  for (const rel of candidates) {
    const publicFile = path.join(rootDir, 'public', rel);
    if (fs.existsSync(publicFile)) {
      const hash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(publicFile))
        .digest('hex')
        .slice(0, 8);
      const normalizedRel = rel.replace(/\\/g, '/').replace(/^\/+/, '');
      return `/${normalizedRel}?v=${hash}`;
    }
  }

  return undefined;
}

function readTextIfExists(filePath: string): string | undefined {
  if (!fs.existsSync(filePath)) return undefined;
  const text = fs.readFileSync(filePath, 'utf8').trim();
  return text || undefined;
}

function readJsonIfExists<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

export function parseLessonToSteps(
  lessonDir: string,
  meta: LessonParserMeta = {}
): ParsedLessonDeck {
  const rootDir = process.cwd();
  const absDir = path.isAbsolute(lessonDir) ? lessonDir : path.resolve(rootDir, lessonDir);
  const mdxPath = path.join(absDir, 'lesson.mdx');

  if (!fs.existsSync(mdxPath)) {
    throw new Error(`Missing lesson.mdx in ${absDir}`);
  }

  const parsedMdx = matter(fs.readFileSync(mdxPath, 'utf8'));
  const fm = parsedMdx.data as Record<string, unknown>;

  const slug = String(meta.slug || fm.slug || path.basename(absDir));
  const id = String(meta.id || fm.id || slug);
  const skillId = String(meta.skillId || fm.course_id || '');
  const title = String(meta.title || fm.title || slug);
  const subtitle = typeof fm.summary === 'string' ? fm.summary : undefined;
  const level = String(meta.level || fm.difficulty || 'beginner');

  const hasCaseStudyFile = fs.existsSync(path.join(absDir, 'case-study.md'));
  const hasCapstoneFile = fs.existsSync(path.join(absDir, 'capstone.md'));
  const itemType: LessonItemType =
    meta.itemType ||
    (hasCapstoneFile ? 'capstone' : hasCaseStudyFile ? 'case_study' : 'lesson');

  const rawBody = parsedMdx.content.replace(/\r\n/g, '\n').trim();
  const lines = rawBody.split('\n');

  const introLines: string[] = [];
  const sections: Array<{ heading: string; lines: string[] }> = [];
  let currentSection: { heading: string; lines: string[] } | null = null;

  for (const line of lines) {
    const h2Match = line.match(/^##\s+(.+?)\s*$/);
    if (h2Match) {
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = { heading: h2Match[1].trim(), lines: [] };
    } else if (currentSection) {
      currentSection.lines.push(line);
    } else {
      introLines.push(line);
    }
  }
  if (currentSection) {
    sections.push(currentSection);
  }

  const steps: LessonStep[] = [];
  const imageUrl = resolveCacheBustedImageUrl(absDir, slug, rootDir);
  const cleanedIntro = stripMdxWrappers(introLines.join('\n'));
  const introMarkdown = cleanedIntro || subtitle || '';

  steps.push({
    id: `${id}-hook`,
    type: 'hook',
    title,
    ...(subtitle ? { subtitle } : {}),
    ...(meta.goal ? { goal: meta.goal } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    introMarkdown,
  });

  const usedLabels = new Set<string>();
  sections.forEach((sec, idx) => {
    const markdown = stripMdxWrappers(sec.lines.join('\n'));
    if (!markdown) return;
    steps.push({
      id: `${id}-concept-${idx + 1}`,
      type: 'concept',
      title: sec.heading,
      tabLabel: deriveShortTabLabel(sec.heading, usedLabels),
      markdown,
    });
  });

  const simConfig = readJsonIfExists<SimConfigData>(path.join(absDir, 'sim-config.json'));
  if (simConfig && Array.isArray(simConfig.nodes) && simConfig.nodes.length > 0) {
    steps.push({
      id: `${id}-lab`,
      type: 'lab',
      title: simConfig.title || 'Interactive Lab',
      simConfig,
    });
  }

  const caseStudyMd = readTextIfExists(path.join(absDir, 'case-study.md'));
  if (caseStudyMd) {
    steps.push({
      id: `${id}-case-study`,
      type: 'case_study',
      title: 'Real-World Case Study',
      markdown: caseStudyMd,
    });
  }

  const capstoneMd = readTextIfExists(path.join(absDir, 'capstone.md'));
  if (capstoneMd) {
    steps.push({
      id: `${id}-capstone`,
      type: 'capstone',
      title: 'Capstone Project',
      markdown: capstoneMd,
    });
  }

  const quizData = readJsonIfExists<{ questions?: QuizQuestion[] }>(path.join(absDir, 'quiz.json'));
  const questions = Array.isArray(quizData?.questions) ? quizData.questions : [];
  questions.forEach((question, idx) => {
    steps.push({
      id: `${id}-quiz-${idx + 1}`,
      type: 'quiz',
      title: `Quick Check ${idx + 1}/${questions.length}`,
      questionIndex: idx + 1,
      totalQuestions: questions.length,
      question,
    });
  });

  const cheatsheetMarkdown = readTextIfExists(path.join(absDir, 'cheatsheet.md'));
  const artifactRaw = readTextIfExists(path.join(absDir, 'artifact.md'));
  const artifactMarkdown = artifactRaw ? matter(artifactRaw).content.trim() : undefined;

  steps.push({
    id: `${id}-wrap-up`,
    type: 'wrap_up',
    title: 'Lesson Complete',
    ...(cheatsheetMarkdown ? { cheatsheetMarkdown } : {}),
    ...(artifactMarkdown ? { artifactMarkdown } : {}),
    ...(subtitle ? { keyTakeaway: subtitle } : {}),
  });

  const totalSteps = steps.length;
  const estimatedMinutes = Math.max(2, Math.ceil(totalSteps / 2));

  return {
    id,
    slug,
    skillId,
    title,
    itemType,
    level,
    totalSteps,
    estimatedMinutes,
    steps,
  };
}
