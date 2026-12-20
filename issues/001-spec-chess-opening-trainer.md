---
id: 001
type: spec
title: Chess Opening Trainer — v1
labels: [ready-for-agent]
status: open
created: 2026-12-20
---

# Chess Opening Trainer — v1

## Problem Statement

I want to get good at a small set of chess openings — both playing them and facing them — but generic resources don't fit how I learn. Opening books and videos explain the main line, yet they rarely show me, move by move, *why* each piece goes where it does, which natural-looking moves are mistakes, and how to concretely punish an opponent who makes them (quick mate, winning the queen, a fork that wins a rook, or simply a clearly better position). Playing full games against an engine wastes time: I only care about the first 8–15 moves and the moment the opening "pays off". When I get a move wrong I want to be told immediately and try again, not discover it twenty moves later. And when something is unclear I want to ask a knowledgeable assistant about the exact position in front of me without copy-pasting anything.

## Solution

A local-only web app for one user that teaches and drills three openings — **Vienna Gambit**, **Caro-Kann Defense**, **Italian Game** — from either side.

- In a right-hand panel I pick an **opening** and a **role**: *"I play it"* or *"I face it"*. The role determines my colour automatically (e.g. Vienna + I face it → I'm Black).
- The main area has two tabs:
  - **Learning** — step through a curated move tree for the chosen opening/role. Every move has a text explanation of why it is played, moves are colour-coded (good / mistake / trap / punishing reply), branches are clickable, and key ideas are drawn as arrows on the board. Each line ends in a clearly stated goal.
  - **Training (Gym)** — the computer plays one of the prepared variations (main line, sideline, or a common mistake I should punish). I must find the right moves. A wrong move is taken back with an explanation; repeated failures give progressively stronger hints. When I reach the line's goal I get a result card and move on to the next drill. No full games.
- The rest of the right panel is an **AI chat** (Claude via the Claude Agent SDK, using my Claude subscription). It automatically knows the current opening, role, tab, position and move history, can **draw arrows and highlights on the board**, and can be cleared.
- Lightweight per-line stats are kept in the browser so training focuses on lines I get wrong.

## User Stories

### Selection & layout
1. As a learner, I want to choose an opening from Vienna Gambit, Caro-Kann Defense and Italian Game in the right panel, so that I focus on one opening at a time.
2. As a learner, I want to choose a role of "I play it" or "I face it", so that I can study both using and countering an opening.
3. As a learner, I want my colour to be derived automatically from the opening and role, so that I never end up in a nonsensical combination like "Caro-Kann as White".
4. As a learner, I want the board oriented with my colour at the bottom, so that I see the position from my own perspective.
5. As a learner, I want to switch between Learning and Training tabs at the top of the main area, so that I can alternate between studying and practicing.
6. As a learner, I want the opening/role selectors to be compact at the top of the right panel, so that most of the panel is available for the chat.
7. As a learner, I want changing the opening or role to reset the board and the current tab's state, so that I don't see stale positions from a different opening.

### Learning tab
8. As a learner, I want to see the classical main line of the chosen opening/role first, so that I learn the most important line before sidelines.
9. As a learner, I want to step forward and backward through moves with ⏮ ◀ ▶ ⏭ buttons, so that I can study at my own pace.
10. As a learner, I want the keyboard left/right arrows (and home/end) to step through moves, so that I can study without the mouse.
11. As a learner, I want a text area under the board explaining the current move — why that piece moves, the idea and the threat — so that I understand rather than memorize.
12. As a learner, I want a clickable move tree beside the board showing the main line and indented branches, so that I can see all prepared variations at a glance.
13. As a learner, I want to click any move in the tree to jump to that position, so that I can navigate directly.
14. As a learner, I want moves colour-coded (green good, red mistake, gold punishing move / trap), so that I can tell at a glance which moves are good and which are bad.
15. As a learner, I want bad moves (common mistakes) shown as branches with their refutation, so that I learn what not to play and how it gets punished.
16. As a learner, I want lines where the opponent errs to end with a concrete punishment (quick mate, winning the queen, fork winning a rook, or a clearly better position), so that I learn how to cash in.
17. As a learner, I want the goal of each line stated when I reach its end, so that I know what the line was building toward.
18. As a learner, I want key ideas drawn as arrows/highlights on the board for each move, so that I see threats and plans visually.
19. As a learner, I want to choose which branch to follow when stepping forward at a branching point, so that I can explore sidelines without clicking the tree.
20. As a learner, I want an "Open in Learning" link from a finished drill to land me on that exact line, so that I can review what I just practiced.

### Training tab
21. As a trainee, I want the computer to play one of the prepared variations from the tree, so that I practice exactly the lines I studied.
22. As a trainee, I want the computer sometimes to play a common mistake, so that I practice punishing it.
23. As a trainee, I want lines I perform poorly on to be chosen more often, so that I practice my weak spots.
24. As a trainee, I want an optional "Line" dropdown to drill one specific variation, so that I can focus deliberately.
25. As a trainee playing White, I want to make the first move; as Black, I want the computer to open, so that the drill matches real play.
26. As a trainee, I want the computer to reply after a short (~400 ms) animated delay, so that I can follow its moves.
27. As a trainee, I want any move marked "good" in the tree for that position — including listed alternatives — to be accepted, so that I'm not punished for reasonable book moves.
28. As a trainee, I want the drill to continue along the main line of the variation after I play an accepted alternative, so that the drill stays focused.
29. As a trainee, I want a wrong move to be automatically taken back, so that I can retry immediately.
30. As a trainee, I want to be told why my move was wrong (the tree's specific explanation if it's a known bad move, otherwise a generic "not the move for this line"), so that I learn from the mistake.
31. As a trainee, I want the piece to move highlighted after 2 failed attempts, so that I get a nudge without the full answer.
32. As a trainee, I want a "Show move" option after 3 failed attempts, so that I'm never stuck.
33. As a trainee, I want to see the explanation of each accepted move (mine and the computer's), so that training reinforces understanding.
34. As a trainee, I want the drill to end when I reach the line's goal, so that I don't waste time playing a full game.
35. As a trainee, I want a result card showing the goal achieved (e.g. "Won the queen", "Smothered mate", "Better position"), a one-line summary and my mistake count, so that I know how I did.
36. As a trainee, I want "Next drill", "Retry this line" and "Open in Learning" buttons on the result card, so that I can choose what to do next.
37. As a trainee, I want my per-line attempts and accuracy remembered between sessions in the browser, so that weighting and progress persist.

### AI chat
38. As a learner, I want a chat assistant in the right panel, so that I can ask questions while learning or training.
39. As a learner, I want the chat to use my Claude subscription via the Claude Agent SDK, so that I don't need a separate API key.
40. As a learner, I want every message to automatically include the current opening, role, tab, position (FEN) and move history, so that I can ask "why not Nf3 here?" without explaining context.
41. As a learner, I want answers to stream in as they're generated, so that the chat feels responsive.
42. As a learner, I want answers rendered as markdown, so that move lists and emphasis read well.
43. As a learner, I want a model dropdown (Sonnet default, Opus, Haiku), so that I can trade speed for depth.
44. As a learner, I want a "Clear chat" button that resets the conversation for the current opening/role, so that I can start fresh; the automatic context still applies afterwards.
45. As a learner, I want separate conversations per opening/role, so that discussions don't bleed into each other.
46. As a learner, I want the assistant to draw arrows and highlight squares on the board when explaining, so that I can see what it means.
47. As a learner, I want assistant drawings colour-coded (green = good idea/move, red = threat/mistake, blue = attention), so that their meaning is consistent.
48. As a learner, I want assistant drawings visually distinct from the tree's own arrows, so that I know which source they come from.
49. As a learner, I want assistant drawings to clear when a move is made or I navigate, when the assistant draws again, or when I click "✕ Clear drawing", so that the board doesn't get cluttered.
50. As a learner, I want the assistant to be Q&A only (no file system or shell access), so that it is safe and focused.

### Content quality & running locally
51. As the user, I want every move in the curated trees verified legal, so that the app never shows impossible positions.
52. As the user, I want the trees' good/bad labels and goals checked against Stockfish at build time, so that I don't learn unsound lines.
53. As the user, I want to add a new opening by adding one data file per role, so that the app can grow.
54. As the user, I want to start everything with a single `npm run dev`, so that running it locally is trivial.

## Implementation Decisions

### Architecture
- TypeScript end to end. npm workspaces with two packages: **client** (Vite + React) and **server** (small Node HTTP server, Express or Fastify). `npm run dev` runs both concurrently; client on port 5173, server on 3001; client proxies chat requests to the server.
- Local-only, single user, no authentication, no database.
- Libraries: `chess.js` for rules/FEN/SAN, `react-chessboard` for the board (supports custom arrows and square styles), `stockfish` (npm, Node) used only by the verify script.
- UI: light theme, classic green/cream board, English text, no sound.

### Domain vocabulary
- **Opening** — Vienna Gambit, Caro-Kann Defense, Italian Game.
- **Role** — `plays` ("I play it") or `faces` ("I face it"). **Colour** is derived: `colourFor(opening, role)`; each Opening declares the colour that plays it.
- **Repertoire tree** — the curated move tree for one (Opening, Role). Six in v1.
- **Node** — one half-move in a tree.
- **Line** — a root-to-leaf path through a tree, with an id and a name; the unit of drilling and stats.
- **Goal** — the outcome at a line's leaf: `mate`, `win-queen`, `win-rook`, `win-material`, `better-position`, `good-position`, plus a short human summary. (`good-position` added 2026-12-20: sound main lines/sidelines that end roughly level — verified as "user not worse", eval ≥ −0.30; `better-position` (≥ +0.50) is for lines where the opponent errs.)
- **Drill** — one Training run over one Line.
- **Annotation** — arrows/highlights on the board; sources are `tree` and `assistant`.

### Repertoire tree data shape (decision, not final code)
```ts
type Label = 'good' | 'alternative' | 'mistake' | 'punish' | 'neutral';
type Annotation = {
  arrows?: { from: Square; to: Square; color: 'green' | 'red' | 'blue' }[];
  highlights?: { square: Square; color: 'green' | 'red' | 'blue' }[];
};
type Node = {
  san: string;
  label: Label;
  explanation: string;          // why this piece moves; idea and threat
  annotation?: Annotation;
  children: Node[];             // first child = main continuation
  goal?: { kind: GoalKind; summary: string };   // on leaves
  lineName?: string;            // on the first node of a named branch
};
type RepertoireTree = { opening: OpeningId; role: Role; colour: Colour; root: Node[]; };
```
- Trees are authored data files, one per (Opening, Role), each with 4–6 lines of 8–14 half-moves: the main line, 2–3 real sidelines, and at least 2 trap lines where the opponent makes a natural mistake and the user punishes it.
- Planned lines (may be swapped if verification shows a line is unsound):
  - **Vienna — plays (White):** 3…d5 main (4.fxe5 Nxe4 5.Nf3/Qf3); 3…exf4 4.e5 (incl. knight trapped on e4); 3…d6 solid; Vienna vs 2…Nc6.
  - **Vienna — faces (Black):** 3…d5! counter; punishing 4.exd5? e4!; sidestepping with 2…Nc6 / 2…Bc5.
  - **Caro-Kann — plays (Black):** Advance (3.e5 Bf5); Classical (4…Bf5); Exchange/Panov; Two Knights; avoiding the Qe2/Nd6# smothered-mate trap.
  - **Caro-Kann — faces (White):** Advance (Short system); Fantasy (3.f3); punishing …Nd7/…Ngf6?? Nd6#; Exchange.
  - **Italian — plays (White):** Giuoco Piano (c3 + d4); Two Knights 4.Ng5 → Fried Liver on 5…Nxd5?; punishing the Blackburne Shilling (3…Nd4); Légal-mate pattern.
  - **Italian — faces (Black):** Giuoco Pianissimo; Two Knights with 5…Na5! (avoiding the Fried Liver); the Blackburne Shilling trick vs a greedy 4.Nxe5?; punishing early Ng5/Qh5 attacks.

### Opening logic module (client, pure TS — the main seam)
A deep module with no React or network dependencies; the UI is a thin shell over it.
- **Tree queries:** list the Lines of a tree; resolve a node path into a FEN, move history, explanation and tree annotation.
- **Learning navigator:** cursor over a tree — `next(branchIndex?)`, `prev()`, `toStart()`, `toEnd()`, `jumpTo(path)`, `jumpToLine(lineId)`; exposes the current position, explanation, label, annotation, and available branches.
- **Drill session:**
  - `startDrill({ tree, stats, rng, lineId? })` → picks a Line (weighted by stats unless `lineId` given); if the computer moves first, plays its opening move(s).
  - `submitMove(session, move)` → one of:
    - `accepted` — move is `good`/`alternative` at that node (an alternative is accepted, then the drill rejoins the line's main continuation), plus the computer's reply and its explanation;
    - `rejected` — with `reason` (the tree's explanation if the move is a known `mistake` node, else a generic message) and `hintLevel` (0 none, 1 highlight-from-square after 2 failures, 2 "Show move" available after 3);
    - `goalReached` — with Goal, summary and mistake count.
  - `revealMove(session)` → the expected move (for "Show move").
  - Randomness is injected (`rng`) so behaviour is deterministic in tests.
- **Line weighting:** each Line's weight grows with its error rate and shrinks with consecutive clean completions; unseen lines get a neutral weight. Exact formula left to implementation but must be monotonic in error rate.
- **Stats store:** per-line attempts, clean completions and mistakes, persisted in `localStorage` behind a tiny interface so the logic module receives plain data.

### Client UI
- Layout: main area (tab bar Learning | Training, board, move tree/explanation or drill controls) + right panel (opening selector, role toggle, chat filling the remaining height).
- Board shows two annotation layers: tree annotations (normal style) and assistant annotations (distinct style, e.g. dashed or semi-transparent with an assistant marker). Assistant annotations clear on any move or navigation, on a new `annotate_board` event, or via a "✕ Clear drawing" control.
- Training: opponent reply animated after ~400 ms; wrong move snaps back with the reason shown; after 2 failures highlight the from-square; after 3 offer "Show move"; result card with Next drill / Retry this line / Open in Learning.

### Chat server & API
- Uses the Claude Agent SDK (TypeScript), authenticating via the locally logged-in Claude Code CLI so it uses the user's subscription.
- One conversation per (Opening, Role), held in server memory; lost on restart.
- Exactly one tool exposed to Claude: an in-process custom tool **`annotate_board`** with input `{ arrows?: {from,to,color}[], highlights?: {square,color}[] }`, colours limited to `green | red | blue`. All built-in tools (file system, shell, web) disabled. System prompt frames Claude as a chess-opening coach, tells it to use `annotate_board` when pointing at squares/moves, and to answer in concise markdown.
- API contract:
  - `POST /api/chat` — body `{ conversationKey: "<opening>:<role>", model: "sonnet" | "opus" | "haiku", message: string, context: { opening, role, tab, fen, moveHistory: string[] } }`; responds with a stream (SSE) of events:
    - `{ type: "text", delta }`
    - `{ type: "annotate", arrows, highlights }`
    - `{ type: "done" }` / `{ type: "error", message }`
  - `POST /api/chat/clear` — body `{ conversationKey }`; drops that conversation.
- The context is prepended to every user message as a compact, structured block (default context); the user never has to type it.

### Content verification
- `npm run verify` loads all repertoire trees and, for every node: checks legality with `chess.js`; evaluates the position with Stockfish at a fixed depth; flags `good`/`alternative` moves that lose more than a threshold for the mover, `mistake` nodes that aren't actually worse, and Goals that don't hold (e.g. `mate` leaf isn't checkmate, `win-queen` leaf doesn't show the material swing, `better-position` leaf isn't evaluated in the user's favour). Non-zero exit on any failure.

## Testing Decisions

- **Good tests exercise external behaviour through the public interface of a module**, not its internals: given a tree and a sequence of user actions, assert what the user would observe (accepted/rejected, reason, hint level, computer reply, goal reached, position). They must survive refactors of internals.
- **Seam A — Opening logic module (primary, Vitest):**
  - Learning navigator: stepping, branching, jumping to a line, start/end, correct FEN/explanation/annotation at each node.
  - Drill session: correct move accepted and computer replies per line; alternative move accepted and drill rejoins main line; known mistake rejected with the tree's explanation; unknown move rejected with generic reason; hint escalation after 2 and 3 failures; `revealMove`; goal detection and mistake count; computer moves first when the user is Black.
  - Line weighting: with a seeded `rng`, weak lines are selected more often than strong ones; explicit `lineId` overrides weighting.
  - Tests use small hand-written fixture trees, not the real content, so they don't break when content changes.
- **Seam B — Content verification (`npm run verify`):** validates the real repertoire data (legality, labels, goals) with chess.js + Stockfish. It's a data test, run manually and before committing content changes.
- **Chat server:** no automated tests by default; it's a thin adapter over the Agent SDK. If the context-building or `annotate_board` → SSE mapping grows non-trivial, add small unit tests for those pure functions only.
- **UI:** no component or E2E tests in v1; verified manually by running the app.
- **Prior art:** none — greenfield repo.

## Out of Scope

- Openings beyond Vienna Gambit, Caro-Kann and Italian Game (the data format supports adding more later).
- Playing full games, or engine play beyond the prepared tree (no live Stockfish opponent in v1).
- Engine-judged move acceptance during training (acceptance is book-based).
- Live AI-generated opening content; trees are curated and committed.
- Lichess/Chess.com integration, PGN import/export, opening explorer statistics.
- Multi-user support, accounts, authentication, deployment/hosting.
- Persisting chat history across server restarts.
- Giving the assistant any tool other than `annotate_board`.
- Dark theme, sound, mobile-optimised layout, localisation.
- UI component tests and E2E tests.

## Further Notes

- The app is intended to run only locally for a single user; the server should bind to `localhost`.
- The Agent SDK requires the user to be logged in to Claude Code on this machine (`claude` CLI is installed).
- Node v26 is available locally.
- Content authoring is the biggest effort and the biggest correctness risk; the verify script is the guardrail. If a planned trap line turns out unsound under Stockfish, replace it with a sound one of the same theme rather than shipping it.
- Possible follow-ups: Stockfish fallback when leaving the book, more openings, spaced-repetition scheduling of lines, PGN export of lines.
