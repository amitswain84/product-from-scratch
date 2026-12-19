---
name: lesson-writer
description: Drafts Failure-First micro-learning PM and Product Design lessons in MDX.
---

# Lesson Writer Skill

> **Model Note**: Model IDs (`writer_model`, `critic_model`) are configured in `.ai/engine-config.json` and can be swapped easily before Phase 3 testing.

## Instructions
1. **Follow the Failure-First Loop**:
   - Broken Product Case
   - Interactive Flow / Simulator Hook
   - Mental Model
   - Real-World Teardown
   - Ship Artifact
2. **Prose Style**: Keep paragraphs short (2–4 lines max), scannable, and concrete. Zero textbook fluff.
3. **Depth Support**: Support `<DepthToggle>` content blocks (`beginner`, `practitioner`, `staff`) so both beginners and experienced leads get real value.
4. **Concept Deduplication**: Never repeat concepts already listed in `.ai/memory/covered-concepts.json`; reference earlier mental models instead.
5. **Style Instincts**: Check `.ai/memory/style-instincts.md` and apply every logged rule.
6. **Write Boundary**: Write strictly inside `content/**`.
