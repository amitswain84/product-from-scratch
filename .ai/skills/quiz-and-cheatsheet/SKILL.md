---
name: quiz-and-cheatsheet
description: Creates short rapid-fire micro-quizzes, 1-page cheat sheets, and authentic workplace artifacts.
---

# Quiz and Cheatsheet Skill

> **Model Note**: Model IDs are configured in `.ai/engine-config.json`.

## Instructions
1. **Short Rapid-Fire Micro-Quizzes (`quiz.json`)**:
   - Cap quizzes at **3–5 questions** total.
   - **Exactly 4 options per question** (1 correct + 3 realistic traps).
   - **70–80% short rapid-fire questions**: 1–2 sentences max `prompt`, punchy options under ~12 words each (`scenario` optional or `null`).
   - Allow **at most 1 short scenario question** per lesson.
   - Every wrong option (`is_correct: false`) must include a crisp `tempting_wrong_reason` (**1 concise sentence** explaining why it fails in production).
2. **1-Page Scannable `cheatsheet.md`** *(when planned)*:
   - Adapt the format to the lesson topic (e.g., *Diagnostic Table*, *Decision Rules*, *Key Formulas / Thresholds*, *Red Flags*, *Before You Ship*) — never force identical boilerplate headings across lessons.
   - Include `# <Title> — 1-Page Field Card`, **at least 2 `##` sections**, and **at least 4 `- [ ]` checklist items** for `<InteractiveChecklist>`.
3. **Authentic Workplace `artifact.md`** *(when planned)*:
   - `## When to Use`: 2–3 lines on the exact decision point.
   - `## Template`: Must be a copy-ready structured template (Markdown table or labelled brief with explicit fill-in placeholders like `[Target User]`, `[Metric]`, `[Owner]`).
   - `## Worked Example`: Must show a realistic, filled-in version of that **exact same** template structure with concrete numbers and decisions.
4. **Write Boundary**: Write strictly inside `content/**`.
