---
id: 002
type: ticket
title: Scaffold & layout shell
labels: [ready-for-agent]
status: done
parent: 001
blocked_by: []
---

# 002: Scaffold & layout shell

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there).

**Blocked by:** None (can start immediately)

**What to build:** A runnable app skeleton. `npm run dev` starts client (Vite+React, :5173) and server (Node, Fastify or Express, bound to localhost:3001) concurrently via npm workspaces; client proxies `/api` to the server. Right panel has a compact opening selector (Vienna Gambit, Caro-Kann Defense, Italian Game) and role toggle ("I play it" / "I face it"), with the chat area as a placeholder filling the rest. Colour is derived via `colourFor(opening, role)` from an Opening registry where each Opening declares the colour that plays it. Main area has a Learning | Training tab bar and a board (react-chessboard, light theme, green/cream) oriented with the user colour at the bottom; tab contents are placeholders. Vitest is wired up for the client logic.

- [x] `npm install && npm run dev` starts both packages; server has a `GET /api/health`
- [x] Opening/role selection derives colour correctly for all 6 combos (unit-tested)
- [x] Board orientation follows the derived colour; changing opening/role resets board and tab state
- [x] `npm test` runs Vitest; `npm run typecheck` (tsc) passes
