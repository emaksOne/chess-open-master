---
id: 012
type: ticket
title: Click-to-move in Training (move selection module + board wiring)
labels: [ready-for-agent]
status: open
parent: 010
blocked_by: []
---

# 012: Click-to-move in Training

**Spec:** `issues/010-spec-board-and-notation-improvements.md` — Solution §1, user stories 1–19, Implementation Decisions "Click-to-move", Testing Decisions "Move selection module" and "Decorations".

**Blocked by:** none

**What to build:** A pure move-selection module (chess.js legal moves; select / re-select / clear / submit rules; targets for a source square for drag-start dots). Selection state in the shared board store, cleared by `setPosition`. Decorations gain a selection input (tint, dots, capture rings) merged with tree/assistant highlights. The board wires react-chessboard square-click and drag-start/end to the module and submits via the registered drop handler; enabled only when a drop handler is registered and it's the user's turn. Learning stays read-only.

- [x] Move-selection module covered by Vitest with fixed FENs (capture, castling, promotion)
- [x] Decorations test extended for selection tint/dots/rings and merging
- [x] Clicked moves behave exactly like dragged ones in Training (wrong-move take-back, hint counting, auto-queen)
- [x] Typecheck and tests pass

**Notes (implementation):**
- Logic: `client/src/logic/moveSelection.ts` — `clickSquare` (select / re-select / clear / submit), `targetsFrom` (drag-start dots), `canMove` (drop handler registered and the user's turn). Tests in `moveSelection.test.ts` with fixed FENs (capture, castling, promotion).
- Store: `BoardState.selection` + `setSelection` action; `setPosition` clears it (`boardState.test.ts`).
- Decorations: `toBoardDecorations(tree, assistant, selection?)` adds a tint, dots and capture rings as `backgroundImage`, so they layer over tree highlight colours and assistant outlines.
- Board: `onSquareClick` → `clickSquare`; a returned move goes through the registered drop handler (same path as drag, so Training's take-back, hint counting and auto-queen apply unchanged). `onPieceDrag` shows dots for own pieces on the user's turn; drop/cancel clears. A drop back on the source square is ignored so a jittery click (1px drag activation) still selects. No TrainingTab changes.
- Verified by tests, typecheck and `vite build`; not clicked through in a real browser.

