---
id: 020
type: ticket
title: Add Sicilian Defense opening (plays + faces)
labels: [ready-for-agent]
status: open
parent: 001
blocked_by: []
---

# 020: Add Sicilian Defense opening (plays + faces)

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there). Content rules follow tickets 007–009, 016 and 019. Use the Caro-Kann trees as the reference for an opening played by Black.

**Why:** The Sicilian (1.e4 c5) is the most popular answer to 1.e4, and the trainer has only one opening for Black so far, the Caro-Kann. The two contrast well: the Caro-Kann is solid, while the Sicilian unbalances the game from move one.

**Scope:** The Sicilian is too large to cover in one tree. As Black, the user learns one system, the **Najdorf** (2…d6, 5…a6), plus answers to the common Anti-Sicilians. As White, the user learns the **Open Sicilian** (2.Nf3, 3.d4) against Black's main setups. Other systems are out of scope.

**What to build:**

1. **Register the opening.** In `client/src/logic/openings.ts`, add `'sicilian'` to `OpeningId` and add `{ id: 'sicilian', name: 'Sicilian Defense', playedBy: 'black' }` to `OPENINGS`. Extend `client/src/logic/openings.test.ts` with the colour mapping: plays → black, faces → white.
2. **Two repertoire trees.** Create `client/src/logic/trees/sicilian-plays.ts` and `sicilian-faces.ts`, and register both in `client/src/logic/trees/index.ts`. Each tree has 4–6 lines of about 8–14 half-moves (some planned lines need up to 18): a main line, 2–3 real sidelines, and at least 2 trap lines where the opponent makes a natural mistake and the user punishes it. Each line ends in a concrete Goal. Every node explains why the piece moves (the idea and the threat). Key nodes have tree annotations. Each mistake is labelled with its refutation. Write piece-on-square mentions in the form ticket 015 recognises (`d4-knight`, `knight on c6`), so that the hover hints from ticket 017 work.
   - Planned lines (replace any line that fails verification with a sound line on the same theme). Evals are from `npm run probe` at its default depth, from White's side:
     - **Sicilian, plays (Black):**
       - Main line, Najdorf English Attack: 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 (+0.26). Teaches why …a6 comes first, and the …e5 space grab in return for a weak d5-square.
       - Alapin: 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.Nf3 Nc6 6.cxd4 d6 (+0.17). Teaches hitting e4 while c3 is taken from White's knight.
       - Closed / Grand Prix: 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 Nd4 (−0.09). Teaches control of d4 and the long diagonal.
       - Trap, early e5 push: 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.e5? dxe5 (−1.69). Black wins a pawn; use a `better-position` goal.
       - Trap, Siberian Trap in the Smith-Morra: 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 e6 6.Bc4 Nf6 7.O-O Qc7 8.Qe2 Ng4 9.h3?? Nd4! (−4.25). Black wins the queen for two knights, so `win-material` probably fits and `win-queen` probably does not. 7…Qc7 is slightly dubious (+0.89), so it may need the `neutral` label.
     - **Sicilian, faces (White):**
       - Main line, Najdorf 6.Bg5: 5…a6 6.Bg5 e6 7.f4 Be7 8.Qf3 (+0.31 after 7…Be7). Teaches fast development and queenside castling.
       - Dragon, Yugoslav Attack: 5…g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 (+0.74), then 9.Bc4 or 9.O-O-O. Teaches trading the g7-bishop and the h-pawn attack.
       - Sveshnikov: 2…Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Ndb5 d6 7.Bg5 a6 8.Na3 b5 9.Nd5 (+0.28). Teaches playing for the d5-square.
       - Trap, Dragon with 6…Ng4??: 5…g6 6.Be3 Ng4?? 7.Bb5+ (+4.39). Black loses material whichever way the check is met.
       - Trap, Magnus Smith Trap: 5…Nc6 6.Bc4 g6?! 7.Nxc6 bxc6 8.e5 dxe5?? 9.Bxf7+ (+6.69 after 8…dxe5). The king must take, and White wins the queen on d8. The main mistake is 8…dxe5; 8…Ng4 keeps Black in the game (+0.39).
   - The Najdorf main line has little room: `good-position` fails below −0.30 for the user, and going on to 9.Qd2 O-O 10.O-O-O Nbd7 gives −0.34 for Black. End the line at a position that passes. Do not loosen the threshold.
3. **Verify everywhere else picks it up.** Ticket 019 found no hand-written lists of opening ids outside the registries. Confirm that this still holds for the opening picker, the Learning and Training tabs, the AI chat context and `npm run verify`. Add the Sicilian Defense to the list in `README.md` and change "five chess openings" to "six".

**Acceptance criteria:**

- [x] "Sicilian Defense" shows in the opening picker. "I play it" makes the user Black, "I face it" makes the user White.
- [x] `npm run verify` passes for both Sicilian trees.
- [x] Both trees show correctly in Learning and can be drilled in Training.
- [x] Hover hints work on the piece, square, line and move mentions in both trees.
- [x] The AI chat works with `sicilian:plays` / `sicilian:faces` selected.
- [x] Existing tests still pass, and `openings.test.ts` covers the new opening.
- [x] Any change from the planned lines is listed under "Implementation notes" in this ticket, as in tickets 016 and 019.

**Implementation notes (deviations from the planned lines):**

- All ten planned lines passed verification, so none was replaced. Each tree has 5 lines, and both have two trap lines.
- *plays*: the Najdorf main line ends at 8…Be7 as planned (−0.26 for Black, limit −0.30).
- *plays*: in the Siberian Trap, 7…Qc7 is labelled `neutral`, and its explanation says that 8.Re1 is the precise reply. The other move order (6…Qc7 7.O-O Nf6) reaches the same position and does not avoid the problem. The goal is `win-material`: Black is 4 points up after 10.hxg4 Nxe2+ 11.Bxe2.
- *faces*: the Najdorf line goes one move further than planned, 8.Qf3 Qc7 9.O-O-O (+0.01), so that the student actually castles queenside.
- *faces*: the Dragon line ends with 9.O-O-O (+1.15), not 9.Bc4.
- *faces*: in the Magnus Smith Trap, 6…g6 is labelled `neutral`: it is about 50cp worse than the best move, below the 75cp limit for a `mistake`. 8…Ng4 is named in the explanation of 8…dxe5, not given its own branch.
- *Length*: the Siberian Trap is 18 plies, the main line of *plays* is 16, and four of the *faces* lines are 17, because these positions take that long to reach.
- No code outside the registries lists opening ids by hand. The picker, both tabs, the server chat schema and `npm run verify` needed no change.
- Checked in a real browser: all 10 lines show in Learning and were drilled to their goal in Training. The chat answered with the right opening and colour for both keys.
- Seen on the way, not caused by this ticket: in Training, a click-to-move capture made while the opponent's piece is still sliding onto the target square can be lost. The Scotch drills do the same. It needs its own ticket.
