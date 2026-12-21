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

- [ ] Move-selection module covered by Vitest with fixed FENs (capture, castling, promotion)
- [ ] Decorations test extended for selection tint/dots/rings and merging
- [ ] Clicked moves behave exactly like dragged ones in Training (wrong-move take-back, hint counting, auto-queen)
- [ ] Typecheck and tests pass
