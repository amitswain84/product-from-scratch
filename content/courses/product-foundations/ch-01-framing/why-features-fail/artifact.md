---
id: pf-01-01-artifact
title: Problem-First Feature Validation Template
type: artifact
role_tags: ["ai-product-manager", "product-designer"]
---

## When to Use

Use this template before any feature is added to the roadmap, sprint, or PRD. It is designed to catch Solution Bias early—when a stakeholder, executive, or teammate proposes a solution (e.g., "build a dashboard," "add an AI chatbot," "create an export button") before the underlying problem has been validated.

Run this artifact during:
- Stakeholder feature requests
- Discovery and problem framing workshops
- PRD kickoff reviews
- Roadmap prioritization sessions

Do not use this after design or engineering has started. By then, sunk cost makes it too easy to ship a feature nobody needs.

## Template

### 1. Feature Request
**Proposed solution:** _________________________________  
**Requested by:** _____________________________________  
**Date:** _____________________________________________

### 2. Problem Framing (Answer Before Evaluating the Solution)
**Job-to-be-done:** What is the user trying to accomplish?  
_____________________________________________________

**Current workaround:** How do they solve it today without your product?  
_____________________________________________________

**Pain intensity (1–5):** How painful is the current workaround?  
[ ] 1 – Minor annoyance  
[ ] 2 – Occasional friction  
[ ] 3 – Regular workaround needed  
[ ] 4 – Blocks core workflow weekly  
[ ] 5 – Blocks core workflow daily

**Evidence of problem:** Customer interviews, support tickets, analytics, or sales notes proving this pain exists.  
_____________________________________________________

### 3. Decision Gate
**Can you articulate the pain without mentioning your proposed feature?**  
[ ] Yes  [ ] No

**If no, stop.** Reframe the problem before proceeding.

**Success metric:** How will you know the problem is solved (not just that the feature was shipped)?  
_____________________________________________________

**Go / No-Go:**  
[ ] Go – Problem is real, painful, and validated  
[ ] No-Go – Problem is unproven; do not build  
[ ] Reframe – Revisit problem framing with user research

## Worked Example

**Scenario:** A sales leader asks the product team to build an executive dashboard because "leadership needs better visibility."

### Filled Template

**1. Feature Request**  
Proposed solution: Executive dashboard with pipeline charts and rep leaderboards  
Requested by: VP of Sales  
Date: 2024-01-15

**2. Problem Framing**  
Job-to-be-done: Sales leadership wants to identify at-risk deals before end-of-quarter so they can intervene.  
Current workaround: Reps update Salesforce manually; leadership pulls reports every Friday and emails reps individually.  
Pain intensity (1–5): [x] 4 – Blocks core workflow weekly  
Evidence of problem: 12 support tickets about delayed reporting; 3 churned accounts cited "lack of visibility" as a factor; sales leadership spends 6 hours/week compiling manual reports.

**3. Decision Gate**  
Can you articulate the pain without mentioning your proposed feature?  
[x] Yes  
Success metric: Reduce time-to-identify at-risk deals from 5 days to <24 hours; decrease leadership manual reporting time by 80%.  
Go / No-Go: [x] Go – Problem is real, painful, and validated

**Insight:** The team did not commit to a dashboard. They committed to solving "identify at-risk deals faster." The dashboard may still be the answer, but now it is tied to a validated problem and a measurable outcome, not a stakeholder's solution request.
