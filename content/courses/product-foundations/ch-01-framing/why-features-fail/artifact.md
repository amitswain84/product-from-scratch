---
id: pf-01-01-artifact
title: Feature Validation Brief
type: template
role_tags:
  - product-manager
  - product-designer
  - ai-product-manager
---

## When to Use
Use this brief before any feature enters sprint planning, design, or stakeholder approval. It is required when a new feature is requested, when roadmap capacity is being allocated, or when early prototype tests show low engagement. Complete it collaboratively with product, design, and engineering to prevent the feature-factory trap.

## Template
| Field | Guidance | Your Answer |
|-------|----------|-------------|
| Feature Title | Working name of the proposed feature | |
| Proposed By / Date | Who is requesting it and when | |
| User Problem | One sentence describing the user's pain. Do not mention your product or a solution. | |
| Evidence of Problem | Customer interview quotes, support tickets, analytics, or observational data proving the pain exists | |
| Current Workaround | How users solve this problem today without your product | |
| Success Metric | A behavioral metric (e.g., weekly active users, task completion rate), not a launch milestone | |
| Validation Method | How you will test demand before building (user interviews, fake door test, prototype, concierge MVP) | |
| Go / No-Go Criteria | Specific threshold that must be met to proceed (e.g., 8/10 interviewees say they would pay/use weekly) | |
| Owner | Who is accountable for validating and, if approved, delivering | |

## Worked Example
**Scenario:** A SaaS team proposes a "team availability heatmap" with drag-and-drop scheduling and AI meeting suggestions.

| Field | Guidance | Your Answer |
|-------|----------|-------------|
| Feature Title | Working name of the proposed feature | Team Availability Heatmap |
| Proposed By / Date | Who is requesting it and when | Head of Product, 2024-01-15 |
| User Problem | One sentence describing the user's pain. Do not mention your product or a solution. | Remote team members spend 30+ minutes per week emailing back and forth to find overlapping working hours. |
| Evidence of Problem | Customer interview quotes, support tickets, analytics, or observational data proving the pain exists | 12 of 15 customer interviews mentioned scheduling friction; support tickets tagged "scheduling" increased 40% QoQ. |
| Current Workaround | How users solve this problem today without your product | Manual time-zone spreadsheets and Slack threads asking "when are you free?" |
| Success Metric | A behavioral metric (e.g., weekly active users, task completion rate), not a launch milestone | % of teams scheduling a meeting within 5 minutes of opening the tool; target 60% within 30 days. |
| Validation Method | How you will test demand before building (user interviews, fake door test, prototype, concierge MVP) | Fake door: add a "See team availability" button in nav; track click-through and run 5 discovery interviews with clickers. |
| Go / No-Go Criteria | Specific threshold that must be met to proceed (e.g., 8/10 interviewees say they would pay/use weekly) | Go if 7/10 interviewed users say they would use it weekly AND fake door click-through exceeds 5%. |
| Owner | Who is accountable for validating and, if approved, delivering | Product Manager: Alex Rivera |

**Outcome:** The fake door test showed only 2% click-through and interviews revealed users already use calendar invites. Decision: No-Go. Saved three months of engineering time.
