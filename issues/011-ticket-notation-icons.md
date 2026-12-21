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

- [x] `describeMove` and `tokenizeText` covered by Vitest per the spec's testing decisions, including the negative cases
- [x] Icons render in all listed Learning and Training places; `label-*` colour classes stay on the SAN text
- [x] Typecheck and tests pass

**Notes (implementation):**
- Logic: `client/src/logic/notation.ts` exports `describeMove(ply, san, { numbered? })` → `MoveParts { prefix, side, piece, san }` and `tokenizeText(text)` → `TextSegment[]` (`{ kind: 'text', text }` | `{ kind: 'move', move }`). `piece` is the SAN letter (`'K' | 'Q' | 'R' | 'B' | 'N' | 'P'`). `N...SAN` is normalised to the `N…` prefix. Tests in `notation.test.ts`.
- A bare SAN after a numbered *black* move (`5…Ngf6?? Nd6#`) stays plain text: per the spec only Black's reply after a numbered white move is paired.
- Rendering: `client/src/notation/Notation.tsx` exports `PieceIcon`, `MoveText` (renders `MoveParts`, `label` → `label-*` class on the SAN span), `PlyMove` (shorthand from ply + SAN) and `RichText` (free text with icons). Icons reuse react-chessboard's `defaultPieces`, so they match the board; its white pieces already have a black outline.
- Used in the Learning tab (MoveTree moves and variation names, branch chooser, move heading, explanation, goal summary) and the Training tab (played-move list and explanations, feedback, "Show move", move heading, "Drilling" line name, result line name and summary). `<option>`/`title` strings keep `formatMove`/plain text.
- Checked with typecheck, tests, `vite build` and a server-side render of the components; not clicked through in a real browser.

