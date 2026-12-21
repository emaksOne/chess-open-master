---
id: 010
type: spec
title: Click-to-move, piece icons in notation, and a readable line list
labels: [ready-for-agent]
status: done
created: 2026-12-21
---

# Click-to-move, piece icons in notation, and a readable line list

## Problem Statement

Three things get in my way when I use the trainer:

1. **Training only accepts drag-and-drop.** To play a move in the Gym I have to drag the piece. I'm used to clicking a piece, seeing where it can go and clicking the destination, as on lichess and chess.com. Dragging is slower and error-prone, especially on a trackpad.
2. **Notation is hard to read at a glance.** In the Learning tab, moves appear as bare algebraic text (`Ng6`, `4…Ne4`). Because I'm still learning, I have to decode the letter into a piece and work out whose move it is from the move number. A picture of the piece in its colour would make every move readable instantly.
3. **The move tree is hard to follow.** The Learning sidebar shows the whole repertoire as one inline PGN-style tree. Variations are nested in the *middle* of the line they branch from. For example, `3.f4 d5` is cut off by a variation block, and the main line only continues several rows later at `4.fxe5`. Line names, colours and indentation levels mix together, so I can't tell which moves belong to which line or follow one line from start to finish. A Line dropdown sits on top of the tree and repeats the same information in a different form.

## Solution

1. **Click-to-move in Training.** I click one of my pieces. Its square is tinted, every legal destination shows a dot, and capture squares show a ring. Clicking a dotted square plays the move. Clicking the same piece or an empty square cancels the selection. Clicking another of my pieces moves the selection there. A clicked move is judged exactly like a dragged one. The same dots also appear while I drag a piece.
2. **Piece icons in notation.** Every move in the Learning and Training tabs shows a small icon of the moving piece, in that piece's colour, in front of the SAN: `♘Nf3`, `4…♞Ne4`, `♙e4`, `♔O-O`. The icons match the pieces on the board. They also appear on numbered moves that occur in explanation text, line names and goals (`2.Nf3`, `…Qh4+`).
3. **A list of lines instead of a tree.** The sidebar lists each Line of the opening as a card in tree order, main line first. A closed card shows the line name, its goal and a "trap" tag when the line contains a mistake to punish. The card for the line I'm on is open. It shows a clean two-column move table (move number | white | black) for that line from move 1:
   - Moves inherited from the parent line are greyed out.
   - A marker row shows where the line splits off ("↳ branches from Main line").
   - Moves keep their good/mistake/punish colours.
   - The current move is highlighted.
   - Clicking any move jumps there.

   The cards replace the Line dropdown. The branch chooser under the board stays as it is.

## User Stories

### Click-to-move (Training tab)

1. As a learner in the Gym, I want to click one of my pieces to select it, so that I don't have to drag pieces to play a move.
2. As a learner, I want the selected piece's square to be visibly tinted, so that I know which piece is selected.
3. As a learner, I want a dot on every square the selected piece can legally move to, so that I can see its options without counting squares.
4. As a learner, I want capture squares to show a ring around the enemy piece instead of a dot, so that the dot doesn't hide the piece I'd capture.
5. As a learner, I want the dots to show every legal move, not just the right one, so that the drill still tests me.
6. As a learner, I want clicking a dotted square to play the move, so that a move takes two clicks.
7. As a learner, I want clicking another of my own pieces to move the selection to that piece, so that I can change my mind in one click.
8. As a learner, I want clicking the selected piece again to cancel the selection, so that I can back out.
9. As a learner, I want clicking an empty square or a square without a dot to cancel the selection, so that a stray click never plays a move.
10. As a learner, I want clicking an opponent's piece (with nothing selected) to do nothing, so that I can't select pieces I don't control.
11. As a learner, I want a wrong move made by clicking to be taken back with the same explanation as a dragged one, so that both inputs behave the same.
12. As a learner, I want a wrong clicked move to count toward the 2-try hint and the 3-try "Show move", so that the hint rules don't depend on how I move.
13. As a learner, I want the selection to clear when the computer replies, so that stale dots never point at squares from the previous position.
14. As a learner, I want the selection to clear when a wrong move is taken back, so that the board returns to a clean state with only the hint highlight.
15. As a learner, I want pieces to be unselectable while the computer is replying or after the drill ends, so that I can't queue moves at the wrong time.
16. As a learner, I want the same dots and rings while I drag a piece, so that dragging and clicking show the same help.
17. As a learner, I want drag-and-drop to keep working, so that I can use either input.
18. As a learner, I want the selection tint and dots to sit alongside the tree's highlights and arrows, the hint highlight and assistant drawings without hiding them, so that I don't lose any information.
19. As a learner, I want a pawn reaching the last rank by click to promote to a queen, as it does when dragged, so that promotion behaves the same.

### Piece icons in notation

20. As a learner, I want every move in the line list to show the moving piece's icon in front of the SAN (`♘Nf3`), so that I can see which piece moves at a glance.
21. As a learner, I want the icon in the moving side's colour, white or black, so that I can see whose move it is without parsing the move number.
22. As a learner, I want pawn moves to show a pawn icon (`♙e4`, `♟exf4`), so that pawn moves also show whose move it is.
23. As a learner, I want castling to show a king icon (`♔O-O`, `♚O-O-O`), so that castling looks like the other moves.
24. As a learner, I want the original SAN letter kept after the icon (`♞Ng6`, not `♞g6`), so that I still learn standard notation.
25. As a learner, I want numbered moves to read number, icon, move (`2.♘Nf3`, `4…♞Ne4`), so that the move number stays where I expect it.
26. As a learner, I want the icons to match the pieces on the board, so that the notation and the board look the same.
27. As a learner, I want white icons to be legible on the light sidebar background, so that white moves are as readable as black ones.
28. As a learner, I want the icons in the branch chooser under the board, so that I can tell the continuations apart quickly.
29. As a learner, I want the icon in the move heading above the explanation, so that the move I'm reading about is easy to recognise.
30. As a learner, I want numbered moves inside explanation text (`2.Nf3`, `…Qh4+`) to show icons, so that prose references are as readable as the move list.
31. As a learner, I want numbered moves inside line names and goal summaries to show icons, so that "Trap: 4…Ne4? loses the knight" reads at a glance.
32. As a learner, I want bare moves in prose that carry no move number (`Be7`) and square references (`f6-knight`, `d4/e5`) left as plain text, so that the app never shows a wrong piece or colour.
33. As a learner, I want move suffixes like `+`, `#`, `?` and `!` kept after the icon, so that check and evaluation marks aren't lost.
34. As a learner in the Gym, I want the same icons in the played-move list, the feedback messages and the "Show move" text, so that notation looks the same across both tabs.
35. As a learner, I want the colour coding of moves (green/red/gold) to stay on the move text, so that the icons don't replace the good/mistake/punish signal.

### Line list (Learning tab)

36. As a learner, I want the sidebar to list each Line of the opening as its own card, so that I can see the lines one by one instead of as one tangled tree.
37. As a learner, I want the cards in tree order with the main line first, so that the most important line is at the top.
38. As a learner, I want each closed card to show the line's name, so that I know what it's about.
39. As a learner, I want each closed card to show the line's goal (e.g. "Win the queen", "Better position"), so that I know what the line builds toward before I open it.
40. As a learner, I want a "trap" tag on cards whose line contains a mistake to punish, so that I can find the trap lines quickly.
41. As a learner, I want only one card open at a time, so that the sidebar stays short.
42. As a learner, I want clicking a closed card to open it and put the board at the start of that line, as picking a line in the old dropdown did, so that I can study it from move 1.
43. As a learner, I want the open card to follow my position, so that if I step into a different branch with the branch chooser or the arrow keys, that line's card opens automatically.
44. As a learner, I want an open card to show the line as a table with move number, white move and black move on each row, so that I can read it top to bottom without interruptions.
45. As a learner, I want the table to start from move 1, so that I always see the full path to the line's goal.
46. As a learner, I want the moves this line shares with its parent line greyed out, so that the moves unique to this line stand out.
47. As a learner, I want a marker row where the line splits off, naming the parent line ("↳ branches from Main line"), so that I know where the line comes from.
48. As a learner, I want the table to show an empty white cell when the split happens on a black move (`4… | ♞Ne4`), so that the columns stay aligned.
49. As a learner, I want each move in the table to keep its good/mistake/punish colour, so that I can still see mistakes and punishing moves.
50. As a learner, I want the current move highlighted in the table, so that I can see where I am in the line.
51. As a learner, I want the current move scrolled into view, so that I never lose the cursor in a long line.
52. As a learner, I want clicking any move in the table to jump the board there, so that I can revisit any position.
53. As a learner, I want the line names (`3…exf4 4.e5`, `Trap: 4…Ne4? loses the knight`) to show piece icons on their numbered moves, so that names and tables look the same.
54. As a learner, I want the old Line dropdown removed, so that there aren't two controls for the same thing.
55. As a learner arriving from Training through "Open in Learning", I want that line's card already open with the board at its start, so that the hand-off works as it does today.
56. As a learner, I want the branch chooser and keyboard navigation (←/→/Home/End/↑/↓) to keep working, so that the new sidebar doesn't change how I step through moves.

## Implementation Decisions

### Click-to-move

- **New pure module: move selection.** Holds the click-to-move rules, with no React and no board library.
  - **Input:** the current FEN, the user's colour, the current selection (a square or none), whether input is allowed, and the clicked square.
  - **Output:** the new selection; the target squares, each flagged capture/non-capture; and optionally a move `{from, to}` to submit.
  - It uses chess.js to compute legal moves.
  - **Rules:** clicking own piece → select it; clicking a target → submit the move and clear the selection; clicking another own piece → re-select; clicking anything else, including the same piece → clear. Opponent pieces are never selectable. Nothing is selectable while input isn't allowed.
  - The same module also gives the targets for a given source square, for the drag-start dots.
- **Selection lives in the shared board store** next to the position and annotations. A position change from `setPosition` (computer reply, take-back, new drill) clears it. Tabs don't manage it.
- **The board component** wires `react-chessboard`'s square-click and drag-start/end callbacks to the selection module. When the module returns a move, the board calls the same registered drop handler that drag-and-drop uses today. Training needs no change for wrong-move handling, hint counting or promotion (always a queen, as today).
- **Click-to-move is on only where a drop handler is registered** (today, Training). Learning stays read-only. "Input is allowed" means a drop handler is registered and it's the user's turn (the side to move in the FEN equals the user's colour). Training already ignores moves while it is replying or finished.
- **The decorations function gains a selection input** (selected square + targets) and returns extra square styles:
  - a tint on the selected square
  - a centred dot on empty targets
  - a ring on capture targets.

  These merge with the existing tree and assistant highlights. The selection tint adds to an existing highlight and doesn't replace it. Arrows are untouched.

### Piece icons

- **New pure module: notation.**
  - `describeMove(ply, san)` returns the move's parts: move-number prefix (`"2."`, `"4…"`, or none for a white move that follows in the same row, as the callers decide today), side (white/black, from ply parity), piece (from the SAN's first letter; pawn when there is none; king for castling), and the SAN unchanged.
  - `tokenizeText(text)` splits free text into plain-text segments and move segments. It recognises only **numbered** moves, where the colour is certain: `N.SAN` (white), and `N…SAN`, `N...SAN` and `…SAN` (black). Black moves within one numbered pair (`3…d5 4.fxe5 Nxe4`) follow chess convention: a bare SAN right after a numbered white move in the same run is black. Anything else stays plain text, including bare SAN (`Be7`), `f6-knight` and `d4/e5`. A `…SAN` with no number takes its number from context only if available; otherwise it renders without a number.
  - Suffixes `+ # ! ? !? ?!` stay attached to the SAN.
- **A small rendering layer** (a move component and a rich-text component) draws each move part as `[number][icon][SAN]`. Icons are inline SVGs of the same piece set `react-chessboard` uses, sized to the text, with an outline on white pieces so they're legible on light backgrounds. The move component keeps the existing `label-*` colour classes on the SAN text.
- **Where icons are used:**
  - **Learning:** line cards (table cells, line names, goal summaries), branch chooser, move heading, explanation text.
  - **Training:** played-move list, feedback messages, "Show move" text, and any line names or goal summaries shown there.
  - The chat panel is unchanged.
- `formatMove` stays for plain-string uses (titles, `<option>` values, chat context). The visible UI switches to the move component.

### Line list

- **New view-model queries in the tree module:**
  - **Line view (tree, line, current path):** a list of table rows. Each row is a move number, an optional white cell and an optional black cell. Each cell holds the SAN, label, path, whether it's shared with the parent line, and whether it's the current node. The view also gives the **split point** (ply index) and the **parent line's** id and name, or none for the main line, plus a `hasTrap` flag.
  - **Split point and parent line:** the split point is the deepest ply where the line's path takes a non-main child (index ≠ 0). The parent line is the Line that reaches the same node and continues with the main child there, then main children to a leaf. The moves before the split are "shared".
  - **`hasTrap`:** true when any node on the line is labelled `mistake` or `punish`.
  - When the split falls on a black move, a row has an empty white cell and the split marker sits above that row.
- **The navigator already exposes the current `lineId`.** The open card is always the navigator's current line. Clicking a closed card calls the existing jump-to-line action. Clicking a move calls the existing jump-to-path action.
- **The current line-list component and the Line `<select>` are removed.** A new line-list component renders the cards from `listLines` plus the line view. The open card's current cell scrolls into view.
- Goal text reuses the existing goal labels. The trap tag is a small badge styled like the punish (gold) label.

## Testing Decisions

- **Good tests** use a module only through its public interface and check what a user would observe: which squares get dots, what move is submitted, which parts a move or text splits into, which rows and split marker a line shows. They don't check internal state shapes, CSS class names or React rendering details.
- **Move selection module** (new test file, Vitest, like the existing logic tests):
  - Selecting own pieces gives exactly the legal targets, with captures flagged.
  - Clicking a target submits that move and clears the selection.
  - Re-selecting another own piece, and clearing on the same piece, an empty square or an illegal square.
  - Opponent pieces are never selectable.
  - Nothing is selectable when input isn't allowed or it's not the user's turn.
  - Promotion squares produce a normal `{from, to}` move.
  - Use fixed FENs, including a capture, a castling position and a promotion position.
- **Decorations** (extend the existing decorations test):
  - The selection produces a tint, dots and rings on the right squares.
  - They merge with the tree and assistant highlights without dropping either.
  - No selection adds nothing.
- **Notation module** (new test file):
  - `describeMove` for white/black pieces, pawns, captures, promotions, castling both ways, and check/mate suffixes.
  - `tokenizeText` on real strings from the repertoire: `2.Nf3`, `…Qh4+`, `3…exf4 4.e5`, `Trap: 4…Ne4? loses the knight`, and negative cases that must stay plain text (`f6-knight`, `d4/e5`, a bare `Be7`).
- **Tree module line view** (extend the existing tree test, which uses the fixture tree):
  - The main line has no parent line and nothing shared.
  - A first-level branch names the main line as parent and has the right split ply.
  - A nested branch (branch of a branch) names the intermediate line as parent.
  - A split on a black move gives an empty white cell.
  - The current-path flag lands on the right cell.
  - `hasTrap` is true for a line with a mistake/punish node and false otherwise.
- **React components** (board wiring, line cards, icon rendering) get no unit tests, as in the rest of the app. They're checked by running the app.
- **Prior art:** `decorations.test`, `tree.test`, `navigator.test` and `drill.test` show the style: pure inputs, fixture trees from the fixtures module, and assertions on returned data.

## Out of Scope

- Click-to-move in the Learning tab (the board stays read-only there).
- A promotion piece picker (promotion stays auto-queen).
- Icons in the AI chat panel.
- Icons for bare, unnumbered moves in prose, and any rewriting of the repertoire text to add move numbers.
- Changes to the drill rules, hint thresholds, stats or weighting.
- Changes to the repertoire content or the verify script.
- A full-tree/outline view as an alternative to the line list.

## Further Notes

- Today each tree has 5–6 lines, so the card list fits the sidebar without extra navigation (search or grouping).
- The three features are independent and can be built in any order or in parallel. The notation module should land before the line list if they're built in sequence, so the cards render icons from the start.
- The selection state belongs in the shared board store so that every position change (computer reply, take-back, new drill, tab switch) clears it automatically. This avoids the kind of stale-drawing bug fixed earlier for assistant annotations.
