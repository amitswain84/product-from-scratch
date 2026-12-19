# Path Locks & Repository Guardrails

1. **AI Branch Write Lock**: Any branch named `ai/*` may **ONLY** modify files under:
   - `content/**`
   - `public/diagrams/**`
   - `.ai/memory/**`
2. **Secret Protection**: Never commit `.env`, `.env.local`, `.env*.local`, or API keys.
3. **Preserve Atomic Commits**: Never squash-merge AI PRs. Always preserve atomic commits via merge commit or rebase.
4. **Single Source of Truth for Courses**: Never duplicate courses across paths. Courses live once in `content/courses/<course-slug>/` and are referenced by ID in `.ai/curriculum.yaml`.
