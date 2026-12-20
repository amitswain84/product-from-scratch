# Case Study: Turning a Stakeholder Request into a Problem — 1-Page Field Card

## The Trap: Solution-First Stakeholder Requests
Stakeholders arrive with fixes, not pains. A VP demanding a Slack integration by Friday is really asking for visibility into rep activity before Monday’s board meeting. If you file a Jira ticket and scope APIs, you’ve accepted an unnamed problem.

## Diagnostic Table: Request vs. Problem
| Stakeholder Says | Underlying Problem | Discovery Question |
|---|---|---|
| \"Build Slack integration by Friday.\" | Reps’ activity is invisible before the board meeting. | Which reps, which activity metrics, and what decision does the board need? |
| \"It’s urgent or we lose the renewal.\" | Trust gap with the enterprise customer. | What specific usage data would save the renewal? |

## Decision Rules: Pause the Build When…
- The deadline carries a threat (\"…or we lose the deal\").
- The solution is named before the problem.
- No measurable outcome or success metric is defined.
- The stakeholder prescribes APIs, schema, or UI.

## Discovery Brief Anatomy
- **Stakeholder:** [Name / Role]
- **Requested Solution:** [Feature]
- **Stated Deadline:** [Date]
- **Underlying Problem:** [One measurable pain statement]
- **Target User:** [Who is affected]
- **Success Metric:** [Metric + target]
- **Owner:** [PM name]

## Red Flags
- Feature + deadline delivered in one message.
- No customer evidence or usage data attached.
- Stakeholder bypasses product and goes straight to engineering.

## Before You Ship
- [ ] Strip the solution from the request.
- [ ] Interview the stakeholder for the pain behind the feature.
- [ ] Define the problem in one measurable sentence.
- [ ] Write a discovery brief before opening Jira.
- [ ] Align on the success metric with the stakeholder.
