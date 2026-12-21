// Queen's Gambit as White — curated content (ticket 016). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const queensGambitPlays: RepertoireTree = {
  opening: 'queens-gambit',
  role: 'plays',
  intro:
    'Queen’s Gambit as White: after 1.d4 d5, 2.c4 offers the c4-pawn to pull Black’s d5-pawn away from the centre. ' +
    'If Black declines, you build up calmly with Nc3, Bg5, e3 and Nf3. If Black takes, you win the pawn back with e3 and Bxc4 and enjoy the centre. ' +
    'Along the way you learn to sidestep the Elephant Trap and to punish two greedy mistakes.',
  mainLineName: 'Queen’s Gambit Declined',
  root: [
    m('d4', 'good', 'Take the centre with the queen’s pawn; the d4-pawn is guarded by the queen, so it is stable from move one.', [
      m('d5', 'good', 'Black mirrors you and stakes an equal claim to the centre.', [
        m(
          'c4',
          'good',
          'The Queen’s Gambit: offer the c4-pawn. It attacks the d5-pawn from the side, so Black must decide between holding the centre and taking a pawn that is hard to keep.',
          [
            // ── Main line: Queen's Gambit Declined ──────────────────────
            m('e6', 'good', 'The Queen’s Gambit Declined: Black backs up the d5-pawn with another pawn. Solid, but the c8-bishop is now shut in.', [
              m('Nc3', 'good', 'Develop and add a second attacker on the d5-pawn: the c4-pawn and the knight on c3 both hit it.', [
                m('Nf6', 'good', 'Black develops and defends d5 a third time.', [
                  m(
                    'Bg5',
                    'good',
                    'Pin the f6-knight to Black’s queen. The f6-knight is a key defender of d5, so pinning it adds pressure on Black’s centre.',
                    [
                      m('Be7', 'good', 'Black breaks the pin by putting the bishop between the f6-knight and the queen.', [
                        m('e3', 'good', 'Open the f1–a6 diagonal for the f1-bishop and lock in your d4-pawn. Your dark-squared bishop is already outside the pawn chain.', [
                          m('O-O', 'good', 'Black castles to safety.', [
                            m(
                              'Nf3',
                              'good',
                              'Complete your kingside development. Next: Rc1, Bd3 and castling, with steady pressure on the c-file and on d5.',
                              [],
                              {
                                goal: {
                                  kind: 'good-position',
                                  summary: 'Smooth development, a pin on the f6-knight and lasting pressure on d5: the classic QGD edge.',
                                },
                                annotation: { arrows: [{ from: 'a1', to: 'c1', color: 'blue' }] },
                              },
                            ),
                          ]),
                        ]),
                      ]),

                      // Elephant Trap: White must not take on d5
                      m(
                        'Nbd7',
                        'good',
                        'Black blocks with the b8-knight instead. It looks as if the d5-pawn is weak now — careful, this sets the Elephant Trap.',
                        [
                          m('cxd5', 'good', 'Release the tension: the Exchange gives you a clear plan against Black’s d5-pawn.', [
                            m('exd5', 'good', 'Black recaptures with the pawn, opening the e-file and the c8–h3 diagonal.', [
                              m(
                                'e3',
                                'good',
                                'Do NOT grab the d5-pawn with 6.Nxd5?? — that is the Elephant Trap: 6…Nxd5! 7.Bxd8 Bb4+ 8.Qd2 Bxd2+ 9.Kxd2 Kxd8 and Black wins a piece. The f6-knight only looks pinned: if you take Black’s queen, …Bb4+ wins yours back. Just open the f1-bishop with e3.',
                                [
                                  m('c6', 'good', 'Black firms up the d5-pawn and prepares …Bd6 or …Be7.', [
                                    m(
                                      'Bd3',
                                      'good',
                                      'Develop the bishop to its best diagonal, b1–h7, aiming at h7. Next: Qc2, Nge2 or Nf3, and either castle short or start the minority attack with b4-b5.',
                                      [],
                                      {
                                        goal: {
                                          kind: 'good-position',
                                          summary: 'Trap avoided: a healthy Exchange structure with the easier plans for White.',
                                        },
                                        annotation: { arrows: [{ from: 'd3', to: 'h7', color: 'blue' }] },
                                      },
                                    ),
                                  ]),
                                ],
                                {
                                  annotation: {
                                    arrows: [{ from: 'c3', to: 'd5', color: 'red' }],
                                    highlights: [{ square: 'd5', color: 'red' }],
                                  },
                                },
                              ),
                            ]),
                          ]),
                        ],
                        { lineName: 'Elephant Trap avoided', annotation: { arrows: [{ from: 'f8', to: 'b4', color: 'red' }] } },
                      ),
                    ],
                    { annotation: { arrows: [{ from: 'g5', to: 'f6', color: 'green' }] } },
                  ),
                ]),
              ]),
            ]),

            // ── Queen's Gambit Accepted ───────────────────────────────────
            m(
              'dxc4',
              'good',
              'The Queen’s Gambit Accepted: Black takes the pawn, giving up the centre for now. The c4-pawn cannot be held for long.',
              [
                m(
                  'e3',
                  'good',
                  'Open the f1–a6 diagonal so the f1-bishop can take back on c4. You also keep your d4-pawn guarded.',
                  [
                    m('Nf6', 'good', 'Black develops and stops you from playing e4 in one go.', [
                      m('Bxc4', 'good', 'Win the pawn back. Material is level and your bishop is active on c4.', [
                        m('e6', 'good', 'Black opens the f8-bishop and keeps things solid.', [
                          m('Nf3', 'good', 'Develop and guard the d4-pawn a third time, after the queen and the e3-pawn.', [
                            m('c5', 'good', 'Black strikes at your d4-pawn — the standard way to fight for the centre in the QGA.', [
                              m('O-O', 'good', 'Castle first: your king is safe before the centre opens.', [
                                m(
                                  'a6',
                                  'good',
                                  'Black prepares …b5 to chase your c4-bishop with tempo.',
                                  [],
                                  {
                                    goal: {
                                      kind: 'good-position',
                                      summary: 'Pawn regained, quick development and the freer game.',
                                    },
                                    annotation: { arrows: [{ from: 'b7', to: 'b5', color: 'red' }] },
                                  },
                                ),
                              ]),
                            ]),
                          ]),
                        ]),

                        // Trap: 4…Bg4? leaves b7 (and f7) loose
                        m(
                          'Bg4',
                          'mistake',
                          'Natural-looking, but the c8-bishop leaves the queenside: the b7-pawn is now undefended, and f7 is only guarded by the king.',
                          [
                            m(
                              'Qb3',
                              'punish',
                              'Double attack: the queen hits the b7-pawn, and together with the c4-bishop it hits f7. If 5…Nbd7?? then Bxf7# is mate.',
                              [
                                m('e6', 'neutral', 'Black shuts the c4-bishop out of f7, but cannot save b7 as well.', [
                                  m('Qxb7', 'punish', 'Take the pawn. It also hits the b8-knight, and the a8-rook is in danger.', [
                                    m('Nbd7', 'neutral', 'Black saves the knight and defends the a8-rook with the queen.', [
                                      m(
                                        'Nc3',
                                        'good',
                                        'Develop calmly. Don’t take on a8: 7.Qxa8?? Qxa8 loses your queen for a rook. You are a clean pawn up with a safe position.',
                                        [],
                                        {
                                          goal: { kind: 'better-position', summary: 'An extra pawn and the more active pieces.' },
                                          annotation: { highlights: [{ square: 'a8', color: 'red' }] },
                                        },
                                      ),
                                    ]),
                                  ]),
                                ]),
                              ],
                              {
                                annotation: {
                                  arrows: [
                                    { from: 'b3', to: 'b7', color: 'green' },
                                    { from: 'b3', to: 'f7', color: 'green' },
                                  ],
                                },
                              },
                            ),
                          ],
                          { lineName: 'QGA: 4…Bg4? 5.Qb3', annotation: { highlights: [{ square: 'b7', color: 'red' }] } },
                        ),
                      ]),
                    ]),

                    // Trap: holding the pawn with …b5
                    m('b5', 'neutral', 'Black tries to hold the extra c4-pawn with another pawn. Risky: it loosens the queenside, and you go after it at once.', [
                      m('a4', 'good', 'Undermine the b5-pawn at once: it is what holds c4.', [
                        m('c6', 'neutral', 'Black props up the b5-pawn with another pawn.', [
                          m('axb5', 'good', 'Take: this opens the a-file for your a1-rook. If Black recaptures with the c6-pawn, the long h1–a8 diagonal to the a8-rook opens as well.', [
                            m(
                              'cxb5',
                              'mistake',
                              'The natural recapture is a blunder: the long diagonal f3–a8 is now completely open.',
                              [
                                m(
                                  'Qf3',
                                  'punish',
                                  'The queen hits the a8-rook along the f3–a8 diagonal. Black cannot keep everything: …Nc6 is met by Qxc6+, winning a knight.',
                                  [],
                                  {
                                    goal: { kind: 'win-material', summary: 'Black’s queenside falls apart: you win a piece or the a8-rook.' },
                                    annotation: { arrows: [{ from: 'f3', to: 'a8', color: 'green' }] },
                                  },
                                ),
                              ],
                              { annotation: { highlights: [{ square: 'a8', color: 'red' }] } },
                            ),
                          ]),
                        ]),
                      ]),
                    ], { lineName: 'QGA: holding the pawn with …b5?', annotation: { arrows: [{ from: 'a2', to: 'a4', color: 'blue' }] } }),
                  ],
                  { annotation: { arrows: [{ from: 'f1', to: 'c4', color: 'blue' }] } },
                ),
              ],
              { lineName: 'Queen’s Gambit Accepted' },
            ),

            // ── Slav Defence ──────────────────────────────────────────────
            m(
              'c6',
              'good',
              'The Slav: Black defends the d5-pawn with the c-pawn, keeping the c8–h3 diagonal open for the c8-bishop.',
              [
                m('Nf3', 'good', 'Develop and keep control of e5.', [
                  m('Nf6', 'good', 'Black develops and guards d5 again.', [
                    m('Nc3', 'good', 'More pressure on d5, and now …dxc4 really threatens to hold the extra pawn with …b5.', [
                      m('dxc4', 'good', 'Black takes now that you have committed the c3-knight.', [
                        m('a4', 'good', 'Discourage …b5, so the c4-pawn is hard to defend.', [
                          m('Bf5', 'good', 'Black develops the bishop outside the pawn chain — the Slav’s main idea.', [
                            m('e3', 'good', 'Open the f1-bishop to win back the c4-pawn.', [
                              m('e6', 'good', 'Black opens the f8-bishop.', [
                                m(
                                  'Bxc4',
                                  'good',
                                  'Pawn regained. Next: castle and play Qe2 and e4 to take over the centre.',
                                  [],
                                  {
                                    goal: { kind: 'good-position', summary: 'Material level, a bit more space and the easier play.' },
                                    annotation: { arrows: [{ from: 'e3', to: 'e4', color: 'blue' }] },
                                  },
                                ),
                              ]),
                            ]),
                          ]),
                        ], { annotation: { arrows: [{ from: 'a4', to: 'b5', color: 'green' }] } }),
                      ]),
                    ]),
                  ]),
                ]),
              ],
              { lineName: 'Slav Defence' },
            ),
          ],
          { annotation: { arrows: [{ from: 'c4', to: 'd5', color: 'green' }] } },
        ),
      ]),
    ]),
  ],
};
