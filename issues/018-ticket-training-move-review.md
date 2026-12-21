---
id: 018
type: ticket
title: Training tab — ◀ / ▶ to review earlier moves and their explanations (not undo)
labels: [ready-for-agent]
status: open
parent: 001
blocked_by: []
---

# 018: Review earlier moves in the Training tab

**Spec:** `issues/001-spec-chess-opening-trainer.md` (Training tab, ticket 004). Builds on ticket 017 (hover hints).

**Why:** In Training, when the student makes a move, its explanation shows in the card under the board for only about 400 ms (`REPLY_DELAY_MS`). Then the computer replies, and the card switches to the reply's explanation. The move log in the sidebar keeps every explanation. But only the **last** row can be hovered: `RichText` turns hover hints on only when the text's `context.fen` equals the board FEN (`Notation.tsx`, `live = interactive && … context.fen === hints.hintPosition.fen`). So the student can't see their own move's explanation with its board hints once the computer has replied.

Example (screenshot): after 1.e4 e5 the card shows only "1… e5 · Black claims an equal share of the centre." The text for 1.e4, "Take the centre and open lines for the f1-bishop and the queen.", is still in the log, but hovering `f1-bishop` or `queen` there does nothing, because the board shows the position after 1…e5.

**What to build:**

1. **◀ / ▶ buttons under the board.** Use the same look as Learning's `.nav-controls` (`LearningTab.tsx`). Also add ⏮ / ⏭ if they come cheaply. ← / → on the keyboard do the same thing. Reuse Learning's key-handler pattern, including the `isTyping` guard, so typing in the chat doesn't move the board.

2. **This is a view, not an undo.** Add a view index into `played` in `TrainingTab`. `null` means "live", following the latest move.
   - ◀ moves the view to the previous played move. The board shows `played[i].fen`, `played[i].moveHistory` and `played[i].annotation`. The explanation card shows `played[i]`: its move, label and explanation.
   - ▶ moves forward. Stepping past the last move returns to live.
   - The `DrillSession` must not change. Don't call `submitMove`, don't take back any move, don't record stats, and don't change the mistake count.
   - ◀ is disabled at the first played move. ▶ is disabled when the view is live.

3. **Hover hints work for the move being viewed.** Pass `contextAt(played[i].fen)` to the card's `RichText`, as is done now. Then the card and that move's row in the log turn interactive on their own, because their FEN now equals the board FEN. Check that hovering `f1-bishop` and `queen` in 1.e4's text shows the f1→a6 and d1→h5 diagonals while the view is on 1.e4.

4. **The board is read-only while reviewing.** While the view is not live, `usePieceDropHandler(null)` takes no moves. The status line says something like "Reviewing move 1. e4 — press ▶ or → to return to the game." Hide the rejection feedback, the hint highlight and the revealed-move arrow while reviewing, because they belong to the live position. Show them again when the view returns to live.

5. **New moves snap back to live.** If a move is added to `played` (computer reply, opening-move animation, a new drill or a restart), the view goes back to live. While moves are animating (`pending`), disable ◀ / ▶, or make them snap to live. Don't let the animation and the review fight over the board.

6. **Keep the log as it is, but highlight the current row.** The row of the move shown on the board gets a "current" style (e.g. an accent left border or a soft background, like `.line-move.current`). This applies when live too, so the latest row is marked. Scroll that row into view if it is out of sight. Nothing else about the log changes.
   - Optional: clicking a row's move jumps the view to that move.

7. **The result screen.** Once the goal is reached, the result card stays. ◀ / ▶ still work, so the student can step back through the finished line and read every explanation with its hints.

**Acceptance:**

- [ ] Italian (plays), Training, after 1.e4 e5: ◀ shows the position after 1.e4 on the board. The card shows "1. e4 · Take the centre and open lines for the f1-bishop and the queen." The 1.e4 row in the log is highlighted.
- [ ] While the view is on 1.e4, hovering `f1-bishop` / `queen` (in the card or the log row) shows the f1→a6 / d1→h5 diagonals.
- [ ] ▶ (or →) returns to the live position with the latest explanation. The drill goes on from there, and the session, move list, mistakes and stats are unchanged.
- [ ] While reviewing, pieces can't be dragged or clicked to move, and the status line explains why.
- [ ] A computer reply or an opening-move animation while reviewing returns the view to live without glitches.
- [ ] After the result card appears, ◀ / ▶ still step through the moves.
- [ ] ← / → do nothing while the chat input has focus.
- [ ] The view-index logic (step back, step forward, snap to live on a new move, bounds) is a small pure helper with Vitest tests, or is covered by a component test. Typecheck and tests pass. Checked in a browser.

**Notes:**

- `PlayedMove` already stores `fen`, `moveHistory` and `annotation` for each move, so no drill-logic changes should be needed.
- `setPosition` clears the hover layer when the position changes (ticket 017). Make sure that also holds when stepping.
