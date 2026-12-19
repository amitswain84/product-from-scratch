#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { callCritic, callWriter, extractJson } from './lib/nvidia-client.mjs';

const ROOT = process.cwd();
const AI_DIR = path.join(ROOT, '.ai');

function parseArgs(argv) {
  const args = { id: null, dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--id' && argv[i + 1]) {
      args.id = argv[i + 1];
      i += 1;
    } else if (argv[i].startsWith('--id=')) {
      args.id = argv[i].slice('--id='.length);
    } else if (argv[i] === '--dry-run') {
      args.dryRun = true;
    }
  }
  return args;
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function readJson(relPath) {
  return JSON.parse(readText(relPath));
}

function loadSharedBrain() {
  const config = readJson('.ai/engine-config.json');
  const skills = {
    lessonWriter: readText('.ai/skills/lesson-writer/SKILL.md'),
    diagramBuilder: readText('.ai/skills/diagram-builder/SKILL.md'),
    quizAndCheatsheet: readText('.ai/skills/quiz-and-cheatsheet/SKILL.md'),
    criticQa: readText('.ai/skills/critic-qa/SKILL.md'),
  };
  const memory = {
    coveredConcepts: readJson('.ai/memory/covered-concepts.json'),
    styleInstincts: readText('.ai/memory/style-instincts.md'),
  };
  const schemas = {
    lesson: readText('.ai/schemas/lesson.schema.json'),
    simConfig: readText('.ai/schemas/sim-config.schema.json'),
    quiz: readText('.ai/schemas/quiz.schema.json'),
    criticReport: readText('.ai/schemas/critic-report.schema.json'),
  };
  return { config, skills, memory, schemas };
}

function selectLesson(requestedId) {
  const selectorArgs = [path.join(ROOT, 'scripts', 'select-next-lesson.mjs')];
  if (requestedId) {
    selectorArgs.push('--id', requestedId);
  }
  const stdout = execFileSync(process.execPath, selectorArgs, {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return JSON.parse(stdout);
}

function runValidator(targetPath) {
  try {
    const output = execFileSync(
      process.execPath,
      [path.join(ROOT, 'scripts', 'validate-content.mjs'), '--target', targetPath],
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    );
    return { ok: true, output: output.trim() };
  } catch (err) {
    const combined = [err.stdout, err.stderr].filter(Boolean).join('\n').trim();
    return { ok: false, output: combined || err.message };
  }
}

async function generateLessonMdx(lesson, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch autonomous Content Engine.',
    'Return ONLY the raw MDX file starting with --- YAML frontmatter ---. No outer markdown code fence.',
  ].join('\n');

  const userPrompt = `
Draft the complete lesson.mdx for:
${JSON.stringify(lesson, null, 2)}

### Skill: lesson-writer
${brain.skills.lessonWriter}

### Memory: covered-concepts.json
${JSON.stringify(brain.memory.coveredConcepts)}

### Memory: style-instincts.md
${brain.memory.styleInstincts}

### Lesson Frontmatter Schema (.ai/schemas/lesson.schema.json)
${brain.schemas.lesson}

### Requirements
- Start on line 1 with --- and valid YAML frontmatter matching lesson.schema.json:
  id: "${lesson.id}"
  course_id: "${lesson.course_id}"
  chapter_id: "${lesson.chapter_id}"
  slug: "${lesson.slug}"
  title: "${lesson.title}"
  summary: "<1-2 sentence summary>"
  estimated_minutes: ${lesson.estimated_minutes}
  difficulty: "${lesson.difficulty}"
  concepts_introduced: ["<2-4 concise concepts>"]
  prerequisite_lesson_ids: ${JSON.stringify(lesson.prerequisite_lesson_ids)}
  has_interactive_flow: true
  has_quiz: true
  has_artifact: true
- Follow the Failure-First Loop: Broken Product Case, Interactive Flow/Simulator Hook, Mental Model, Real-World Teardown, Ship Artifact.
- Keep paragraphs short (2-4 lines max) and include <DepthToggle> blocks (beginner, practitioner, staff).
${repairFeedback ? `\n### REPAIR FEEDBACK FROM PREVIOUS ATTEMPT (FIX ALL OF THESE):\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.6, maxTokens: 8192 });
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:mdx|markdown)?\s*\n?/i, '')
    .replace(/\n?```\s*$/i, '')
    .trim();
}

async function generateCheatsheetAndArtifact(lesson, lessonMdx, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch cheatsheet and artifact builder.',
    'Return ONLY valid JSON with keys: "cheatsheet_md", "artifact_md".',
    'Do not wrap with commentary outside the JSON.',
  ].join('\n');

  const userPrompt = `
Generate the 1-page cheatsheet and reusable workplace artifact for:
${JSON.stringify(lesson, null, 2)}

### Lesson Context
${lessonMdx.slice(0, 1500)}

### Skill: quiz-and-cheatsheet
${brain.skills.quizAndCheatsheet}

### Memory: style-instincts.md
${brain.memory.styleInstincts}

### Requirements
1. "cheatsheet_md": Must include "# ${lesson.title} — 1-Page Field Card", "## Core Mental Model", "## 3 Red Flags to Watch For", "## Quick Action Checklist".
2. "artifact_md": Must include YAML frontmatter (id, title, type, role_tags) and sections "## When to Use", "## Template", "## Worked Example".
${repairFeedback ? `\n### REPAIR FEEDBACK FROM PREVIOUS ATTEMPT (FIX ALL OF THESE):\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 8192, jsonMode: true });
  return extractJson(raw);
}

async function generateProseBundle(lesson, brain, repairFeedback = '') {
  const lessonMdx = await generateLessonMdx(lesson, brain, repairFeedback);
  const { cheatsheet_md, artifact_md } = await generateCheatsheetAndArtifact(
    lesson,
    lessonMdx,
    brain,
    repairFeedback
  );
  return {
    lesson_mdx: lessonMdx,
    cheatsheet_md,
    artifact_md,
  };
}

async function generateSimConfig(lesson, proseBundle, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch interactive simulator builder.',
    'Return ONLY valid JSON matching sim-config.schema.json.',
    'Do not wrap with commentary outside the JSON.',
  ].join('\n');

  const userPrompt = `
Generate sim-config.json for:
${JSON.stringify(lesson, null, 2)}

### Lesson Summary Context
${proseBundle.lesson_mdx.slice(0, 1400)}

### Skill: diagram-builder
${brain.skills.diagramBuilder}

### Schema: sim-config.schema.json
${brain.schemas.simConfig}

### Requirements
- Output valid JSON matching sim-config.schema.json directly (top-level keys: lesson_id, mode, title, metrics, nodes, edges, steps).
- lesson_id: "${lesson.id}", mode: "step-flow" or "scrolly-stack", 3-5 steps.
${repairFeedback ? `\n### REPAIR FEEDBACK FROM PREVIOUS ATTEMPT (FIX ALL OF THESE):\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 8192, jsonMode: true });
  return extractJson(raw);
}

async function generateQuiz(lesson, proseBundle, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch scenario quiz builder.',
    'Return ONLY valid JSON matching quiz.schema.json.',
    'Do not wrap with commentary outside the JSON.',
  ].join('\n');

  const userPrompt = `
Generate quiz.json for:
${JSON.stringify(lesson, null, 2)}

### Lesson Summary Context
${proseBundle.lesson_mdx.slice(0, 1400)}

### Skill: quiz-and-cheatsheet
${brain.skills.quizAndCheatsheet}

### Schema: quiz.schema.json
${brain.schemas.quiz}

### Requirements
- Output valid JSON matching quiz.schema.json directly (top-level keys: id, scope, target_id, questions).
- id: "${lesson.id}-quiz", scope: "lesson", target_id: "${lesson.id}", 3-4 scenario questions.
- Every question must have at least one option with is_correct: true, and every wrong option must have a non-empty tempting_wrong_reason.
${repairFeedback ? `\n### REPAIR FEEDBACK FROM PREVIOUS ATTEMPT (FIX ALL OF THESE):\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 8192, jsonMode: true });
  return extractJson(raw);
}

async function generateDiagramSvg(lesson, proseBundle, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch SVG diagram builder.',
    'Return ONLY a single valid <svg ...>...</svg> element. No markdown fences, no commentary.',
  ].join('\n');

  const userPrompt = `
Create one clean monochromatic SVG diagram for "${lesson.title}" (${lesson.slug}).

### Lesson Context
${proseBundle.lesson_mdx.slice(0, 1200)}

### Skill: diagram-builder
${brain.skills.diagramBuilder}

### Requirements
- Output valid <svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg">...</svg>
- Monochromatic palette (#09090B, #111113, #27272A, #FAFAFA, #A1A1AA) with semantic accents (#10B981, #F59E0B, #EF4444) ONLY for state.
- Zero <script> tags, zero gradients, no overlapping labels.
${repairFeedback ? `\n### REPAIR FEEDBACK:\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.4, maxTokens: 8192 });
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .trim();
  const match = cleaned.match(/<svg[\s\S]*<\/svg>/i);
  if (!match) {
    throw new Error('Diagram generator did not return a valid <svg>...</svg> element');
  }
  return match[0];
}

async function gradeBundle(lesson, proseBundle, interactiveBundle, brain) {
  const systemPrompt = [
    'You are the independent Critic QA reviewer for Product From Scratch.',
    'Return ONLY valid JSON matching critic-report.schema.json.',
  ].join('\n');

  const userPrompt = `
Grade this lesson bundle strictly out of 100 points:

### Lesson Metadata
${JSON.stringify(lesson, null, 2)}

### Skill: critic-qa
${brain.skills.criticQa}

### Schema: critic-report.schema.json
${brain.schemas.criticReport}

### Style Instincts
${brain.memory.styleInstincts}

### Generated Bundle
--- lesson.mdx ---
${proseBundle.lesson_mdx}

--- cheatsheet.md ---
${proseBundle.cheatsheet_md}

--- artifact.md ---
${proseBundle.artifact_md}

--- sim-config.json ---
${JSON.stringify(interactiveBundle.sim_config, null, 2)}

--- quiz.json ---
${JSON.stringify(interactiveBundle.quiz, null, 2)}

Output JSON with lesson_id: "${lesson.id}", critic_model: "${brain.config.api.critic_model}", total_score, breakdown (hook_clarity, accuracy_depth, voice_micro_learning, quiz_diagram_artifact, schema_compliance), verdict ("PASS" if total_score >= ${brain.config.min_critic_score} else "FAIL"), and actionable_fixes.
`.trim();

  const raw = await callCritic({ systemPrompt, userPrompt, temperature: 0.2, maxTokens: 8192, jsonMode: true });
  return extractJson(raw);
}

function writeLessonBundle(lesson, proseBundle, interactiveBundle, criticReport) {
  const targetDir = path.resolve(ROOT, lesson.target_path);
  const diagramsDir = path.join(ROOT, 'public', 'diagrams');
  fs.mkdirSync(targetDir, { recursive: true });
  fs.mkdirSync(diagramsDir, { recursive: true });

  const files = {
    lessonMdx: path.join(targetDir, 'lesson.mdx'),
    simConfig: path.join(targetDir, 'sim-config.json'),
    quiz: path.join(targetDir, 'quiz.json'),
    cheatsheet: path.join(targetDir, 'cheatsheet.md'),
    artifact: path.join(targetDir, 'artifact.md'),
    criticReport: path.join(targetDir, 'critic-report.json'),
    diagramSvg: path.join(diagramsDir, `${lesson.slug}.svg`),
  };

  fs.writeFileSync(files.lessonMdx, `${proseBundle.lesson_mdx.trim()}\n`, 'utf8');
  fs.writeFileSync(files.cheatsheet, `${proseBundle.cheatsheet_md.trim()}\n`, 'utf8');
  fs.writeFileSync(files.artifact, `${proseBundle.artifact_md.trim()}\n`, 'utf8');
  fs.writeFileSync(files.simConfig, `${JSON.stringify(interactiveBundle.sim_config, null, 2)}\n`, 'utf8');
  fs.writeFileSync(files.quiz, `${JSON.stringify(interactiveBundle.quiz, null, 2)}\n`, 'utf8');
  fs.writeFileSync(files.criticReport, `${JSON.stringify(criticReport, null, 2)}\n`, 'utf8');
  fs.writeFileSync(files.diagramSvg, `${interactiveBundle.diagram_svg.trim()}\n`, 'utf8');

  return Object.values(files).map((f) => path.relative(ROOT, f));
}

async function main() {
  const { id, dryRun } = parseArgs(process.argv.slice(2));
  const brain = loadSharedBrain();
  const selection = selectLesson(id);

  if (!selection.next_lesson) {
    console.log(`No eligible lesson found: ${selection.reason}`);
    process.exit(0);
  }

  const lesson = selection.next_lesson;

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          selected_lesson: lesson,
          loaded_skills: Object.keys(brain.skills),
          target_folder: lesson.target_path,
          diagram_target: `public/diagrams/${lesson.slug}.svg`,
          writer_model: brain.config.api.writer_model,
          critic_model: brain.config.api.critic_model,
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  const maxRepairs = Number.isInteger(brain.config.max_repair_attempts)
    ? brain.config.max_repair_attempts
    : 2;

  let repairFeedback = '';
  let lastValidation = { ok: false, output: '' };
  let lastCritic = null;
  let writtenFiles = [];

  for (let attempt = 0; attempt <= maxRepairs; attempt += 1) {
    console.log(`\n[generate-lesson] Generating "${lesson.id}" (attempt ${attempt + 1}/${maxRepairs + 1})...`);
    const proseBundle = await generateProseBundle(lesson, brain, repairFeedback);
    const sim_config = await generateSimConfig(lesson, proseBundle, brain, repairFeedback);
    const quiz = await generateQuiz(lesson, proseBundle, brain, repairFeedback);
    const diagram_svg = await generateDiagramSvg(lesson, proseBundle, brain, repairFeedback);
    const interactiveBundle = { sim_config, quiz, diagram_svg };
    lastCritic = await gradeBundle(lesson, proseBundle, interactiveBundle, brain);

    writtenFiles = writeLessonBundle(lesson, proseBundle, interactiveBundle, lastCritic);
    lastValidation = runValidator(lesson.target_path);

    const criticPassed =
      lastCritic?.verdict === 'PASS' &&
      Number(lastCritic?.total_score ?? 0) >= brain.config.min_critic_score;

    if (lastValidation.ok && criticPassed) {
      break;
    }

    const fixes = Array.isArray(lastCritic?.actionable_fixes)
      ? lastCritic.actionable_fixes.join('\n- ')
      : '';
    repairFeedback = [
      !lastValidation.ok ? `Validator errors:\n${lastValidation.output}` : '',
      !criticPassed
        ? `Critic QA score: ${lastCritic?.total_score ?? 0}/100 (${lastCritic?.verdict ?? 'FAIL'})\nFixes:\n- ${fixes}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  console.log('\n=== Generation Summary ===');
  console.log('Files written:');
  for (const f of writtenFiles) console.log(`  - ${f}`);
  console.log(`Critic QA: ${lastCritic?.total_score ?? 'N/A'}/100 (${lastCritic?.verdict ?? 'UNKNOWN'})`);
  console.log(`Validator: ${lastValidation.ok ? 'PASS' : 'FAIL'}`);
  if (lastValidation.output) console.log(lastValidation.output);

  if (!lastValidation.ok || lastCritic?.verdict !== 'PASS') {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('generate-lesson failed:', err?.message || err);
  process.exit(1);
});
