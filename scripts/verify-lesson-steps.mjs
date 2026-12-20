#!/usr/bin/env node
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadCurriculum } from './lib/curriculum-loader.mjs';
import { parseLessonToSteps } from '../lib/lesson-steps.ts';

const TARGET_IDS = ['s1-01-01', 's1-01-06'];

function main() {
  const curriculum = loadCurriculum();
  const byId = new Map(curriculum.lessons.map((l) => [l.id, l]));

  for (const id of TARGET_IDS) {
    const lesson = byId.get(id);
    assert.ok(lesson, `Lesson ${id} not found in curriculum`);

    const deck = parseLessonToSteps(path.resolve(process.cwd(), lesson.target_path), {
      id: lesson.id,
      slug: lesson.slug,
      skillId: lesson.course_id,
      title: lesson.title,
      itemType: lesson.type,
      level: lesson.level,
      goal: lesson.goal,
    });

    const concepts = deck.steps.filter((s) => s.type === 'concept');
    assert.ok(concepts.length >= 2, `${id}: expected >= 2 concept steps`);
    for (const c of concepts) {
      assert.ok(c.markdown.trim().length > 0, `${id}: empty concept step "${c.title}"`);
    }

    const hook = deck.steps.find((s) => s.type === 'hook');
    assert.ok(hook, `${id}: missing hook step`);
    if (hook.imageUrl) {
      assert.match(
        hook.imageUrl,
        /^\/diagrams\/[a-z0-9-]+\.(png|webp|jpg|svg)\?v=[a-f0-9]{8}$/,
        `${id}: malformed imageUrl "${hook.imageUrl}"`
      );
    }

    const quizSteps = deck.steps.filter((s) => s.type === 'quiz');
    assert.ok(quizSteps.length >= 1, `${id}: expected >= 1 quiz step`);
    quizSteps.forEach((q, idx) => {
      assert.equal(q.questionIndex, idx + 1, `${id}: quiz questionIndex mismatch`);
      assert.equal(q.totalQuestions, quizSteps.length, `${id}: quiz totalQuestions mismatch`);
    });

    console.log(`\n=== ${deck.id} (${deck.itemType}) — ${deck.title} ===`);
    console.log(`totalSteps: ${deck.totalSteps} | estimatedMinutes: ${deck.estimatedMinutes} | imageUrl: ${hook.imageUrl || 'none'}`);
    deck.steps.forEach((step, idx) => {
      const extra = step.type === 'concept' ? ` [tab: "${step.tabLabel}"]` : '';
      console.log(`  ${String(idx + 1).padStart(2, ' ')}. [${step.type}] ${step.title}${extra}`);
    });
  }

  console.log('\nPASS: All lesson-steps assertions succeeded.');
}

main();
