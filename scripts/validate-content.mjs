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
      if (/^#\s+/m.test(parsed.content)) {
        errors.push('lesson.mdx: contains forbidden # H1 heading in body (start sections at ##)');
      }
      if (/Go Deeper/i.test(parsed.content)) {
        errors.push('lesson.mdx: contains forbidden "Go Deeper" block');
      }
      if (/^##\s+Quick Check/im.test(parsed.content)) {
        errors.push('lesson.mdx: contains forbidden raw ## Quick Check section');
      }
      const h2Matches = parsed.content.match(/^##\s+/gm) || [];
      if (h2Matches.length < 2) {
        errors.push(`lesson.mdx: requires at least 2 ## sections (found ${h2Matches.length})`);
      }
      const plainProse = parsed.content
        .replace(/<[^>]+>/g, ' ')
        .replace(/[#*_`>|[\]-]/g, ' ')
        .trim();
      const wordCount = plainProse ? plainProse.split(/\s+/).length : 0;
      if (wordCount < 300) {
        errors.push(`lesson.mdx: requires at least 300 words of body prose (found ${wordCount})`);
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
    if (res.parsed) {
      const nodes = Array.isArray(res.parsed.nodes) ? res.parsed.nodes : [];
      if (nodes.length < 4) {
        errors.push(`sim-config.json: must have at least 4 nodes (found ${nodes.length})`);
      }
      const nodeIds = new Set(nodes.map((n) => n?.id).filter(Boolean));
      const connectedIds = new Set();
      for (const edge of res.parsed.edges ?? []) {
        if (!nodeIds.has(edge?.from) || !nodeIds.has(edge?.to)) {
          errors.push(`sim-config.json: edge "${edge?.from} -> ${edge?.to}" references missing node ID`);
        } else {
          connectedIds.add(edge.from);
          connectedIds.add(edge.to);
        }
      }
      for (const nid of nodeIds) {
        if (!connectedIds.has(nid)) {
          errors.push(`sim-config.json: orphan node "${nid}" is not connected to any edge`);
        }
      }
      const steps = Array.isArray(res.parsed.steps) ? res.parsed.steps : [];
      if (steps.length < 3) {
        errors.push(`sim-config.json: must have at least 3 steps (found ${steps.length})`);
      }
      const minCoverage = Math.min(nodes.length, Math.ceil(nodes.length * 0.75));
      if (steps.length < minCoverage) {
        errors.push(
          `sim-config.json: requires at least ${minCoverage} steps for ${nodes.length} nodes (found ${steps.length})`
        );
      }
      const coveredNodes = new Set();
      for (const step of steps) {
        for (const nid of step?.active_node_ids ?? []) {
          if (!nodeIds.has(nid)) {
            errors.push(`sim-config.json: step ${step?.step_number} references invalid node ID "${nid}"`);
          } else {
            coveredNodes.add(nid);
          }
        }
      }
      if (coveredNodes.size < minCoverage) {
        errors.push(
          `sim-config.json: steps[] must cover at least ${minCoverage} of ${nodes.length} nodes (covered ${coveredNodes.size})`
        );
      }
    }
  }

  // Validate quiz.json
  const quizPath = path.join(bundleDir, 'quiz.json');
  if (fs.existsSync(quizPath)) {
    const res = validateJsonFile(quizPath, validators.quiz, 'quiz.json');
    errors.push(...res.errors);
    if (res.parsed && Array.isArray(res.parsed.questions)) {
      for (const q of res.parsed.questions) {
        const opts = Array.isArray(q.options) ? q.options : [];
        if (opts.length !== 4) {
          errors.push(`quiz.json: question "${q.id || 'unknown'}" must have exactly 4 options (found ${opts.length})`);
        }
        const hasCorrect = opts.some((o) => o?.is_correct === true);
        if (!hasCorrect) {
          errors.push(`quiz.json: question "${q.id || 'unknown'}" has no option with is_correct: true`);
        }
        for (const opt of opts) {
          if (
            opt?.is_correct === false &&
            (typeof opt.tempting_wrong_reason !== 'string' || opt.tempting_wrong_reason.trim() === '')
          ) {
            errors.push(
              `quiz.json: wrong option "${opt.id || 'unknown'}" in question "${q.id || 'unknown'}" is missing tempting_wrong_reason`
            );
          }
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
    const h2Matches = content.match(/^##\s+/gm) || [];
    if (h2Matches.length < 2) {
      errors.push(`cheatsheet.md: requires at least 2 ## sections (found ${h2Matches.length})`);
    }
    const checklistItems = content.match(/^\s*-\s+\[[ xX]\]\s+/gm) || [];
    if (checklistItems.length < 4) {
      errors.push(`cheatsheet.md: requires at least 4 checklist items (found ${checklistItems.length})`);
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
      const templateSection = parsed.content.split('## Template')[1]?.split(/^##\s+/m)[0] || '';
      const hasTable = templateSection.includes('|');
      const hasPlaceholders = /\[[^\]]+\]/.test(templateSection);
      const hasSubheadings = /^###\s+/m.test(templateSection);
      if (!hasTable && !hasPlaceholders && !hasSubheadings) {
        errors.push('artifact.md: ## Template lacks structured formatting (table, placeholders, or subheadings)');
      }
    } catch (err) {
      errors.push(`artifact.md: failed to parse frontmatter (${err.message})`);
    }
  }

  // Confirm visual asset exists if asset-plan.json marks visual as generated
  const assetPlanPath = path.join(bundleDir, 'asset-plan.json');
  if (fs.existsSync(assetPlanPath)) {
    try {
      const plan = JSON.parse(fs.readFileSync(assetPlanPath, 'utf8'));
      if (plan?.assets?.visual?.status === 'generated') {
        const expectedPng = path.join(DIAGRAMS_DIR, `${lessonSlug}.png`);
        const expectedSvg = path.join(DIAGRAMS_DIR, `${lessonSlug}.svg`);
        if (!fs.existsSync(expectedPng) && !fs.existsSync(expectedSvg)) {
          errors.push(`asset-plan.json marks visual as generated, but neither public/diagrams/${lessonSlug}.png nor .svg exists`);
        }
      }
    } catch {
      // ignore invalid asset-plan.json here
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
