# Product From Scratch (`productfromscratch.tech`)

## Project Identity
**Product From Scratch** (`productfromscratch.tech`) is an open-source Product Management & Product Design curriculum taking learners from fundamentals to AI-native building — covering PM, Product Design, AI-Native UX, and overlapping Career Paths & Skill Paths.

## Architecture
- **Stack**: Hybrid Git-First architecture built on Next.js + Fumadocs + Tailwind CSS + Shadcn UI.
- **Content & Automation**: All curriculum content lives in Git. An autonomous AI Content Engine runs on GitHub Actions using NVIDIA NIM (`integrate.api.nvidia.com/v1`) and opens **Draft PRs** with **6 atomic commits per lesson**.
- **Merge Policy**: Rebase or merge commit only — **never squash-merge** AI Content Engine PRs.

## Write Boundaries
- **AI Content Engine write zone**: `content/**`, `public/diagrams/**`, `.ai/memory/**`
- **Human / Antigravity write zone**: `app/**`, `components/**`, `lib/**`, `README.md`, `package.json`, `.agents/**`, `AGENTS.md`
- **Shared control file**: `.ai/curriculum.yaml` — Humans edit structure; the AI Content Engine only flips `status` to `published` via post-merge action.

## Pedagogical Principle
**Failure-First Micro-Learning**:
1. Broken Product Case
2. Interactive Flow / Simulator
3. Mental Model
4. Real-World Teardown
5. Ship Artifact

Keep prose as short, scannable paragraphs with zero textbook fluff.

## Mandatory Rules
Always follow:
- `.agents/rules/path-locks.md`
- `.agents/rules/antigravity-handoff.md`

---

# Fumadocs

This site is built with [Fumadocs](https://fumadocs.dev) on Next.js. The APIs and conventions of Fumadocs may differ from your training data, so check its docs for the task at hand:

- Writing pages: https://fumadocs.dev/docs/next/markdown.md
- Organizing pages and folders: https://fumadocs.dev/docs/next/page-conventions.md
- Customizing the UI: https://fumadocs.dev/docs/next/guides/customize-ui.md
- Changing the theme and colors: https://fumadocs.dev/docs/ui/theme.md
- Upgrading Fumadocs: https://fumadocs.dev/docs/next/upgrade.md
- Other tasks: https://fumadocs.dev/llms.txt lists every docs page.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
