---
id: 004
type: ticket
title: Training tab: drill session, weighting, stats and UI
labels: [ready-for-agent]
status: open
parent: 001
blocked_by: [003]
---

# 004: Training tab: drill session, weighting, stats and UI

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there).

**Blocked by:** 003

**What to build:** The Training (Gym) tab end to end. Pure-TS drill session per the spec: `startDrill({tree, stats, rng, lineId?})`, `submitMove` → accepted / rejected (reason + hintLevel) / goalReached (goal, summary, mistake count), `revealMove`; alternatives accepted then rejoin the main continuation; computer moves first when user is Black. Line weighting monotonic in error rate, shrinking with consecutive clean completions, neutral for unseen lines. localStorage stats store behind a tiny interface. UI: optional Line dropdown; computer reply animated after ~400 ms; wrong move snaps back with reason; from-square highlighted after 2 failures; "Show move" after 3; explanation of each accepted move shown; result card with goal, summary, mistake count and Next drill / Retry this line / Open in Learning (lands on that line).

- [ ] Vitest covers every Seam A drill/weighting case listed in the spec Testing Decisions, using fixture trees and seeded rng
- [ ] User stories 20–37 work in the running app
