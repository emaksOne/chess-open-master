---
id: 011
type: ticket
title: Piece icons in notation (notation module + rendering layer)
labels: [ready-for-agent]
status: open
parent: 010
blocked_by: []
---

# 011: Piece icons in notation

**Spec:** `issues/010-spec-board-and-notation-improvements.md` — Solution §2, user stories 20–35, Implementation Decisions "Piece icons", Testing Decisions "Notation module".

**Blocked by:** none

**What to build:** A pure notation module (`describeMove(ply, san)`, `tokenizeText(text)`) and a small rendering layer (a move component and a rich-text component drawing `[number][icon][SAN]` with inline SVG icons matching react-chessboard's piece set, white pieces outlined). Switch every visible move in Learning (current move tree, branch chooser, move heading, explanation text, line names, goal summaries) and Training (played-move list, feedback, "Show move", line names/goals) to it. Keep `formatMove` for plain-string uses. Chat panel unchanged. (The line-list cards from ticket 013 will reuse these components.)

- [ ] `describeMove` and `tokenizeText` covered by Vitest per the spec's testing decisions, including the negative cases
- [ ] Icons render in all listed Learning and Training places; `label-*` colour classes stay on the SAN text
- [ ] Typecheck and tests pass
