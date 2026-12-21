---
id: 017
type: ticket
title: Hover a piece or move in the text to show it on the board (piece, attacks, attackers, opened lines)
labels: [ready-for-agent]
status: open
parent: 010
blocked_by: []
---

# 017: Hover hints: show the pieces and moves named in the text on the board

**Spec:** `issues/010-spec-board-and-notation-improvements.md`. Builds on ticket 015 (piece-on-square mentions) and ticket 011 (moves in text).

**Why:** The explanations name pieces and moves, but the student has to find them on the board on their own. Two examples from `italian-plays.ts`:

- `1.e4`: "Take the centre and open lines for the **f1-bishop** and the **queen**." Hovering `f1-bishop` should highlight f1 and draw the diagonal that 1.e4 just opened (f1→a6). Hovering `queen` should highlight d1 and draw the d1→h5 diagonal.
- `2.Nf3`: "Develop the knight with tempo: it attacks the **e5-pawn**." Hovering `Nf3` should highlight the knight on f3 and draw an arrow f3→e5 (what it hits). Hovering `e5-pawn` should highlight e5 and draw an arrow from its attacker, the knight on f3.

In general: hovering a piece or move in the text highlights that piece on the board and, from the position, shows what matters about it: the lines it gained, the enemy pieces it attacks, and the enemy pieces that attack it.

**What to build:**

1. **Which text is interactive.** A mention or move can be hovered only when the text describes the position on the board right now. That means the `fen` in its `MentionContext` must equal the board FEN. In practice:
   - Yes: the Learning explanation of the current node, Training feedback and explanations for the current position, and AI chat answers (their context is already the board FEN).
   - No: line-list cards, branch-chooser texts about child moves, and line goal summaries, because they describe other positions. These stay as they are now (icon, no hover).
   Interactive segments get a visible affordance (e.g. a dotted underline, `cursor: help`). Focusing a segment with the keyboard (`tabIndex=0`) works the same as hovering it.

2. **New mention form: a bare piece word.** "the queen", "the knight", "your bishop", with no square. In `client/src/logic/notation.ts`, have `tokenizeText` return it as a piece mention with `square: null`. Resolve the square from the context position by these rules, in order:
   1. "your" → the student's pieces; otherwise the side that made the node's move.
   2. If that side has exactly one piece of that type, use that piece.
   3. Else, if the move that led to the position moved a piece of that type, use that piece ("Develop the knight" after 2.Nf3 → f3).
   4. Else the mention can't be resolved: show it as plain text with no icon and no hover.
   Only resolved bare mentions get an icon. This keeps ticket 015's rule that a mention whose piece is unknown stays plain. Add tests, including negative cases: "the centre" and "a knight's tour"-style phrases must not match, and plural "knights" stays plain.

3. **The hint logic (pure, tested).** Add `client/src/logic/hoverHints.ts`, built on chess.js, with roughly this API:
   `hoverHint(target, { fen, previousFen, lastMove }) → { highlights, arrows }`
   - `target` is `{ kind: 'piece', square }` or `{ kind: 'move', san }`.
   - **Piece:** highlight its square, then add:
     - *opened lines*: for a bishop, rook or queen, the squares it attacks in `fen` but did not attack in `previousFen` (from a square it already stood on), shown as one arrow per ray to the far end of that ray. This gives f1→a6 and d1→h5 after 1.e4.
     - *attacks*: an arrow to every enemy piece it attacks.
     - *attacked by*: an arrow from every enemy piece that attacks it.
   - **Move:**
     - If it is the move that led to the board position (it matches `lastMove`): treat it like hovering the moved piece on its destination square, plus a faint from→to arrow. For `2.Nf3` that gives f3 highlighted and f3→e5.
     - If it is legal in the position (a move the text proposes or warns about, e.g. "6.Nxd5?? loses a piece"): a from→to arrow, plus the enemy pieces the piece would attack from its new square.
     - Otherwise (a move from another position): no hint, not interactive.
   - Leave out pawn "attacks" on empty squares and defenders. The aim is a few meaningful arrows, not a full attack map.
   - Vitest cases: the 1.e4 bishop and queen diagonals, 2.Nf3 → e5, e5-pawn ← f3-knight, a legal future move, a move from another position (no hint), and an unresolvable mention.

4. **A hover layer on the board.** Add a third, temporary annotation layer to `BoardProvider` (`setHoverAnnotation` / `clearHoverAnnotation`), separate from the tree and assistant layers so it never overwrites them. Map it in `client/src/board/decorations.ts` with its own style, drawn on top of the other layers: e.g. a yellow square highlight for the hovered piece, orange arrows for its attacks and opened lines, red arrows for its attackers. Clear it on mouse leave or blur, when the position changes, and when the tab changes.

5. **Wire it into `RichText`.** In `client/src/notation/Notation.tsx`, `RichText` gets an opt-in (e.g. an `interactive` flag, or the board's setters through context) and the extra context the hint needs (`previousFen`, `lastMove`). Callers from item 1 pass it. The chat's markdown rendering (`RichChildren`) passes it too.

**Acceptance:**

- [ ] Learning, Italian (plays), after 1.e4: `f1-bishop` and `queen` are marked as interactive. Hovering them highlights f1 / d1 and draws the f1→a6 / d1→h5 diagonals. Moving the mouse away clears the hint.
- [ ] After 2.Nf3 ("Develop the knight with tempo: it attacks the e5-pawn."): hovering `Nf3` highlights f3 with an arrow to e5. Hovering `e5-pawn` highlights e5 with an arrow from f3.
- [ ] Hints never replace the tree's or the assistant's arrows. Those come back when the hover ends.
- [ ] Line-list cards, the branch chooser and goal summaries are not interactive.
- [ ] Hovering works in Training feedback and in an AI chat answer that names "the e4-pawn" or a legal move.
- [ ] Keyboard focus shows the same hint as hover.
- [ ] `hoverHints.ts` and the bare-mention parsing are covered by Vitest. Typecheck and tests pass. Checked in a browser.

**Notes:**

- The trees already name many pieces as `e4-pawn`. Bare words ("the queen", "the knight") are common too, so item 2 matters for the first example. No content rewrite is needed. If a key explanation's bare word can't be resolved, rewording that text to the `<square>-<piece>` form is a fine fix.
- Touch devices have no hover. Tap-to-toggle is optional and out of scope unless it's trivial.
