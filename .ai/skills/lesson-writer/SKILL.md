---
name: lesson-writer
description: Drafts punchy Uxcel-style Failure-First micro-learning PM and Product Design lessons in MDX using Fumadocs components.
---

# Lesson Writer Skill

> **Model Note**: Model IDs (`writer_model`, `critic_model`) are configured in `.ai/engine-config.json` and can be swapped easily before testing.

## Micro-Lesson Structure (Strict)
- **Rule**: `1 lesson = 1 failure mode + 1 mental model + 1 concrete takeaway` (target **3–5 minutes** reading time; **~60–90 words max per section**).
- **No Duplicate `# H1`**: Start `lesson.mdx` body sections at `##` (Fumadocs renders the frontmatter `title` automatically).
- **No Stacked `DepthToggle` Boxes**: Write at one clear, practical default level. Use `<Accordions><Accordion title="Go Deeper">...</Accordion></Accordions>` only 1–2 times if a specific edge case or senior trade-off genuinely adds value.
- **Native Fumadocs Components**:
  - `<Callout type="warn|info|tip">` for the failure hook, mental model callout, or key takeaway.
  - `<Tabs items={['Wrong Way', 'Right Way']}><Tab value="Wrong Way">...</Tab><Tab value="Right Way">...</Tab></Tabs>` for side-by-side contrasts.
  - `<Steps><Step>...</Step></Steps>` for concise step-by-step frameworks or teardowns.
- **No Raw `## Quick Check` Markdown Lists**: Quizzes live exclusively in `quiz.json` and render via `<QuizRunner>`.

## Guardrails
- Keep paragraphs short (2–4 lines max), scannable, and concrete. Zero textbook fluff.
- Never repeat concepts already listed in `.ai/memory/covered-concepts.json`; reference earlier mental models instead.
- Check `.ai/memory/style-instincts.md` and apply every logged rule.
- Write strictly inside `content/**`.
