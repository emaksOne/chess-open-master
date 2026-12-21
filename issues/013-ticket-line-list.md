---
id: 013
type: ticket
title: Line list cards replace the move tree and Line dropdown
labels: [ready-for-agent]
status: open
parent: 010
blocked_by: [011]
---

# 013: Line list in the Learning sidebar

**Spec:** `issues/010-spec-board-and-notation-improvements.md` — Solution §3, user stories 36–56, Implementation Decisions "Line list", Testing Decisions "Tree module line view".

**Blocked by:** 011 (cards render moves, line names and goals with its move / rich-text components)

**What to build:** A line-view query in the tree module (table rows of move number + white/black cells with SAN, label, path, shared flag, current flag; split ply; parent line id/name; `hasTrap`). A new line-list component rendering one card per Line in tree order (closed: name, goal, trap badge; open = navigator's current line: move table with greyed shared moves, "↳ branches from …" marker, label colours, current-move highlight scrolled into view, click to jump). Remove the old move-tree component and the Line `<select>`. Branch chooser, keyboard navigation and "Open in Learning" keep working.

- [ ] Line view covered by Vitest using the fixture tree per the spec's testing decisions
- [ ] Learning sidebar shows the cards; dropdown and old tree are gone
- [ ] Typecheck and tests pass
