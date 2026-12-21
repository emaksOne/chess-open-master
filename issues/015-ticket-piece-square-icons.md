---
id: 015
type: ticket
title: Piece icons for piece-on-square mentions (e4-pawn, knight on f6) in text and AI chat
labels: [ready-for-agent]
status: closed
parent: 010
blocked_by: []
---

# 015: Piece icons for piece-on-square mentions

**Spec:** `issues/010-spec-board-and-notation-improvements.md`. This follows ticket 011 (piece icons in notation).

**Why:** Ticket 011 added icons to *moves* (`2…♞Nf6`). Text that names a *piece on a square* still shows plain words. Two examples:

- Move explanation: "Black develops and hits your **e4-pawn**, the most common reply."
- Line goal summary: "A strong centre and a clear lead in development; the **f4-pawn** will fall."

We want the same treatment everywhere on the site: wherever text names a piece on a board square, show the piece icon next to it. The AI coach should write these mentions in the same form so that its answers get icons too.

**What to build:**

1. **Recognise the mentions.** In `client/src/logic/notation.ts`, extend `tokenizeText` (or add a sibling step that it calls) so it returns a new segment for piece-on-square mentions, e.g. `{ kind: 'piece', piece, square, text }`. Forms to recognise (case-insensitive piece word, singular or plural):
   - `<square>-<piece>`: `e4-pawn`, `c4-bishop`, `f6-knight`, `h8-rook`
   - `<piece> on <square>`: `knight on e4`, `pawn on d5`
   - Not to be matched: a bare square (`the d6-square`, `Strike at d4/e5`) or a word that only looks like a square.
   The existing test `'Big lead and a weak d4-pawn after 6.Nxe4'` must still find only the move `6.Nxe4`. Add an assertion that the new segment holds `d4`/pawn.
2. **Piece colour.** The text alone says "pawn", not which side the pawn is on. Read the colour from the position the text belongs to: the piece of that type on that square in the node's FEN. Pass that position to `RichText` (e.g. a `fen` prop) from every caller. If no position is given, or that square holds no piece of that type (e.g. "the f4-pawn will fall" is said before f4 is played), take the colour from the context: "your" means the student's colour, otherwise use the side that will own the piece in the line's final position. Choose and document one fallback rule and test it.
3. **Render it.** In `client/src/notation/Notation.tsx`, `RichText` renders the new segment as `[icon]` + the original text (`♙e4-pawn`), using the existing `PieceIcon`. Keep the wording as written: the icon is added, nothing is replaced.
4. **Use it everywhere text is shown.** Every existing `RichText` call already covers the Learning explanation, the goal summary, branch chooser, line names, the line-list cards, and the Training feedback, explanations and result summary. Check for any other text that names a piece on a square and is still plain (e.g. `title`/`<option>` strings stay plain; that is fine).
5. **AI chat.**
   - **Prompt** (`server/src/chat/coach.ts`, `SYSTEM_PROMPT`): add an instruction that when the coach names a piece on a square it writes it as `<square>-<piece>` (e.g. "the e4-pawn", "your f3-knight"), and writes moves in numbered SAN (`3.Nf3`, `3…Nc6`) so that both get icons.
   - **Rendering** (`client/src/chat/ChatPanel.tsx`): assistant messages are rendered with `react-markdown`. Add icons to the text nodes: e.g. a `components` override or a small remark/rehype plugin that runs `tokenizeText` on text nodes and renders `PieceIcon`s, while code blocks stay as they are. Colour comes from the chat's current board FEN (the same one sent in the `<context>` block). This also gives icons to moves in chat, which 011 left out on purpose. That is now in scope.

**Acceptance:**

- [x] `tokenizeText` returns piece-on-square segments for both forms, covered by Vitest, including negative cases (bare squares, `d6-square`, `d4/e5`) and the colour fallback
- [x] "hits your e4-pawn" (Learning, 2…Nf6 in the Vienna) shows a white pawn icon before `e4-pawn`
- [x] "the f4-pawn will fall" (line goal summary) shows a black pawn icon
- [x] Mentions in Training feedback/explanations and in line-list cards show icons
- [x] The coach prompt tells the model to use the `<square>-<piece>` form; a chat answer that names "the e4-pawn" or "3.Nf3" shows icons; markdown formatting (bold, lists, code) still renders
- [x] Typecheck and tests pass; checked in a browser

**Notes:**

- The opening trees (`client/src/logic/trees/*.ts`) already mostly use the `e4-pawn` form (about 100 mentions), with a few `knight on e4` / `pawn on d5`. No content rewrite is needed. Optionally, normalise the few `<piece> on <square>` phrasings to one form.
