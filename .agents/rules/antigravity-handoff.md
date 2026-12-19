# Antigravity Handoff Log Rule

Whenever a significant change is made to `app/`, `components/`, `README.md`, `AGENTS.md`, or `.ai/curriculum.yaml`, append a brief 3-line timestamped entry to `.ai/memory/handoff-log.md`:

```markdown
- **Date**: YYYY-MM-DD HH:MM TZ
- **What changed**: <concise summary of the change>
- **Impact on Content Engine**: <how this affects content generation, MDX components, paths, or schema — or "None">
```

If `.ai/memory/handoff-log.md` does not exist yet, create it when logging the first change.
