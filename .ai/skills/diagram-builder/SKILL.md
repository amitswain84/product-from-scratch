---
name: diagram-builder
description: Generates structured JSON for InteractiveFlowCanvas and ScrollyDiagram plus clean SVG diagrams.
---

# Diagram Builder Skill

> **Model Note**: Model IDs are configured in `.ai/engine-config.json` and can be swapped easily before Phase 3 testing.

## Instructions
1. **Interactive Flow & Scrolly Diagrams**:
   - Output valid JSON for step-by-step `<InteractiveFlowCanvas>` / `<ScrollyDiagram>` nodes, edges, live metric scoreboard counters, and `1–N` step explanations.
   - Include **all essential decisions, failure modes, and milestones** required to teach the concept accurately (`>= 4` connected nodes, zero orphan nodes, no artificial upper step/node cap).
2. **Standalone Static SVGs (`public/diagrams/`)**:
   - Emit clean monochromatic SVGs using `#09090B` / `#FAFAFA` / `#27272A` with semantic accents (`#10B981`, `#F59E0B`, `#EF4444`) **only** for state.
   - No gradients or cluttered overlapping labels.
3. **Write Boundary**: Write strictly inside `content/**` (JSON) and `public/diagrams/**` (SVGs).
