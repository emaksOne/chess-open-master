---
id: 005
type: ticket
title: AI chat with board annotations
labels: [ready-for-agent]
status: done
parent: 001
blocked_by: [002]
---

# 005: AI chat with board annotations

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there).

**Blocked by:** 002

**What to build:** The chat panel end to end. Server: Claude Agent SDK (TypeScript) using the locally logged-in Claude Code subscription; one conversation per `<opening>:<role>` in memory; exactly one in-process tool `annotate_board` (colours green|red|blue), all built-in tools disabled; coach system prompt; `POST /api/chat` streaming SSE events (text / annotate / done / error) and `POST /api/chat/clear`, per the spec contract. Context block (opening, role, tab, FEN, move history) prepended to every user message. Client: chat panel fills the right panel below selectors; streaming markdown rendering; model dropdown (Sonnet default, Opus, Haiku); Clear chat; assistant annotation layer on the board, visually distinct from tree annotations (e.g. dashed/semi-transparent), cleared on any move/navigation, on a new annotate event, or via "✕ Clear drawing". The board/annotation state should be exposed by a small shared store/context so Learning and Training tabs (tickets 003/004) feed FEN, history and moves into it.

- [x] Pure functions (context-building, tool-input → SSE event mapping, SSE parsing) have small unit tests
- [x] Manual check: asking a question streams an answer and can draw arrows; conversations are separate per opening/role
- [x] User stories 38–50 satisfied
