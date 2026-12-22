---
id: 019
type: ticket
title: Add Scotch Game opening (plays + faces)
labels: [ready-for-agent]
status: open
parent: 001
blocked_by: []
---

# 019: Add Scotch Game opening (plays + faces)

**Spec:** `issues/001-spec-chess-opening-trainer.md` (domain vocabulary, data shapes and API contract live there). Content rules follow tickets 007–009 and 016. Use ticket 016 (Queen's Gambit) as the reference for how to add an opening.

**Why:** The Scotch Game (1.e4 e5 2.Nf3 Nc6 3.d4) is a direct, open alternative to the Italian. White opens the centre at once instead of building up slowly with 3.Bc4. It suits players who want clear plans and open lines. It shares 1.e4 e5 2.Nf3 Nc6 with the Italian trees, so students can compare the two third moves.

**What to build:**

1. **Register the opening.** In `client/src/logic/openings.ts`, add `'scotch'` to `OpeningId` and add `{ id: 'scotch', name: 'Scotch Game', playedBy: 'white' }` to `OPENINGS`. Extend `client/src/logic/openings.test.ts` with the colour mapping: plays → white, faces → black.
2. **Two repertoire trees.** Create `client/src/logic/trees/scotch-plays.ts` and `scotch-faces.ts`, modelled on the Italian and Queen's Gambit files, and register both in `client/src/logic/trees/index.ts`. Each tree has 4–6 lines of 8–14 half-moves: a main line, 2–3 real sidelines, and at least 2 trap lines where the opponent makes a natural mistake and the user punishes it. Each line ends in a concrete Goal. Every node explains why the piece moves (the idea and the threat). Key nodes have tree annotations. Each mistake is labelled with its refutation. Write piece-on-square mentions in the form ticket 015 recognises (`d4-knight`, `knight on c6`), so that the hover hints from ticket 017 work.
   - Planned lines (replace any line that fails verification with a sound line on the same theme):
     - **Scotch, plays (White):**
       - Main line, Mieses Variation: 3…exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5 Qe7 7.Qe2 Nd5 8.c4. Teaches the e5 space grab and chasing the d5-knight.
       - Classical: 3…exd4 4.Nxd4 Bc5 5.Be3 Qf6 6.c3 Nge7 7.Bc4. Teaches defending the d4-knight and the f2 point.
       - Steinitz: 3…exd4 4.Nxd4 Qh4 5.Nc3 (or 5.Nb5), with rapid development against the early queen.
       - Early …Nxd4: 3…exd4 4.Nxd4 Nxd4? 5.Qxd4, where the queen centralises with tempo and White keeps a lasting lead.
       - Trap candidates (verify; keep the two that are sound): 3…d6 4.dxe5 dxe5?? 5.Qxd8+ Nxd8 (or Kxd8) with castling lost and lasting pressure; Mieses 6…Ng8?!/6…Nd5 7.c4 Ba6?/Nb6 lines where Black drops material on the e-file or the a6-bishop hangs; 4…Bc5 5.Be3 Bb6 6.Nf5?! is *not* a trap and should not be presented as one.
     - **Scotch, faces (Black):**
       - Main line: 3…exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5 Qe7 7.Qe2 Nd5 8.c4 Nb6 (or Ba6), with the plan of …d6/…a5 to break up White's centre.
       - Scotch Four Knights: 4.Nxd4 Nf6 5.Nc3 Bb4 6.Nxc6 bxc6 7.Bd3 d5, with free development.
       - Scotch Gambit: 4.Bc4 Nf6 (into the Two Knights; check it does not clash with the Italian trees) or 4…Bc5 5.c3 Nf6.
       - Göring Gambit: 4.c3 d5! 5.exd5 Qxd5 6.cxd4 Bg4, returning the pawn for easy development.
       - Trap candidates (verify; keep the two that are sound): Scotch Gambit 4.Bc4 Bc5 5.Ng5? Nh6! 6.Nxf7? Nxf7 7.Bxf7+ Kxf7 8.Qh5+ g6 9.Qxc5 d6, where Black is ahead in development and keeps the d4-pawn; Göring 4.c3 dxc3 5.Bc4?! cxb2 6.Bxb2 with Black holding the extra pawns; Classical 4.Nxd4 Bc5 5.Nxc6? Qf6! hitting f2, so White must give up time to defend it.
3. **Verify everywhere else picks it up.** Check that the opening picker, the Learning and Training tabs, the AI chat context (the server takes `opening` from the client) and `npm run verify` need no per-opening changes. If one of them lists opening ids by hand, update it. Add the Scotch Game to the list of openings in `README.md`.

**Acceptance criteria:**

- [x] "Scotch Game" shows in the opening picker. "I play it" makes the user White, "I face it" makes the user Black.
- [x] `npm run verify` passes for both Scotch trees.
- [ ] Both trees show correctly in Learning and can be drilled in Training.
- [x] Hover hints work on the piece and move mentions in both trees.
- [ ] The AI chat works with `scotch:plays` / `scotch:faces` selected.
- [x] Existing tests still pass, and `openings.test.ts` covers the new opening.
- [x] Any change from the planned lines is listed under "Implementation notes" in this ticket, as in ticket 016.

**Implementation notes (deviations from the planned lines):**

- *plays*: 3…d6 4.dxe5 dxe5?? was dropped as a trap. Stockfish rates 4…dxe5 5.Qxd8+ at only +0.44, about the same as 4…Nxe5, so it is not a mistake. 6…Ng8 was dropped too: its gap to 6…Qe7 sits right on the 75cp limit. The Mieses candidates 8…Ba6? and 8…Nb6 are sound main moves, not mistakes (8…Ba6 is the *faces* main line). A sound trap, 8…Nb4? 9.a3, was found but left out to stay within six lines.
- *plays*: the two traps are both new. **Steinitz 7…Qxg2? 8.Bf3**: Black grabs a second pawn and ignores Nxc7+ (+1.75). **Early …Nxd4 6…Qe7? 7.Be3**: the "pin" on the e5-pawn is broken, so the f6-knight has to go back to g8 (+3.86). 4…Nxd4 and 5…Nf6 are labelled `neutral`: they are dubious but less than 75cp worse than the best move. The Steinitz line uses 5.Nc3 Bb4 6.Be2 Qxe4 7.Nb5 (5.Nb5 is not used).
- *plays*: the Mieses main line (…8.c4) and both Steinitz lines (…8.bxc3, …8.Bf3) are 15 plies, one more than the 8–14 guideline.
- *faces*: the main line uses 8…Ba6 (not …Nb6) 9.b3 g6, so it can carry the trap **9.cxd5?? Bxe2**, where the c4-pawn is pinned to the queen. This line runs 18 plies and the trap line 18 plies, above the guideline, because the Mieses takes that long to reach.
- *faces*: none of the three planned traps holds up. Scotch Gambit 5.Ng5 Nh6 6.Nxf7 comes out level (−0.05). Göring 4…dxc3 5.Bc4 cxb2 6.Bxb2 is only +0.29 for Black. Classical 5.Nxc6 Qf6 is answered by 6.Qf3 (+0.21 for White). The second trap is the Göring line **7.Bd3? Bxf3**: the bishop cuts the d1-queen off from the d4-pawn, and Black wins it (+2.25 for Black).
- *faces*: the Scotch Gambit is 4.Bc4 Bc5 5.c3 Nf6 6.cxd4 Bb4+. This transposes to the Giuoco Piano main line of the Italian *plays* tree (…c3 Nf6 d4 exd4 cxd4 Bb4+). The Italian *faces* tree has no such branch, so there is no clash.
- No other code lists opening ids by hand. The picker (`SelectionBar`), the server chat schema and coach prompt, and `npm run verify` all read `OPENINGS` or the tree registry.
