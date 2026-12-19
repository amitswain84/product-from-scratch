# Design System (`productfromscratch.tech`)

## Aesthetic Direction
High-contrast monochromatic editorial product lab inspired by:
- **Cal.com**: Monochromatic grid and `1px` hairline borders.
- **Linear**: Dense, keyboard-first UI (`Cmd+K`).
- **Mintlify / Stripe Docs**: 3-column reading layout, `65–68ch` prose width, and `960px` breakout containers for interactive diagrams/simulators.
- **Untitled UI / Magic UI**: Structured bento grids.

## Color Tokens
- **Light Mode**:
  - Canvas: `#FFFFFF`
  - Subtle surface: `#F9FAFB`
  - 1px borders: `#E5E7EB`
  - Primary ink: `#09090B`
  - Muted ink: `#52525B`
- **Dark Mode (Default for Labs)**:
  - Canvas: `#09090B`
  - Elevated card: `#111113`
  - 1px borders: `#27272A`
  - Primary ink: `#FAFAFA`
  - Muted ink: `#A1A1AA`
- **Semantic Accents** *(ONLY for simulator state, badges, and diagnostics)*:
  - Passing / Verified (Emerald): `#10B981`
  - Trade-off / Warning (Amber): `#F59E0B`
  - Broken Product / Failure State (Crimson): `#EF4444`

## Typography
- **UI & Prose**: `Inter` / `Geist Sans` (tight `-0.025em` tracking on headings).
- **Metrics, Formulas, Step Counts & Tabular Numbers**: `Geist Mono` / `JetBrains Mono`.

## Geometry & Spacing
- **Border Radius**: `6px–8px`.
- **Elevation**: Zero heavy drop shadows — use `1px` borders + contrast.
- **Spacing Scale**: Strict `4px` spacing scale.

## Banned Visual Patterns
- No rainbow gradients.
- No generic stock clip-art.
- No raw unstyled Napkin AI exports inside lessons.
- No walls of text over 4 lines per paragraph.
