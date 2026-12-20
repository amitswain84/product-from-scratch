#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { loadCurriculum } from './lib/curriculum-loader.mjs';
import { callCritic, callWriter, extractJson } from './lib/nvidia-client.mjs';
import { generateVisual, STRICT_NEGATIVE_PROMPT } from './lib/visual-client.mjs';

const ROOT = process.cwd();
const AI_DIR = path.join(ROOT, '.ai');

function parseArgs(argv) {
  const args = { id: null, dryRun: false, forceAllAssets: false, onlyVisual: false };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--id' && argv[i + 1]) {
      args.id = argv[i + 1];
      i += 1;
    } else if (argv[i].startsWith('--id=')) {
      args.id = argv[i].slice('--id='.length);
    } else if (argv[i] === '--dry-run') {
      args.dryRun = true;
    } else if (argv[i] === '--force-all-assets') {
      args.forceAllAssets = true;
    } else if (argv[i] === '--only-visual') {
      args.onlyVisual = true;
    }
  }
  return args;
}

async function runOptionalAsset(name, shouldRun, fn, validateFn = null) {
  if (!shouldRun) {
    return { value: null, status: 'skipped_by_plan' };
  }
  let lastError = null;
  let feedback = '';
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const value = await fn(feedback);
      if (value === null || value === undefined || value === '') {
        throw new Error(`${name} returned empty result`);
      }
      if (validateFn) {
        const validationErr = validateFn(value);
        if (validationErr) {
          throw new Error(validationErr);
        }
      }
      return { value, status: 'generated' };
    } catch (err) {
      lastError = err;
      feedback = err?.message || 'Validation failed';
      if (attempt < 3) {
        console.warn(`[generate-lesson] ${name} attempt ${attempt}/3 failed (${feedback}); retrying...`);
      }
    }
  }
  console.warn(`[generate-lesson] ${name} failed after 2 retries: ${lastError?.message}`);
  return { value: null, status: 'failed', error: lastError?.message || 'Unknown error' };
}

function validateCheatsheetInline(md) {
  const h2Matches = md.match(/^##\s+/gm) || [];
  if (h2Matches.length < 2) return `needs >= 2 ## sections (got ${h2Matches.length})`;
  const checks = md.match(/^\s*-\s+\[[ xX]\]\s+/gm) || [];
  if (checks.length < 4) return `needs >= 4 checklist items (got ${checks.length})`;
  return null;
}

function validateArtifactInline(md) {
  if (!md.includes('## Template')) return 'missing ## Template';
  if (!md.includes('## Worked Example')) return 'missing ## Worked Example';
  const tmpl = md.split('## Template')[1]?.split(/^##\s+/m)[0] || '';
  if (!tmpl.includes('|') && !/\[[^\]]+\]/.test(tmpl) && !/^###\s+/m.test(tmpl)) {
    return '## Template lacks structured table, placeholders, or subheadings';
  }
  return null;
}

function validateCaseStudyInline(md) {
  const required = [
    '## Scenario & Constraints',
    '## Raw Input',
    '## Decision / Rewrite',
    '## Outcome & Takeaway',
  ];
  for (const h of required) {
    if (!md.includes(h)) return `missing ${h}`;
    const body = md.split(h)[1]?.split(/^##\s+/m)[0]?.trim() || '';
    if (body.length < 30) return `${h} is empty or too short`;
  }
  return null;
}

function validateCapstoneInline(md) {
  const required = [
    '## Project Brief',
    '## Required Deliverables',
    '## Self-Grading Rubric',
    '## Submission Template',
  ];
  for (const h of required) {
    if (!md.includes(h)) return `missing ${h}`;
  }
  const deliv = md.split('## Required Deliverables')[1]?.split(/^##\s+/m)[0] || '';
  const checks = deliv.match(/^\s*-\s+\[[ xX]\]\s+/gm) || [];
  if (checks.length < 4) return `## Required Deliverables needs >= 4 checklist items (got ${checks.length})`;
  const rubric = md.split('## Self-Grading Rubric')[1]?.split(/^##\s+/m)[0] || '';
  if (!rubric.includes('|') || !rubric.includes('---')) {
    return '## Self-Grading Rubric must contain a Markdown table';
  }
  return null;
}

function validateSimInline(sim) {
  const nodes = Array.isArray(sim?.nodes) ? sim.nodes : [];
  if (nodes.length < 4) return `needs >= 4 nodes (got ${nodes.length})`;
  const nodeIds = new Set(nodes.map((n) => n?.id).filter(Boolean));
  for (const e of sim?.edges ?? []) {
    if (!nodeIds.has(e?.from) || !nodeIds.has(e?.to)) {
      return `edge "${e?.from} -> ${e?.to}" references missing node ID`;
    }
  }
  const steps = Array.isArray(sim?.steps) ? sim.steps : [];
  const minSteps = Math.max(3, Math.min(nodes.length, Math.ceil(nodes.length * 0.75)));
  if (steps.length < minSteps) {
    return `needs >= ${minSteps} steps for ${nodes.length} nodes (got ${steps.length})`;
  }
  const coveredNodes = new Set();
  for (const s of steps) {
    for (const nid of s?.active_node_ids ?? []) {
      if (!nodeIds.has(nid)) return `step ${s?.step_number} references invalid node ID "${nid}"`;
      coveredNodes.add(nid);
    }
  }
  const minCoverage = Math.min(nodes.length, Math.ceil(nodes.length * 0.75));
  if (coveredNodes.size < minCoverage) {
    return `steps[] must cover at least ${minCoverage} of ${nodes.length} nodes (covered ${coveredNodes.size})`;
  }
  return null;
}

function validateQuizInline(quiz) {
  const qs = Array.isArray(quiz?.questions) ? quiz.questions : [];
  if (qs.length === 0) return 'questions array is empty';
  for (const q of qs) {
    const opts = Array.isArray(q?.options) ? q.options : [];
    if (opts.length !== 4) return `question "${q?.id}" must have exactly 4 options (got ${opts.length})`;
    if (!opts.some((o) => o?.is_correct === true)) return `question "${q?.id}" has no correct option`;
    for (const o of opts) {
      if (o?.is_correct === false && (!o?.tempting_wrong_reason || !String(o.tempting_wrong_reason).trim())) {
        return `wrong option "${o?.id}" missing tempting_wrong_reason`;
      }
    }
  }
  return null;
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
    caseStudyWriter: readText('.ai/skills/case-study-writer/SKILL.md'),
    capstoneWriter: readText('.ai/skills/capstone-writer/SKILL.md'),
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

async function planLessonAssets(lesson, brain) {
  const systemPrompt = [
    'You are the Product From Scratch curriculum asset planner.',
    'Decide which companion assets genuinely add value for this specific micro-lesson.',
    'Return ONLY valid JSON with keys: include_sim, include_quiz, include_cheatsheet, include_artifact, visual_type, visual_reason, visual_prompt.',
  ].join('\n');

  const userPrompt = `
Plan the companion assets for this lesson:
${JSON.stringify(lesson, null, 2)}

Rules:
- include_sim (boolean): true if an interactive step-by-step system flow or decision simulation clarifies the lesson; false otherwise.
- include_quiz (boolean): true for most lessons (3-5 rapid-fire checks), false only if purely conceptual.
- include_cheatsheet (boolean): true if a 1-page field card with 3 red flags + checklist adds value.
- include_artifact (boolean): true ONLY if the lesson teaches a concrete reusable template (PRD, rubric, script, eval table); false for pure mental-model lessons.
- visual_type: one of "reactflow", "editorial", "poster", "none".
- visual_reason: short 1-line rationale.
- visual_prompt: detailed visual prompt if visual_type is "editorial" or "poster", else "".
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.3, maxTokens: 2048, jsonMode: true });
  const plan = extractJson(raw);
  const rawType = plan.visual_type === 'napkin' ? 'editorial' : plan.visual_type;
  return {
    include_sim: Boolean(plan.include_sim),
    include_quiz: plan.include_quiz !== false,
    include_cheatsheet: Boolean(plan.include_cheatsheet),
    include_artifact: Boolean(plan.include_artifact),
    visual_type: ['reactflow', 'editorial', 'poster', 'none'].includes(rawType)
      ? rawType
      : 'none',
    visual_reason: String(plan.visual_reason || ''),
    visual_prompt: String(plan.visual_prompt || ''),
  };
}

const POSTER_ARCHETYPES = [
  'bento-system',
  'before-after-split',
  'isometric-architecture',
  'hero-metaphor-editorial',
];

async function buildArtDirectedVisualPrompt(lesson, contextExcerpt = '') {
  const systemPrompt = [
    'You are a Principal Editorial Art Director designing flagship 16:9 widescreen illustrations for a dark-mode Product Management & Design lab (Linear / Cal.com / Vercel / Stripe Press / Apple keynote aesthetic).',
    'Return ONLY valid JSON with keys: "archetype" and "art_directed_prompt".',
  ].join('\n');

  const userPrompt = `
Design a studio-grade 16:9 editorial poster brief for this curriculum item:
- Title: ${lesson.title}
- Type: ${lesson.type || 'lesson'}
- Goal: ${lesson.goal || ''}
- Chapter: ${lesson.chapter_title || ''}
${contextExcerpt ? `\n### Lesson / Case Study Context\n${contextExcerpt.slice(0, 1600)}` : ''}

### Step 1: Select ONE Best Archetype
- "bento-system": Best for roles, frameworks, pillars, comparisons. Structured asymmetric 16:9 bento grid (Linear/Cal.com/Vercel style) with 4-6 tactile floating cards, 1px hairline borders, subtle depth shadows, mini UI diagrams, icons, connector lines.
- "before-after-split": Best for case_study, rewrites, anti-patterns. Left-to-right editorial transformation split: chaotic tangled "Before" (cluttered cards, muted red/amber warning strokes, messy arrows, noise) on left -> sharp directional prism/arrow in center -> crisp distilled "After" (clean focused structure, aligned path) on right.
- "isometric-architecture": Best for workflows, funnels, APIs, OSTs, pipelines. 3/4 isometric cutaway on a dark architectural dot-grid stage with layered frosted-glass and matte-anodized blocks, luminous signal paths, flow arrows, nodes, status indicators.
- "hero-metaphor-editorial": Best for sharp mental models, strategy bets, pitfalls. Magazine-cover focal metaphor (Stripe Press / The Economist style) with one unforgettable physical/architectural central object surrounded by 4-6 subtle supporting geometric elements, measurement ticks, and depth layers.

### Step 2: Synthesize ALL 8 Layers into "art_directed_prompt" (140-200 words, pure prose, no markdown)
1. Archetype & exact left/center/right 16:9 grid layout, rule-of-thirds focal anchor, ~10% safe outer margin.
2. Core topic metaphor derived from this exact title/goal/context.
3. Depth layering: Background (#09090B-#121215 faint dot-grid/crosshairs/vignette) + Midground (primary cards/slabs/object with 1px bevel highlights) + Foreground (3-6 purposeful micro-details: status dots, bezier connectors, sparklines, sliders, checklist ticks, filter lens, specular highlights).
4. Material physics: Tactile matte-anodized dark aluminum, frosted smoked glass, brushed off-white ceramic/paper accents, ultra-sharp vector-crisp edges.
5. Color & lighting: High-contrast dark monochrome (#09090B base, #18181B surface, #27272A borders, #F4F4F5 key shapes) + ONE restrained signature accent (#F59E0B amber OR #3B82F6 blue OR #10B981 emerald) + soft top-left studio rim light and ambient occlusion.
6. STRICT ZERO-TEXT MANDATE: ZERO text, ZERO words, ZERO letters, ZERO numbers, ZERO typography anywhere inside the generated image. Represent all UI cards, dashboards, bento grids, funnels, and comparisons using PURE VISUAL ABSTRACTION: sleek horizontal skeleton bars, rounded pill placeholders, geometric status dots, sparkline curves, progress rings, checkmark/cross glyphs, directional flow arrows, interlocking shapes, magnifying lenses, and clean iconography—never readable or faux-readable labels, captions, headings, or chart axis numbers.
7. Camera polish: Orthographic or subtle 3/4 editorial perspective, crisp studio render, sharp anti-aliased geometry, balanced negative space.
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.55, maxTokens: 8192, jsonMode: true });
  const parsed = extractJson(raw);
  const archetype = POSTER_ARCHETYPES.includes(parsed?.archetype)
    ? parsed.archetype
    : lesson.type === 'case_study'
      ? 'before-after-split'
      : 'bento-system';
  const prompt = String(parsed?.art_directed_prompt || '').trim();
  if (!prompt) {
    throw new Error('Art Director returned empty art_directed_prompt');
  }
  return {
    archetype,
    art_directed_prompt: prompt,
    negative_prompt: STRICT_NEGATIVE_PROMPT,
  };
}

async function generateLessonMdx(lesson, assetPlan, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch autonomous Content Engine.',
    'Return ONLY the raw MDX file starting with --- YAML frontmatter ---. No outer markdown code fence.',
  ].join('\n');

  const userPrompt = `
Draft a punchy Uxcel-style micro-lesson.mdx for:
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
  concepts_introduced: ["<2-3 concise concepts>"]
  prerequisite_lesson_ids: ${JSON.stringify(lesson.prerequisite_lesson_ids)}
  has_interactive_flow: ${assetPlan.include_sim}
  has_quiz: ${assetPlan.include_quiz}
  has_artifact: ${assetPlan.include_artifact}
- Pick 2-4 natural, topic-specific ## section titles that fit the lesson's real concept (never force identical boilerplate headings). Target 350-550 words of concrete practitioner prose with real numbers and specific failure modes.
- Do NOT include a duplicate # H1 title in the MDX body; start sections at ##.
- Do NOT use <DepthToggle>, "Go Deeper" / <Accordions>, or raw ## Quick Check markdown quiz lists.
- Use native Fumadocs components (<Callout>, <Tabs>/<Tab>, <Steps>/<Step>). Never repeat the tab label ("Wrong Way" / "Right Way") inside the <Tab> body.
${repairFeedback ? `\n### REPAIR FEEDBACK FROM PREVIOUS ATTEMPT (FIX ALL OF THESE):\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.6, maxTokens: 8192 });
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:mdx|markdown)?\s*\n?/i, '')
    .replace(/\n?```\s*$/i, '')
    .trim();
}

async function generateCheatsheet(lesson, lessonMdx, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch cheatsheet builder.',
    'Return ONLY valid JSON with key: "cheatsheet_md".',
  ].join('\n');

  const userPrompt = `
Generate the 1-page cheatsheet.md for:
${JSON.stringify(lesson, null, 2)}

### Lesson Context
${lessonMdx.slice(0, 1400)}

### Skill: quiz-and-cheatsheet
${brain.skills.quizAndCheatsheet}

### Requirements
- "cheatsheet_md": Must include "# ${lesson.title} — 1-Page Field Card", at least 2 topic-fitted ## sections (e.g. Diagnostic Table, Decision Rules, Key Thresholds, Red Flags, Before You Ship), and at least 4 - [ ] checklist items.
${repairFeedback ? `\n### REPAIR FEEDBACK:\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 8192, jsonMode: true });
  return extractJson(raw).cheatsheet_md;
}

async function generateArtifact(lesson, lessonMdx, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch workplace artifact builder.',
    'Return ONLY valid JSON with key: "artifact_md".',
  ].join('\n');

  const userPrompt = `
Generate a copy-ready artifact.md for:
${JSON.stringify(lesson, null, 2)}

### Lesson Context
${lessonMdx.slice(0, 1400)}

### Skill: quiz-and-cheatsheet
${brain.skills.quizAndCheatsheet}

### Requirements
- "artifact_md": Must include YAML frontmatter (id, title, type, role_tags) and sections "## When to Use", "## Template", "## Worked Example".
- "## Template" MUST be a copy-ready structured template (Markdown table or labelled brief with explicit fill-in placeholders like [Target User], [Metric], [Owner]).
- "## Worked Example" MUST show a realistic filled-in version of that exact same structure.
${repairFeedback ? `\n### REPAIR FEEDBACK:\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 8192, jsonMode: true });
  return extractJson(raw).artifact_md;
}

async function generateCaseStudy(lesson, lessonMdx, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch case study teardown builder.',
    'Return ONLY valid JSON with key: "case_study_md".',
  ].join('\n');

  const userPrompt = `
Generate a realistic, practitioner-grade case-study.md for:
${JSON.stringify(lesson, null, 2)}

### Lesson Context
${lessonMdx.slice(0, 1400)}

### Skill: case-study-writer
${brain.skills.caseStudyWriter}

### Requirements
- "case_study_md": Must include exact sections "## Scenario & Constraints", "## Raw Input", "## Decision / Rewrite", "## Outcome & Takeaway".
- Use realistic numbers, authentic messy raw input, and concrete product trade-offs.
${repairFeedback ? `\n### REPAIR FEEDBACK:\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 8192, jsonMode: true });
  return extractJson(raw).case_study_md;
}

async function generateCapstone(lesson, lessonMdx, brain, repairFeedback = '') {
  const systemPrompt = [
    'You are the Product From Scratch capstone project builder.',
    'Return ONLY valid JSON with key: "capstone_md".',
  ].join('\n');

  const userPrompt = `
Generate a portfolio-worthy capstone.md for:
${JSON.stringify(lesson, null, 2)}

### Lesson Context
${lessonMdx.slice(0, 1400)}

### Skill: capstone-writer
${brain.skills.capstoneWriter}

### Requirements
- "capstone_md": Must include exact sections "## Project Brief", "## Required Deliverables", "## Self-Grading Rubric", "## Submission Template".
- "## Required Deliverables" must have at least 4 "- [ ]" checklist items.
- "## Self-Grading Rubric" must include a Markdown table evaluating 4-5 criteria.
${repairFeedback ? `\n### REPAIR FEEDBACK:\n${repairFeedback}` : ''}
`.trim();

  const raw = await callWriter({ systemPrompt, userPrompt, temperature: 0.5, maxTokens: 8192, jsonMode: true });
  return extractJson(raw).capstone_md;
}

async function generateProseBundle(lesson, assetPlan, brain, repairFeedback = '') {
  const lessonMdx = await generateLessonMdx(lesson, assetPlan, brain, repairFeedback);
  const cheatsheet_md = assetPlan.include_cheatsheet
    ? await generateCheatsheet(lesson, lessonMdx, brain, repairFeedback)
    : null;
  const artifact_md = assetPlan.include_artifact
    ? await generateArtifact(lesson, lessonMdx, brain, repairFeedback)
    : null;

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
- Derive steps[] directly from nodes[] and edges[] in logical traversal order: cover every key decision, branch, failure path, and outcome node (at least 75% of distinct nodes covered across steps[], no artificial fixed step cap).
- Each step must highlight its real active_node_ids / active_edge_ids and explain what happens on that exact transition.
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
- id: "${lesson.id}-quiz", scope: "lesson", target_id: "${lesson.id}", 3-4 scenario/rapid-fire questions.
- Every question MUST have EXACTLY 4 options (1 with is_correct: true, 3 with is_correct: false and non-empty tempting_wrong_reason).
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

${proseBundle.cheatsheet_md ? `--- cheatsheet.md ---\n${proseBundle.cheatsheet_md}\n` : ''}
${proseBundle.artifact_md ? `--- artifact.md ---\n${proseBundle.artifact_md}\n` : ''}
${proseBundle.case_study_md ? `--- case-study.md ---\n${proseBundle.case_study_md}\n` : ''}
${proseBundle.capstone_md ? `--- capstone.md ---\n${proseBundle.capstone_md}\n` : ''}
${interactiveBundle.sim_config ? `--- sim-config.json ---\n${JSON.stringify(interactiveBundle.sim_config, null, 2)}\n` : ''}
${interactiveBundle.quiz ? `--- quiz.json ---\n${JSON.stringify(interactiveBundle.quiz, null, 2)}\n` : ''}

Output JSON with lesson_id: "${lesson.id}", critic_model: "${brain.config.api.critic_model}", total_score, breakdown (hook_clarity, accuracy_depth, voice_micro_learning, quiz_diagram_artifact, schema_compliance), verdict ("PASS" if total_score >= ${brain.config.min_critic_score} else "FAIL"), and actionable_fixes.
`.trim();

  const raw = await callCritic({ systemPrompt, userPrompt, temperature: 0.2, maxTokens: 8192, jsonMode: true });
  return extractJson(raw);
}

function writeLessonBundle(lesson, assetPlan, proseBundle, interactiveBundle, criticReport) {
  const targetDir = path.resolve(ROOT, lesson.target_path);
  const diagramsDir = path.join(ROOT, 'public', 'diagrams');
  fs.mkdirSync(targetDir, { recursive: true });
  fs.mkdirSync(diagramsDir, { recursive: true });

  const written = [];

  const lessonMdxPath = path.join(targetDir, 'lesson.mdx');
  fs.writeFileSync(lessonMdxPath, `${proseBundle.lesson_mdx.trim()}\n`, 'utf8');
  written.push(lessonMdxPath);

  const assetPlanPath = path.join(targetDir, 'asset-plan.json');
  fs.writeFileSync(assetPlanPath, `${JSON.stringify(assetPlan, null, 2)}\n`, 'utf8');
  written.push(assetPlanPath);

  if (proseBundle.cheatsheet_md) {
    const p = path.join(targetDir, 'cheatsheet.md');
    fs.writeFileSync(p, `${proseBundle.cheatsheet_md.trim()}\n`, 'utf8');
    written.push(p);
  }
  if (proseBundle.artifact_md) {
    const p = path.join(targetDir, 'artifact.md');
    fs.writeFileSync(p, `${proseBundle.artifact_md.trim()}\n`, 'utf8');
    written.push(p);
  }
  if (proseBundle.case_study_md) {
    const p = path.join(targetDir, 'case-study.md');
    fs.writeFileSync(p, `${proseBundle.case_study_md.trim()}\n`, 'utf8');
    written.push(p);
  }
  if (proseBundle.capstone_md) {
    const p = path.join(targetDir, 'capstone.md');
    fs.writeFileSync(p, `${proseBundle.capstone_md.trim()}\n`, 'utf8');
    written.push(p);
  }
  if (interactiveBundle.sim_config) {
    const p = path.join(targetDir, 'sim-config.json');
    fs.writeFileSync(p, `${JSON.stringify(interactiveBundle.sim_config, null, 2)}\n`, 'utf8');
    written.push(p);
  }
  if (interactiveBundle.quiz) {
    const p = path.join(targetDir, 'quiz.json');
    fs.writeFileSync(p, `${JSON.stringify(interactiveBundle.quiz, null, 2)}\n`, 'utf8');
    written.push(p);
  }
  if (interactiveBundle.diagram_svg) {
    const p = path.join(diagramsDir, `${lesson.slug}.svg`);
    fs.writeFileSync(p, `${interactiveBundle.diagram_svg.trim()}\n`, 'utf8');
    written.push(p);
  }

  const criticPath = path.join(targetDir, 'critic-report.json');
  fs.writeFileSync(criticPath, `${JSON.stringify(criticReport, null, 2)}\n`, 'utf8');
  written.push(criticPath);

  // Sync chapter meta.json in exact modular curriculum order
  try {
    const curriculum = loadCurriculum();
    const course = (curriculum?.courses ?? []).find((c) => c.id === lesson.course_id);
    const chapter = (course?.chapters ?? []).find((ch) => ch.id === lesson.chapter_id);
    if (chapter) {
      const chapterDir = path.dirname(targetDir);
      const orderedPages = (chapter.lessons ?? [])
        .filter((l) => fs.existsSync(path.join(ROOT, l.target_path, 'lesson.mdx')))
        .map((l) => l.slug);
      const metaPath = path.join(chapterDir, 'meta.json');
      fs.writeFileSync(
        metaPath,
        `${JSON.stringify({ title: chapter.title, pages: orderedPages }, null, 2)}\n`,
        'utf8'
      );
      written.push(metaPath);
    }
  } catch (err) {
    console.warn(`[generate-lesson] Could not update chapter meta.json: ${err.message}`);
  }

  return written.map((f) => path.relative(ROOT, f));
}

async function main() {
  const { id, dryRun, forceAllAssets, onlyVisual } = parseArgs(process.argv.slice(2));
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

  const diagramsDir = path.join(ROOT, 'public', 'diagrams');

  if (onlyVisual) {
    const targetDir = path.resolve(ROOT, lesson.target_path);
    const assetPlanPath = path.join(targetDir, 'asset-plan.json');
    if (!fs.existsSync(assetPlanPath)) {
      throw new Error(`--only-visual requires existing asset-plan.json at ${assetPlanPath}`);
    }
    const existingPlan = JSON.parse(fs.readFileSync(assetPlanPath, 'utf8'));
    if (existingPlan.visual_type === 'napkin') {
      existingPlan.visual_type = 'editorial';
    }
    const contextParts = [];
    for (const fileName of ['case-study.md', 'capstone.md', 'lesson.mdx']) {
      const p = path.join(targetDir, fileName);
      if (fs.existsSync(p)) {
        contextParts.push(fs.readFileSync(p, 'utf8').slice(0, 700));
      }
    }
    console.log(`[generate-lesson] Step A: Building 8-layer Art Director brief for "${lesson.id}" (${lesson.slug})...`);
    const artBrief = await buildArtDirectedVisualPrompt(lesson, contextParts.join('\n\n'));
    existingPlan.visual_prompt = artBrief.art_directed_prompt;
    console.log(`[generate-lesson] Step B: Generating 16:9 visual (${artBrief.archetype}) for "${lesson.id}" (${lesson.slug})...`);
    const visualRes = await runOptionalAsset('visual', true, () =>
      generateVisual({
        prompt: artBrief.art_directed_prompt,
        negativePrompt: artBrief.negative_prompt,
        slug: lesson.slug,
        outDir: diagramsDir,
        lesson,
        archetype: artBrief.archetype,
      })
    );
    existingPlan.visual_asset = visualRes.value?.url ?? visualRes.value?.path ?? null;
    existingPlan.assets = existingPlan.assets || {};
    existingPlan.assets.visual = {
      status: visualRes.status,
      archetype: visualRes.value?.archetype || artBrief.archetype,
      ...(visualRes.value?.provider ? { provider: visualRes.value.provider } : {}),
      ...(visualRes.value?.path ? { path: visualRes.value.path } : {}),
      ...(visualRes.value?.url ? { url: visualRes.value.url } : {}),
      ...(visualRes.value?.width && visualRes.value?.height
        ? { width: visualRes.value.width, height: visualRes.value.height }
        : {}),
      ...(visualRes.value?.visual_score !== undefined
        ? { visual_score: visualRes.value.visual_score }
        : {}),
      ...(visualRes.value?.contains_text_or_gibberish !== undefined
        ? { contains_text_or_gibberish: visualRes.value.contains_text_or_gibberish }
        : {}),
      ...(visualRes.value?.retried !== undefined ? { retried: visualRes.value.retried } : {}),
      ...(visualRes.error ? { error: visualRes.error } : {}),
    };
    fs.writeFileSync(assetPlanPath, `${JSON.stringify(existingPlan, null, 2)}\n`, 'utf8');
    console.log('[generate-lesson] Updated asset-plan.json visual status:', JSON.stringify(existingPlan.assets.visual));
    if (visualRes.status !== 'generated') {
      process.exit(1);
    }
    process.exit(0);
  }

  const assetPlan = await planLessonAssets(lesson, brain);
  if (forceAllAssets) {
    assetPlan.include_sim = true;
    assetPlan.include_quiz = true;
    assetPlan.include_cheatsheet = true;
    assetPlan.include_artifact = true;
    if (assetPlan.visual_type === 'none' || assetPlan.visual_type === 'reactflow') {
      assetPlan.visual_type = 'editorial';
    }
  }
  assetPlan.visual_asset = null;
  console.log('[generate-lesson] Asset plan:', JSON.stringify(assetPlan));

  let visualStatus = { status: 'skipped_by_plan' };
  if (['editorial', 'poster', 'napkin'].includes(assetPlan.visual_type)) {
    const artBrief = await buildArtDirectedVisualPrompt(lesson, assetPlan.visual_prompt || '');
    assetPlan.visual_prompt = artBrief.art_directed_prompt;
    const visualRes = await runOptionalAsset('visual', true, () =>
      generateVisual({
        prompt: artBrief.art_directed_prompt,
        negativePrompt: artBrief.negative_prompt,
        slug: lesson.slug,
        outDir: diagramsDir,
        lesson,
        archetype: artBrief.archetype,
      })
    );
    assetPlan.visual_asset = visualRes.value?.url ?? visualRes.value?.path ?? null;
    visualStatus = {
      status: visualRes.status,
      archetype: visualRes.value?.archetype || artBrief.archetype,
      ...(visualRes.value?.provider ? { provider: visualRes.value.provider } : {}),
      ...(visualRes.value?.path ? { path: visualRes.value.path } : {}),
      ...(visualRes.value?.url ? { url: visualRes.value.url } : {}),
      ...(visualRes.value?.width && visualRes.value?.height
        ? { width: visualRes.value.width, height: visualRes.value.height }
        : {}),
      ...(visualRes.value?.visual_score !== undefined
        ? { visual_score: visualRes.value.visual_score }
        : {}),
      ...(visualRes.value?.contains_text_or_gibberish !== undefined
        ? { contains_text_or_gibberish: visualRes.value.contains_text_or_gibberish }
        : {}),
      ...(visualRes.value?.retried !== undefined ? { retried: visualRes.value.retried } : {}),
      ...(visualRes.error ? { error: visualRes.error } : {}),
    };
  }

  let assetStatuses = {};
  const itemType = lesson.type || 'lesson';

  for (let attempt = 0; attempt <= maxRepairs; attempt += 1) {
    console.log(`\n[generate-lesson] Generating "${lesson.id}" (type: ${itemType}, attempt ${attempt + 1}/${maxRepairs + 1})...`);
    const lessonMdx = await generateLessonMdx(lesson, assetPlan, brain, repairFeedback);
    const cheatsheetRes = await runOptionalAsset(
      'cheatsheet',
      assetPlan.include_cheatsheet,
      (fb) => generateCheatsheet(lesson, lessonMdx, brain, [repairFeedback, fb].filter(Boolean).join('\n')),
      validateCheatsheetInline
    );
    const artifactRes = await runOptionalAsset(
      'artifact',
      assetPlan.include_artifact,
      (fb) => generateArtifact(lesson, lessonMdx, brain, [repairFeedback, fb].filter(Boolean).join('\n')),
      validateArtifactInline
    );
    const caseStudyRes = await runOptionalAsset(
      'case_study',
      itemType === 'case_study',
      (fb) => generateCaseStudy(lesson, lessonMdx, brain, [repairFeedback, fb].filter(Boolean).join('\n')),
      validateCaseStudyInline
    );
    const capstoneRes = await runOptionalAsset(
      'capstone',
      itemType === 'capstone',
      (fb) => generateCapstone(lesson, lessonMdx, brain, [repairFeedback, fb].filter(Boolean).join('\n')),
      validateCapstoneInline
    );
    const proseBundle = {
      lesson_mdx: lessonMdx,
      cheatsheet_md: cheatsheetRes.value,
      artifact_md: artifactRes.value,
      case_study_md: caseStudyRes.value,
      capstone_md: capstoneRes.value,
    };

    const simRes = await runOptionalAsset(
      'sim',
      assetPlan.include_sim,
      (fb) => generateSimConfig(lesson, proseBundle, brain, [repairFeedback, fb].filter(Boolean).join('\n')),
      validateSimInline
    );
    const quizRes = await runOptionalAsset(
      'quiz',
      assetPlan.include_quiz,
      (fb) => generateQuiz(lesson, proseBundle, brain, [repairFeedback, fb].filter(Boolean).join('\n')),
      validateQuizInline
    );

    assetStatuses = {
      lesson: { status: 'generated' },
      visual: visualStatus,
      sim: { status: simRes.status, ...(simRes.error ? { error: simRes.error } : {}) },
      quiz: { status: quizRes.status, ...(quizRes.error ? { error: quizRes.error } : {}) },
      cheatsheet: { status: cheatsheetRes.status, ...(cheatsheetRes.error ? { error: cheatsheetRes.error } : {}) },
      artifact: { status: artifactRes.status, ...(artifactRes.error ? { error: artifactRes.error } : {}) },
      case_study: { status: caseStudyRes.status, ...(caseStudyRes.error ? { error: caseStudyRes.error } : {}) },
      capstone: { status: capstoneRes.status, ...(capstoneRes.error ? { error: capstoneRes.error } : {}) },
    };
    assetPlan.assets = assetStatuses;

    const interactiveBundle = { sim_config: simRes.value, quiz: quizRes.value };
    lastCritic = await gradeBundle(lesson, proseBundle, interactiveBundle, brain);

    writtenFiles = writeLessonBundle(lesson, assetPlan, proseBundle, interactiveBundle, lastCritic);
    if (assetPlan.visual_asset) {
      writtenFiles.push(assetPlan.visual_asset.replace(/^\//, 'public/'));
    }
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
  console.log('Asset Status Table:');
  for (const [k, v] of Object.entries(assetStatuses)) {
    const detail = v.error ? ` (${v.error})` : v.path ? ` (${v.path})` : '';
    console.log(`  - ${k.padEnd(11)}: ${v.status}${detail}`);
  }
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
