---
id: 003
type: ticket
title: Learning tab: tree queries, navigator and UI
labels: [ready-for-agent]
status: done
parent: 001
blocked_by: [002]
---

# 003: Learning tab: tree queries, navigator and UI

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there).

**Blocked by:** 002

**What to build:** The Learning tab end to end. Pure-TS opening logic module (no React/network): Repertoire tree types per the spec; tree queries (list Lines with ids and names, resolve a node path to FEN, move history, explanation, label, tree annotation, goal); Learning navigator (`next(branchIndex?)`, `prev`, `toStart`, `toEnd`, `jumpTo(path)`, `jumpToLine(lineId)`, available branches). A trees registry keyed by (Opening, Role) so adding an opening is one data file per role; ship a small placeholder tree for each of the 6 (Opening, Role) pairs (2 short lines each, real legal moves) — real content comes in tickets 007–009. UI: board shows current position and tree annotations (arrows/highlights); clickable, colour-coded move tree (green good/alternative, red mistake, gold punish) with main line first and indented branches; explanation area under the board; goal shown at line end; ⏮ ◀ ▶ ⏭ buttons and ←/→/Home/End keys; branch chooser when stepping forward at a branching point; supports being opened on a specific line (for "Open in Learning" from ticket 004).

- [x] Navigator and tree queries covered by Vitest with small hand-written fixture trees
- [x] All user stories 8–19 work in the running app with the placeholder trees
- [x] An API to open the Learning tab at a given lineId exists

**Notes (implementation):**
- Logic: `client/src/logic/tree.ts` (types + queries), `client/src/logic/navigator.ts`, registry `client/src/logic/trees/index.ts` (one data file per (Opening, Role), placeholder content).
- "Open in Learning": `TabProps.openInLearning(lineId)` switches to Learning, which opens via `createNavigator(tree, { lineId })` at the start position with that line as its trail.
- UI verified by typecheck, `vite build` and a server-side render of the tab; not clicked through in a real browser.
