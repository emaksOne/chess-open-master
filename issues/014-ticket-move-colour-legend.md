---
id: 014
type: ticket
title: Move colour legend in the Learning sidebar
labels: [ready-for-agent]
status: done
parent: 010
blocked_by: [013]
---

# 014: Move colour legend

**Spec:** `issues/010-spec-board-and-notation-improvements.md`. This is a follow-up to the line list (013).

**Why:** Line cards colour moves by label (green good/alternative, red mistake, gold punish) and fade the moves a line shares with its parent. Nothing on screen explained the colours.

**What to build:** A legend above the line list in the Learning sidebar. It names each label colour and the faded "shared" style, and stays visible while the card list scrolls.

- [x] Legend shows Good move, Good alternative, Mistake, Punishing move and "Shared with the parent line"
- [x] Legend text comes from `LABEL_TEXT`, so it stays in step with the labels shown elsewhere
- [x] Typecheck and tests pass

## Notes (implementation)

- `client/src/tabs/MoveLegend.tsx` renders a list of swatches. Each item carries the `label-*` class, so the swatch (`background: currentColor`) and its text use the move colour itself.
- `LearningTab.tsx` renders `<MoveLegend />` above `<LineList>` in the `.learning-side` flex column. It sits outside the scrolling `.line-list`, so it stays in view.
- The `.move-legend*` styles are in `styles.css`, next to the label colours.
- The Training tab uses the same colours but has no legend yet. The component can be dropped in there as it is.
- Not yet checked in a browser.
