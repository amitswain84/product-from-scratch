#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import matter from 'gray-matter';
import * as yaml from 'js-yaml';

const ROOT = process.cwd();
const SCHEMAS_DIR = path.join(ROOT, '.ai', 'schemas');
const CURRICULUM_PATH = path.join(ROOT, '.ai', 'curriculum.yaml');
const COURSES_DIR = path.join(ROOT, 'content', 'courses');
const DIAGRAMS_DIR = path.join(ROOT, 'public', 'diagrams');

const REQUIRED_LESSON_FILES = [
  'lesson.mdx',
  'critic-report.json',
];

const CHEATSHEET_HEADINGS = [
  '## Core Mental Model',
  '## 3 Red Flags to Watch For',
  '## Quick Action Checklist',
];

const ARTIFACT_SECTIONS = [
  '## When to Use',
  '## Template',
  '## Worked Example',
];

function parseArgs(argv) {
  const args = { target: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--target' && argv[i + 1]) {
      args.target = argv[i + 1];
      i += 1;
    } else if (argv[i].startsWith('--target=')) {
      args.target = argv[i].slice('--target='.length);
    }
  }
  return args;
}

function loadValidator(schemaFilename) {
  const schemaPath = path.join(SCHEMAS_DIR, schemaFilename);
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  const ajv = new Ajv({ allErrors: true, strict: false });
  return ajv.compile(schema);
}

function formatAjvErrors(errors = []) {
  return errors.map((err) => {
    const loc = err.instancePath || '(root)';
    return `${loc} ${err.message}`;
  });
}

function validateCurriculum() {
  const errors = [];
  if (!fs.existsSync(CURRICULUM_PATH)) {
    return [`Missing ${path.relative(ROOT, CURRICULUM_PATH)}`];
  }

  let data;
  try {
    data = yaml.load(fs.readFileSync(CURRICULUM_PATH, 'utf8'));
  } catch (err) {
    return [`Invalid YAML in .ai/curriculum.yaml: ${err.message}`];
  }

  if (!data || typeof data !== 'object') {
    return ['.ai/curriculum.yaml must parse to a YAML object'];
  }

  const courses = Array.isArray(data.courses) ? data.courses : [];
  const courseIds = new Set(courses.map((c) => c?.id).filter(Boolean));

  for (const cp of data.career_paths ?? []) {
    for (const cid of cp.course_ids ?? []) {
      if (!courseIds.has(cid)) {
        errors.push(`career_paths[${cp.id}].course_ids references unknown course "${cid}"`);
      }
    }
  }

  for (const sp of data.skill_paths ?? []) {
    for (const cid of sp.course_ids ?? []) {
      if (!courseIds.has(cid)) {
        errors.push(`skill_paths[${sp.id}].course_ids references unknown course "${cid}"`);
      }
    }
  }

  return errors;
}

function findLessonBundles(dir) {
  const bundles = [];
  if (!fs.existsSync(dir)) return bundles;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const hasLesson = fs.existsSync(path.join(fullPath, 'lesson.mdx'));
      if (hasLesson) {
        bundles.push(fullPath);
      } else {
        bundles.push(...findLessonBundles(fullPath));
      }
    }
  }
  return bundles;
}

function validateJsonFile(filePath, validateFn, label) {
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    return { parsed: null, errors: [`${label}: invalid JSON (${err.message})`] };
  }

  const valid = validateFn(parsed);
  if (!valid) {
    return {
      parsed,
      errors: formatAjvErrors(validateFn.errors).map((e) => `${label}: ${e}`),
    };
  }

  return { parsed, errors: [] };
}

function validateLessonBundle(bundleDir, validators) {
  const errors = [];
  const relDir = path.relative(ROOT, bundleDir) || bundleDir;

  for (const file of REQUIRED_LESSON_FILES) {
    if (!fs.existsSync(path.join(bundleDir, file))) {
      errors.push(`${relDir}: missing required file "${file}"`);
    }
  }

  // Validate lesson.mdx frontmatter
  let lessonSlug = path.basename(bundleDir);
  const lessonPath = path.join(bundleDir, 'lesson.mdx');
  if (fs.existsSync(lessonPath)) {
    try {
      const parsed = matter.read(lessonPath);
      if (parsed.data?.slug) lessonSlug = parsed.data.slug;
      if (!validators.lesson(parsed.data)) {
        errors.push(
          ...formatAjvErrors(validators.lesson.errors).map((e) => `lesson.mdx frontmatter: ${e}`)
        );
      }
      const bodyTrimmed = parsed.content.trimStart();
      if (/^#\s+/.test(bodyTrimmed)) {
        console.warn(`WARN (${relDir}): lesson.mdx starts with a duplicate # H1 heading`);
      }
      if (/^##\s+Quick Check/im.test(parsed.content)) {
        console.warn(`WARN (${relDir}): lesson.mdx contains a raw ## Quick Check section`);
      }
      if (parsed.content.includes('<DepthToggle')) {
        console.log(`NOTE (${relDir}): lesson.mdx uses legacy <DepthToggle> (will be retired on regeneration)`);
      }
    } catch (err) {
      errors.push(`lesson.mdx: failed to parse frontmatter (${err.message})`);
    }
  }

  // Validate sim-config.json
  const simPath = path.join(bundleDir, 'sim-config.json');
  if (fs.existsSync(simPath)) {
    const res = validateJsonFile(simPath, validators.simConfig, 'sim-config.json');
    errors.push(...res.errors);
  }

  // Validate quiz.json
  const quizPath = path.join(bundleDir, 'quiz.json');
  if (fs.existsSync(quizPath)) {
    const res = validateJsonFile(quizPath, validators.quiz, 'quiz.json');
    errors.push(...res.errors);
    if (res.parsed && Array.isArray(res.parsed.questions)) {
      for (const q of res.parsed.questions) {
        const hasCorrect = Array.isArray(q.options) && q.options.some((o) => o?.is_correct === true);
        if (!hasCorrect) {
          errors.push(`quiz.json: question "${q.id || 'unknown'}" has no option with is_correct: true`);
        }
      }
    }
  }

  // Validate critic-report.json
  const criticPath = path.join(bundleDir, 'critic-report.json');
  if (fs.existsSync(criticPath)) {
    const res = validateJsonFile(criticPath, validators.criticReport, 'critic-report.json');
    errors.push(...res.errors);
  }

  // Validate cheatsheet.md
  const cheatsheetPath = path.join(bundleDir, 'cheatsheet.md');
  if (fs.existsSync(cheatsheetPath)) {
    const content = fs.readFileSync(cheatsheetPath, 'utf8');
    for (const heading of CHEATSHEET_HEADINGS) {
      if (!content.includes(heading)) {
        errors.push(`cheatsheet.md: missing required heading "${heading}"`);
      }
    }
  }

  // Validate artifact.md
  const artifactPath = path.join(bundleDir, 'artifact.md');
  if (fs.existsSync(artifactPath)) {
    try {
      const parsed = matter.read(artifactPath);
      const fm = parsed.data || {};
      for (const field of ['id', 'title', 'type', 'role_tags']) {
        if (
          fm[field] === undefined ||
          fm[field] === null ||
          (typeof fm[field] === 'string' && fm[field].trim() === '') ||
          (field === 'role_tags' && (!Array.isArray(fm[field]) || fm[field].length === 0))
        ) {
          errors.push(`artifact.md frontmatter: missing or empty "${field}"`);
        }
      }
      for (const section of ARTIFACT_SECTIONS) {
        if (!parsed.content.includes(section)) {
          errors.push(`artifact.md: missing required section "${section}"`);
        }
      }
    } catch (err) {
      errors.push(`artifact.md: failed to parse frontmatter (${err.message})`);
    }
  }

  // Validate matching diagrams in public/diagrams/<lesson-slug>*.svg or *.png
  if (fs.existsSync(DIAGRAMS_DIR)) {
    const diagramFiles = fs
      .readdirSync(DIAGRAMS_DIR)
      .filter((f) => f.startsWith(lessonSlug) && (f.endsWith('.svg') || f.endsWith('.png')));

    for (const file of diagramFiles) {
      const full = path.join(DIAGRAMS_DIR, file);
      if (file.endsWith('.svg')) {
        const svgContent = fs.readFileSync(full, 'utf8');
        const lower = svgContent.toLowerCase();
        if (!lower.includes('<svg') || !lower.includes('</svg>')) {
          errors.push(`public/diagrams/${file}: missing <svg> or </svg> tag`);
        }
        if (lower.includes('<script')) {
          errors.push(`public/diagrams/${file}: contains forbidden <script tag`);
        }
      } else if (file.endsWith('.png')) {
        const stat = fs.statSync(full);
        if (stat.size === 0) {
          errors.push(`public/diagrams/${file}: PNG file is empty`);
        }
      }
    }
  }

  return errors;
}

function main() {
  const { target } = parseArgs(process.argv.slice(2));
  let hasFailures = false;

  const validators = {
    lesson: loadValidator('lesson.schema.json'),
    simConfig: loadValidator('sim-config.schema.json'),
    quiz: loadValidator('quiz.schema.json'),
    criticReport: loadValidator('critic-report.schema.json'),
  };

  if (target) {
    const targetDir = path.resolve(ROOT, target);
    if (!fs.existsSync(targetDir)) {
      console.error(`FAIL: target folder not found: ${target}`);
      process.exit(1);
    }
    const bundleErrors = validateLessonBundle(targetDir, validators);
    if (bundleErrors.length > 0) {
      console.error(`FAIL: ${target}`);
      for (const err of bundleErrors) console.error(`  - ${err}`);
      process.exit(1);
    }
    console.log(`PASS: ${target}`);
    process.exit(0);
  }

  const curriculumErrors = validateCurriculum();
  if (curriculumErrors.length > 0) {
    console.error('FAIL: .ai/curriculum.yaml');
    for (const err of curriculumErrors) console.error(`  - ${err}`);
    hasFailures = true;
  } else {
    console.log('PASS: .ai/curriculum.yaml valid');
  }

  const bundles = findLessonBundles(COURSES_DIR);
  if (bundles.length === 0) {
    if (!hasFailures) {
      console.log('No lesson bundles yet — curriculum.yaml valid.');
      process.exit(0);
    }
    process.exit(1);
  }

  for (const bundleDir of bundles) {
    const rel = path.relative(ROOT, bundleDir);
    const bundleErrors = validateLessonBundle(bundleDir, validators);
    if (bundleErrors.length > 0) {
      console.error(`FAIL: ${rel}`);
      for (const err of bundleErrors) console.error(`  - ${err}`);
      hasFailures = true;
    } else {
      console.log(`PASS: ${rel}`);
    }
  }

  process.exit(hasFailures ? 1 : 0);
}

main();
