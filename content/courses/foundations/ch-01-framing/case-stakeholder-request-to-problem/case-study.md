## Scenario & Constraints

CargoFlow is a Series B freight-management SaaS with 45 employees, $4.2M ARR, and a six-person engineering team split across two squads. I’m the sole PM on the growth squad; the other PM owns checkout. We’re mid-sprint with two engineers committed to a checkout redesign that leadership has promised for Q3. Pulling them off would slip that launch by at least two weeks.

The VP of Sales, Dana Myles, needs the Pacific Freight Co. renewal signed by Friday. Pacific is a $320K ARR account—18% of our revenue. Dana’s board meeting is Monday morning, and she says she needs “Slack integration” to show rep activity. If we say no, she’ll escalate to the CEO. If we say yes and miss Friday, we lose the renewal.

Hard constraints:
- Engineering capacity: 0 available engineers this sprint; security review for any new integration takes 10 business days (SOC II Type II in progress).
- Timeline: Friday 5:00 p.m. hard stop.
- Baseline metrics: Day-7 activation is 18.4%; enterprise churn was 9.1% last quarter. Sales reps log activity in CargoFlow only 34% of the time; most still work out of spreadsheets and email.

## Raw Input

Slack message from Dana Myles (VP of Sales) at 4:47 p.m., #sales-leadership, cc’d to CEO and CRO:

> hey product team we NEED a slack integration by friday or we lose pacific freight. they want to see rep activity in slack where their reps already live. our current dashboard is useless and nobody logs in. can you scope this and get it on the roadmap? board meeting monday so this is urgent. thanks!

Attached link: a half-written Notion doc titled “Slack Integration PRD (DRAFT)” with one line: “Push notifications for deal stage changes + daily standup summary.” No success metrics, no user stories, no engineering estimates. A separate email from a sales manager says reps “don’t have time to open another tab” but also that “Slack is too noisy” and they “just want a report before Monday.”

## Decision / Rewrite

I did not file a Jira ticket. I did not say yes or no to Slack. Instead, I booked a 15-minute sync with Dana and ran a quick problem extraction:

1. What decision are you making Monday? (Board approval of renewal.)
2. What data do you need to make that decision? (Rep pipeline coverage, email response rates, at-risk deals.)
3. How do you get that data today? (Manual CSV exports from CargoFlow, four hours every Monday morning, stale by 10 a.m.)
4. Why Slack? (Because reps live there, but really because it’s the fastest way she knows to get visibility.)

Reframed problem: Sales leadership lacks same-day visibility into rep activity before board reviews; the current manual export process takes four hours and produces stale data. Slack was a proposed solution, not the problem.

What I rejected:
- Building a Slack integration by Friday (impossible: security review alone is 10 days; zero engineering capacity).
- Expanding scope to include deal-stage notifications (would require backend webhook work and design).

What I chose:
- Wrote a one-page discovery brief titled “Rep Activity Visibility for Board Review” with problem statement, success metric (board pack prep under 30 minutes), and a two-track solution.
- Track A (deliver by Friday): A lightweight “Rep Activity Digest” email sent Sunday night, plus a one-click CSV export already in the product but hidden behind a feature flag. No new engineering work; I configured the send grid myself using an existing internal script.
- Track B (Q3): Proper Slack integration after security review, scoped with engineering and design.

I shared the brief with Dana, the CEO, and engineering lead before end of day Friday. Dana signed off because she got what she actually needed (Monday board data) without me promising a feature we couldn’t deliver.

## Outcome & Takeaway

Pacific Freight renewed the $320K ARR contract. Board pack prep time dropped from four hours to 22 minutes, measured by sales ops the following Monday. The Slack integration was built in Q3 after security review; adoption reached 12% of enterprise users in the first month—confirming that Slack was the wrong vehicle for the core problem.

The discovery brief took 90 minutes to write and one day to align stakeholders. It became the template we now use whenever an executive brings a fully formed feature request.

Takeaways:
- Stakeholders bring fixes, not problems. Your job is to name the pain before anyone writes a ticket.
- A discovery brief is a political tool: it converts an urgent demand into shared understanding without saying “no” outright.
