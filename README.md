# Chess Opening Trainer

A local, single-user web app that teaches and drills six chess openings — **Vienna Gambit**, **Caro-Kann Defense**, **Italian Game**, **Queen’s Gambit**, **Scotch Game** and **Sicilian Defense** — from either side of the board.

- **Pick an opening and a role** in the right panel: *I play it* or *I face it*. Your colour follows from that choice (e.g. Vienna + "I face it" → Black), and the board is shown from your side.
- **Learning tab:** step through a curated move tree for the opening.
  - Every move has an explanation and is colour-coded: green = good, red = mistake, gold = punishing move or trap.
  - Branches are clickable, and key ideas are drawn as arrows on the board.
  - Every line ends with a stated goal, such as checkmate, winning the queen, or a good or better position.
- **Training tab (gym):** the computer plays one of the prepared lines, sometimes including a common mistake you should punish, and you must find the right moves.
  - A wrong move is taken back with an explanation.
  - After 2 failed tries the piece to move is highlighted; after 3 you can use "Show move".
  - A drill ends when you reach the line's goal.
  - Lines you get wrong come up more often. Per-line stats are saved in your browser.
- **AI chat:** ask Claude about the position in front of you.
  - It already knows the opening, role, tab, position and move history.
  - It can draw arrows and highlight squares on the board.
  - There is a separate conversation per opening/role, plus a model picker (Sonnet, Opus, Haiku).

## Requirements

- **Node.js 26** or newer, with npm.
- **Claude Code CLI**, installed and logged in (`claude`). The chat uses your Claude subscription through the Claude Agent SDK, so no API key is needed.
  - Without it, the chat won't answer, but Learning and Training still work.

## Run it

```sh
npm install
npm run dev
```

Then open **http://localhost:5173**.

`npm run dev` starts two processes:
- **Client:** Vite + React on port 5173.
- **Server:** the Fastify chat server on `localhost:3001`. The client forwards `/api` requests to it.

Both bind to localhost only. Chat history lives in server memory and is lost when the server restarts.

## Other commands

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest) for every package |
| `npm run typecheck` | TypeScript check for every package |
| `npm run verify` | Checks all opening trees with chess.js and Stockfish. Exits non-zero on any problem. See [verify/README.md](verify/README.md) |
| `npm run verify -- --tree vienna:plays` | Verify a single tree (the flag can be repeated) |
| `npm run probe -w verify -- "e4 e5 Nc3" --all` | Authoring helper: Stockfish eval and best line for a position |
| `npm run build -w client` | Production build of the client |

## Project layout

```
client/   Vite + React app
  src/logic/        pure-TS opening logic: openings, tree queries, learning navigator,
                    drill session, line weighting, stats store (+ tests)
  src/logic/trees/  curated repertoire trees, one file per (opening, role)
  src/board/        shared board state (position, tree + assistant annotations)
  src/tabs/         Learning and Training tabs
  src/chat/         chat panel, SSE client
server/   Fastify server: POST /api/chat (SSE stream), POST /api/chat/clear,
          Claude Agent SDK with a single annotate_board tool
verify/   content verification script (chess.js + Stockfish)
issues/   spec and tickets (local issue tracker)
```

## Adding an opening

1. Add the opening to `OPENINGS` (and the `OpeningId` type) in `client/src/logic/openings.ts`.
2. Write one tree file per role in `client/src/logic/trees/`, e.g. `<opening>-plays.ts` and `<opening>-faces.ts`. Use the existing files and the `m(...)` helper as a model.
3. Register both trees in `client/src/logic/trees/index.ts`.
4. Run `npm run verify` until it passes.

### Goals

Each line ends in one of these goals:

| Goal | Use it for |
|---|---|
| `mate` | Lines that end in checkmate |
| `win-queen`, `win-rook`, `win-material` | Traps where you win material |
| `better-position` | Lines where the opponent erred; needs at least +0.50 for you |
| `good-position` | Sound main lines that end roughly level; you must not be worse than −0.30 |

### Lines that aren't drilled

Lines where *your own* move is labelled `mistake` appear only in the Learning tab. Training never drills them.

## Spec

The full v1 spec is in [issues/001-spec-chess-opening-trainer.md](issues/001-spec-chess-opening-trainer.md).
