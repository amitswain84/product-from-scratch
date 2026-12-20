# Product From Scratch — Design System & UI Architecture

## 1. Positioning
**Product From Scratch** (`productfromscratch.tech`) is an open-source, app-first Product Management & Product Design learning platform. Inspired by **Linear**, **Cal.com**, **Notion**, and **Uxcel**, it prioritizes calm visual hierarchy, keyboard-first navigation, and interactive micro-step learning over static documentation walls.

## 2. MIT Open-Source Stack
- **Framework:** Next.js App Router + TypeScript + Tailwind CSS
- **UI Primitives:** `shadcn/ui` (`components/ui/*`)
- **Motion:** `motion` (`motion/react`)
- **Charts:** `recharts` (for shadcn Charts)
- **Icons:** `lucide-react`
- **Auth & Persistence (v1):** Zero-auth, self-hostable first (`localStorage` progress; optional Better Auth + Postgres sync in a later phase).

## 3. Visual Tokens
- **Palette:** High-contrast monochrome
  - **Light mode:** `#FFFFFF` / warm off-white `#FAFAFA` canvas, `#F4F4F5` subtle surface, `#E4E4E7` hairline `1px` borders, `#09090B` primary ink, `#52525B` muted ink.
  - **Dark mode:** `#09090B` canvas, `#111113` elevated surface, `#27272A` hairline `1px` borders, `#FAFAFA` primary ink, `#A1A1AA` muted ink.
- **Restrained Accent:** Used strictly for progress bars, active route indicators, and completed/quiz validation states (`#10B981` emerald for verified/completed, `#F59E0B` amber for warnings/trade-offs, `#EF4444` rose for error/failure states).
- **Geometry:** `1px` hairline borders, `8px–12px` radius (`rounded-lg` / `rounded-xl`), zero heavy drop shadows.

## 4. Motion Discipline
- Fast, subtle transitions (`150–250ms` or snappy springs).
- Zero heavy 3D, neon glow, or particle bloat.
- Respect `prefers-reduced-motion` across all animated components.

## 5. Target Route Map
- `/` — Landing Page (value prop + `Start Learning →` entry)
- `/dashboard` — Learner Overview (continue learning, streak/XP, track summary)
- `/tracks` & `/tracks/[skill]` — Skill Tracks & Vertical Progression Path
- `/learn/[skill]/[slug]` — Distraction-Free Micro-Step Lesson Player
- `/library` — Cheatsheets, Templates & Saved Reference Library

## 6. Build Sequence (Steps 1–5)
1. **Step 1:** Clean zero-auth UI skeleton (`/` -> `/dashboard`), `DESIGN.md`, and MIT stack (`motion`, `lucide-react`, `recharts`).
2. **Step 2:** Global `AppShell` (top bar, `Cmd+K` search, collapsible rail, mobile bottom nav).
3. **Step 3:** `/dashboard`, `/tracks`, and `/tracks/[skill]` visual path views.
4. **Step 4:** Headless lesson parser & distraction-free `/learn/[skill]/[slug]` micro-step player.
5. **Step 5:** `/library` cheatsheets/templates, `localStorage` progress store, and Content Engine UI reconnect.
