---
id: 006
type: ticket
title: Content verification script
labels: [ready-for-agent]
status: done
parent: 001
blocked_by: [003]
---

# 006: Content verification script

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there).

**Blocked by:** 003

**What to build:** `npm run verify` (root script) that loads every registered repertoire tree and for every node: checks legality with chess.js; evaluates with Stockfish (npm `stockfish`, Node) at a fixed depth; flags good/alternative moves losing more than a threshold for the mover, mistake nodes that are not actually worse, and goals that do not hold (mate leaf not checkmate, win-queen/win-rook/win-material leaf without the material swing, better-position leaf not favouring the user). Prints a readable report per tree/line/node; non-zero exit on any failure. Thresholds/depth configurable via constants or CLI flags.

- [x] Runs against the placeholder trees from ticket 003 (fix placeholders if flagged)
- [x] A deliberately broken fixture (illegal move, wrong goal) makes it exit non-zero (test or documented manual check)
- [x] Pure goal/label judgement functions have unit tests using fixed evals
