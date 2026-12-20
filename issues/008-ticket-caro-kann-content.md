---
id: 008
type: ticket
title: Caro-Kann Defense content (plays + faces)
labels: [ready-for-agent]
status: open
parent: 001
blocked_by: [006]
---

# 008: Caro-Kann Defense content (plays + faces)

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there).

**Blocked by:** 006

**What to build:** Replace the Caro-Kann placeholder trees with real curated content for both roles, following the planned lines in the spec ("Repertoire tree data shape" section). Each tree: 4–6 lines of 8–14 half-moves — main line, 2–3 real sidelines, at least 2 trap lines where the opponent makes a natural mistake and the user punishes it, each ending in a concrete Goal. Every node has a clear explanation (why this piece moves; idea and threat); key nodes have tree annotations; mistakes are labelled with their refutation. If a planned line fails verification, replace it with a sound one of the same theme.

- [ ] `npm run verify` passes for both Caro-Kann trees
- [ ] Both trees show correctly in Learning and are drillable in Training
