---
name: lesson-writer
description: Drafts punchy Uxcel-style Failure-First micro-learning PM and Product Design lessons in MDX using Fumadocs components.
---

# Lesson Writer Skill

> **Model Note**: Model IDs (`writer_model`, `critic_model`) are configured in `.ai/engine-config.json` and can be swapped easily before testing.

## Micro-Lesson Structure (Strict)
- **Rule**: Pick **2–4 natural, topic-specific `##` section titles** that fit the lesson's real concept (e.g., diagnostic teardown, decision framework, worked numbers, trade-offs, pitfalls, or action checklist) — do NOT force identical generic headers (`Failure Mode`, `Mental Model`, `Playbook`) on every lesson. Target **350–550 words** of sharp practitioner prose (~3–5 minutes reading time).
- **Practitioner Voice**: Use concrete numbers, specific production failure modes, and sharp trade-offs. Zero generic textbook fluff.
- **No Duplicate `# H1`**: Start `lesson.mdx` body sections at `##` (Fumadocs renders the frontmatter `title` automatically). Every `##` section should map to a crisp Learning Card.
- **No `Go Deeper` / `DepthToggle` Boxes**: Write at one clear, practical practitioner level. Do NOT use `<DepthToggle>` or `<Accordions><Accordion title="Go Deeper">`.
- **Native Fumadocs Components**:
  - `<Callout type="warn|info|tip">` for the failure hook, mental model callout, or key takeaway.
  - `<Tabs items={['Wrong Way', 'Right Way']}><Tab value="Wrong Way">...</Tab><Tab value="Right Way">...</Tab></Tabs>` for side-by-side contrasts. **Never repeat the tab label** (`Wrong Way` / `Right Way`) inside the `<Tab>` body since the tab header already displays it.
  - `<Steps><Step>...</Step></Steps>` for **every** step-by-step teardown, playbook, or takeaway checklist (never plain numbered lists for action steps).
- **No Raw `## Quick Check` Markdown Lists**: Quizzes live exclusively in `quiz.json` and render via `<QuizRunner>`.

## Guardrails
- Keep paragraphs short (2–4 lines max), scannable, and concrete.
- Never repeat concepts already listed in `.ai/memory/covered-concepts.json`; reference earlier mental models instead.
- Check `.ai/memory/style-instincts.md` and apply every logged rule.
- Write strictly inside `content/**`.
