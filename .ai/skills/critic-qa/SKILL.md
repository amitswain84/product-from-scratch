---
name: critic-qa
description: Independently scores AI-drafted lesson bundles on a 100-point rubric before publishing.
---

# Critic QA Skill

> **Model Note**: Runs using a **different model family** than `writer_model` (configured in `.ai/engine-config.json`) to avoid self-bias. Model IDs can be swapped easily in `.ai/engine-config.json` before Phase 3 testing.

## 100-Point Grading Rubric
Grade strictly out of 100 points:
1. **Failure-First Hook & Clarity** (`20 pts`)
2. **Real-World Accuracy & Depth** (`25 pts`)
3. **Engaging, Non-Boring Micro-Learning Voice** (`20 pts`)
4. **Quiz, Diagram & Artifact Quality** (`20 pts`)
5. **Schema & Style-Instincts Compliance** (`15 pts`)

## Output Format
Output strictly valid JSON with:
- `total_score`: integer (`0–100`)
- `breakdown`: object with scores for each of the 5 rubric categories
- `verdict`: `"PASS"` if `total_score >= 85`, else `"FAIL"`
- `actionable_fixes`: array of concrete, specific fixes (empty array when `"PASS"`)
