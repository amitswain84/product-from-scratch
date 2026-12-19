---
id: pf-01-02-onboarding-funnel-audit
title: Onboarding Funnel Drop-off Audit Template
type: workplace_artifact
role_tags:
  - product-manager
  - product-designer
  - product-analyst
---

## When to Use
Use this template when activation is below target, signups are not converting to active users, or you need to diagnose where users abandon onboarding. Run it before redesigning onboarding flows, after launching a new acquisition channel, or during quarterly activation reviews.

## Template
| Funnel Step | User Action | Drop-off % | Primary Friction Hypothesis | Intent Segment | Recommended Fix | Owner | Status |
|-------------|-------------|------------|-----------------------------|----------------|-----------------|-------|--------|
| Signup → Step 1 | | | | | | | |
| Step 1 → Step 2 | | | | | | | |
| Step 2 → Core Action | | | | | | | |
| Core Action → Week 2 Return | | | | | | | |

**Activation metrics to capture**
- Total signups (period)
- Core action definition
- Activation window (e.g., 7 days)
- Activation rate = Core action completers ÷ Total signups
- Time-to-value (median minutes/hours to core action)

## Worked Example
**Context:** TaskFlow signs up 4,000 users weekly. Only 620 finish setup; 310 return in week two.

| Funnel Step | User Action | Drop-off % | Primary Friction Hypothesis | Intent Segment | Recommended Fix | Owner | Status |
|-------------|-------------|------------|-----------------------------|----------------|-----------------|-------|--------|
| Signup → Connect Integration | Connect first integration | 40% | Integration setup requires API keys; too technical | IT / Admin | Offer pre-built templates or skip until later | PM | To do |
| Connect Integration → Invite Teammates | Invite teammates | 35% | Users don't see value in inviting before trying solo | Collaborator | Defer invite until after first project | Designer | To do |
| Invite Teammates → Create First Project | Create first project | 25% | Blank slate; no sample data | Creator | Provide sample project on first login | PM | To do |
| Create First Project → Week 2 Return | Return in week 2 | ~50% of activated | No habit trigger or follow-up email | All | Add week-1 value email and in-app nudge | PM | To do |

**Read:** Activation rate = 620 ÷ 4,000 = 15.5%. The largest leak is at Connect Integration (40% drop). Fix that gate first, then measure week-2 return for activated vs. non-activated users.
