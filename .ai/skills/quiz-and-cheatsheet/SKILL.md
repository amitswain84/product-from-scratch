---
name: quiz-and-cheatsheet
description: Creates scenario micro-quizzes, Spot-the-Bug audits, X-Ray annotations, 1-page cheat sheets, and reusable workplace artifacts.
---

# Quiz and Cheatsheet Skill

> **Model Note**: Model IDs are configured in `.ai/engine-config.json` and can be swapped easily before Phase 3 testing.

## Instructions
1. **Scenario Micro-Quizzes**:
   - Every lesson quiz has 3–5 realistic scenario questions.
   - Each wrong option must include a `tempting_wrong_reason` explaining why it fails in production.
2. **1-Page Scannable `cheatsheet.md`**:
   - Include the core mental model + 3 red flags + 1 quick checklist.
3. **Reusable Workplace `artifact.md` (or `.csv`)**:
   - Generate a practical, copy-ready template (PRD, UX audit rubric, AI eval table, discovery script) — never empty placeholders with fluff.
4. **Write Boundary**: Write strictly inside `content/**`.
