---
name: quiz-and-cheatsheet
description: Creates short rapid-fire micro-quizzes, 1-page cheat sheets, and reusable workplace artifacts.
---

# Quiz and Cheatsheet Skill

> **Model Note**: Model IDs are configured in `.ai/engine-config.json`.

## Instructions
1. **Short Rapid-Fire Micro-Quizzes (`quiz.json`)**:
   - Cap quizzes at **3–5 questions** total.
   - **70–80% short rapid-fire questions**: 1–2 sentences max `prompt`, punchy options under ~12 words each (`scenario` optional or `null`).
   - Allow **at most 1 short scenario question** per lesson.
   - Every wrong option must include a crisp `tempting_wrong_reason` (**1 concise sentence** explaining why it fails in production).
2. **1-Page Scannable `cheatsheet.md`** *(when planned)*:
   - Include `# <Title> — 1-Page Field Card`, `## Core Mental Model`, `## 3 Red Flags to Watch For`, and `## Quick Action Checklist` (`- [ ]` items).
3. **Reusable Workplace `artifact.md`** *(when planned)*:
   - Generate a practical, copy-ready template (PRD, UX audit rubric, AI eval table, discovery script) — never empty placeholders with fluff.
4. **Write Boundary**: Write strictly inside `content/**`.
