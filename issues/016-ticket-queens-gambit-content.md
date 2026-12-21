---
id: 016
type: ticket
title: Add Queen's Gambit opening (plays + faces)
labels: [ready-for-agent]
status: done
parent: 001
blocked_by: []
---

# 016: Add Queen's Gambit opening (plays + faces)

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there). Content rules follow tickets 007–009.

**Why:** v1 ships three openings, and all of them start 1.e4. The Queen's Gambit (1.d4 d5 2.c4) adds the first queen's-pawn opening. The spec's out-of-scope note says the data format supports more openings. This ticket uses that.

**What to build:**

1. **Register the opening.** In `client/src/logic/openings.ts`, add `'queens-gambit'` to `OpeningId` and add `{ id: 'queens-gambit', name: "Queen's Gambit", playedBy: 'white' }` to `OPENINGS`. Extend `client/src/logic/openings.test.ts` with the colour mapping: plays → white, faces → black.
2. **Two repertoire trees.** Create `client/src/logic/trees/queens-gambit-plays.ts` and `queens-gambit-faces.ts`, modelled on the Italian files, and register both in `client/src/logic/trees/index.ts`. Each tree has 4–6 lines of 8–14 half-moves: a main line, 2–3 real sidelines, and at least 2 trap lines where the opponent makes a natural mistake and the user punishes it. Each line ends in a concrete Goal. Every node explains why the piece moves (the idea and the threat). Key nodes have tree annotations. Each mistake is labelled with its refutation. Write piece-on-square mentions in the form ticket 015 recognises (`d5-pawn`, `knight on c3`).
   - Planned lines (replace any line that fails verification with a sound line on the same theme):
     - **Queen's Gambit, plays (White):** Queen's Gambit Declined main line (2…e6 3.Nc3 Nf6 4.Bg5); Queen's Gambit Accepted (2…dxc4 3.e3/e4, regaining the pawn); Slav (2…c6); trap: QGA, where Black holds the pawn with 3.e3 b5? 4.a4 c6 5.axb5 cxb5?? and 6.Qf3 wins the a8-rook; avoiding the Elephant Trap (4…Nbd7 5.cxd5 exd5: the line teaches that 6.Nxd5?? loses a piece and plays a sound move such as 6.e3).
     - **Queen's Gambit, faces (Black):** solid QGD (2…e6) and its structure; QGA with quick …Nf6/…e6 development, without holding the pawn; Albin Countergambit (2…e5) as an active alternative, including the Lasker Trap (3.dxe5 d4 4.e3? Bb4+ 5.Bd2 dxe3 6.Bxb4?? exf2+ 7.Ke2 fxg1=N+); Elephant Trap (4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5?? Nxd5! 7.Bxd8 Bb4+ 8.Qd2 Bxd2+ 9.Kxd2 Kxd8, and Black wins a piece); punishing an early, greedy cxd5/Qa4 plan.
3. **Verify everywhere else picks it up.** Check that the opening picker, the Learning and Training tabs, the AI chat context (the server takes `opening` from the client) and `npm run verify` need no per-opening changes. If one of them lists opening ids by hand, update it.

**Acceptance criteria:**

- [x] "Queen's Gambit" shows in the opening picker. "I play it" makes the user White, "I face it" makes the user Black.
- [x] `npm run verify` passes for both Queen's Gambit trees.
- [x] Both trees show correctly in Learning and can be drilled in Training.
- [x] The AI chat works with `queens-gambit:plays` / `queens-gambit:faces` selected.
- [x] Existing tests still pass, and `openings.test.ts` covers the new opening.

**Implementation notes (deviations from the planned lines):**

- *plays*: the trap 3…b5 is labelled `neutral`, not `mistake`. It is only 63cp worse than the best move, below verify's 75cp mistake gap, so the `mistake` label goes on 5…cxb5?? instead. The second trap is the QGA trap 4…Bg4? 5.Qb3 (b7 and f7 both hang; 5…Nbd7?? Bxf7#), in place of a second Elephant-style line.
- *faces*: "punishing an early, greedy cxd5/Qa4 plan" was dropped. The Exchange Variation covers early cxd5 as a sound sideline, and the tree keeps two traps (Elephant, Lasker). The Albin appears only as the Lasker Trap branch (4.e3?): the best line, 4.Nf3, ends at about −0.66 for Black and fails the good-position goal.
- *faces*: the Elephant Trap line runs to 18 plies (9…Kxd8), longer than the 8–14 guideline, because winning the piece takes that long.
