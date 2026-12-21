// Caro-Kann Defense as Black. Verified with `npm run verify -- --tree caro-kann:plays`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const caroKannPlays: RepertoireTree = {
  opening: 'caro-kann',
  role: 'plays',
  intro:
    'The Caro-Kann: 1…c6 prepares …d5, so Black contests the centre with a pawn that is always protected. ' +
    'Black gets a rock-solid structure and, unlike the French, can develop the light-squared bishop before …e6.',
  mainLineName: 'Advance: 3.e5 Bf5',
  root: [
    m('e4', 'good', 'White grabs the centre and opens lines for the queen and the f1-bishop.', [
      m('c6', 'good', 'Black prepares …d5. The c6-pawn will support d5, so White cannot simply win it with exd5.', [
        m('d4', 'good', 'White builds the classical two-pawn centre.', [
          m(
            'd5',
            'good',
            'Strike at e4 at once. White must decide: push past (3.e5), defend (3.Nc3) or exchange (3.exd5).',
            [
              // ── Advance (main line) ───────────────────────────────────
              m('e5', 'good', 'The Advance Variation: White gains space and takes the f6-square from Black’s g8-knight.', [
                m(
                  'Bf5',
                  'good',
                  'Develop the “problem” bishop outside the pawn chain before …e6 locks it in. This is the whole point of the Caro-Kann.',
                  [
                    m('Nf3', 'good', 'The Short system: quiet development, castling next.', [
                      m(
                        'e6',
                        'good',
                        'Complete the chain and open the f8-bishop. Note the d8–h4 diagonal is now open for the queen.',
                        [
                          m('Be2', 'good', 'White develops and prepares to castle.', [
                            m(
                              'c5',
                              'good',
                              'The key freeing break: hit d4, the base of White’s chain, as in the French.',
                              [
                                m('O-O', 'good', 'White castles and lets Black decide what to do with the c5-pawn.', [
                                  m('Nc6', 'good', 'Add a second attacker on d4. White must keep the centre supported.', [
                                    m('c3', 'good', 'White props up d4 with a pawn.', [
                                      m(
                                        'cxd4',
                                        'good',
                                        'Release the tension on Black’s terms. After cxd4 the g8-knight goes …Nge7–f5 to pile on d4, and the game is level.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'good-position',
                                            summary: 'Solid equality: d4 is under fire and every Black piece has a good square.',
                                          },
                                          annotation: {
                                            arrows: [
                                              { from: 'g8', to: 'e7', color: 'blue' },
                                              { from: 'e7', to: 'f5', color: 'blue' },
                                            ],
                                            highlights: [{ square: 'd4', color: 'red' }],
                                          },
                                        },
                                      ),
                                    ]),
                                  ], { annotation: { arrows: [{ from: 'c6', to: 'd4', color: 'green' }] } }),
                                ]),
                              ],
                              { annotation: { arrows: [{ from: 'c5', to: 'd4', color: 'green' }] } },
                            ),
                          ]),
                          m(
                            'Nh4',
                            'mistake',
                            'A natural-looking hit on the f5-bishop, but after …e6 the d8–h4 diagonal is open and the knight is undefended.',
                            [
                              m('Qxh4', 'punish', 'The queen simply takes the loose knight on h4 — Black is a piece up.', [], {
                                goal: { kind: 'win-material', summary: 'A clean extra knight.' },
                                annotation: { highlights: [{ square: 'h4', color: 'green' }] },
                              }),
                            ],
                            {
                              lineName: 'Trap: 5.Nh4?? Qxh4',
                              annotation: { arrows: [{ from: 'd8', to: 'h4', color: 'red' }] },
                            },
                          ),
                        ],
                      ),
                    ]),
                  ],
                  { annotation: { arrows: [{ from: 'c8', to: 'f5', color: 'green' }] } },
                ),
              ]),
              // ── Classical ─────────────────────────────────────────────
              m(
                'Nc3',
                'good',
                'White defends e4 with the knight and keeps all options open.',
                [
                  m('dxe4', 'good', 'Take on e4: Black gives up the centre pawn but gains time against the c3-knight.', [
                    m('Nxe4', 'good', 'White recaptures with a well-placed knight.', [
                      m(
                        'Bf5',
                        'good',
                        'The Classical: develop the bishop with tempo, hitting the e4-knight.',
                        [
                          m('Ng3', 'good', 'The knight retreats and attacks the bishop.', [
                            m('Bg6', 'good', 'Keep the bishop on the active h7–b1 diagonal.', [
                              m('h4', 'good', 'White threatens h5, trapping the g6-bishop.', [
                                m('h6', 'good', 'Give the g6-bishop a retreat on h7 so h5 does not trap it.', [
                                  m('h5', 'good', 'White gains space; the bishop has to step back.', [
                                    m(
                                      'Bh7',
                                      'good',
                                      'The bishop stays on its h7–b1 diagonal. Black follows with …Nd7, …e6, …Ngf6 and has no weaknesses.',
                                      [],
                                      {
                                        goal: {
                                          kind: 'good-position',
                                          summary: 'Rock-solid and equal: the bishop is active and Black has no weaknesses.',
                                        },
                                        annotation: { arrows: [{ from: 'h7', to: 'b1', color: 'green' }] },
                                      },
                                    ),
                                  ]),
                                ], { annotation: { arrows: [{ from: 'g6', to: 'h7', color: 'blue' }] } }),
                              ], { annotation: { arrows: [{ from: 'h4', to: 'h5', color: 'red' }] } }),
                            ]),
                          ]),
                        ],
                        { annotation: { arrows: [{ from: 'f5', to: 'e4', color: 'green' }] } },
                      ),
                      m(
                        'Nd7',
                        'alternative',
                        'The Karpov system: prepare …Ngf6 so that after Nxf6+ Black can recapture with a knight.',
                        [
                          m(
                            'Qe2',
                            'good',
                            'A sneaky trap: the queen pins the e7-pawn. If 5…Ngf6?? then 6.Nd6# is smothered mate.',
                            [
                              m(
                                'Ndf6',
                                'good',
                                'The safe way: challenge the knight with the d7-knight, leaving g8 free. Never 5…Ngf6?? 6.Nd6#.',
                                [
                                  m('Nxf6+', 'good', 'White trades knights.', [
                                    m('Nxf6', 'good', 'Recapture, develop and get ready for …Bg4 or …Bf5 with easy equality.', [], {
                                      goal: {
                                        kind: 'good-position',
                                        summary: 'Trap avoided: free development and a level game.',
                                      },
                                    }),
                                  ]),
                                ],
                                { annotation: { arrows: [{ from: 'd7', to: 'f6', color: 'green' }] } },
                              ),
                            ],
                            {
                              annotation: {
                                arrows: [
                                  { from: 'e2', to: 'e7', color: 'red' },
                                  { from: 'e4', to: 'd6', color: 'red' },
                                ],
                                highlights: [{ square: 'd6', color: 'red' }],
                              },
                            },
                          ),
                        ],
                        { lineName: 'Karpov: 4…Nd7 (dodging Nd6#)' },
                      ),
                    ]),
                  ]),
                ],
                { lineName: 'Classical: 4…Bf5' },
              ),
              // ── Exchange ──────────────────────────────────────────────
              m(
                'exd5',
                'good',
                'The Exchange Variation: White releases the tension and gets a slightly freer game.',
                [
                  m('cxd5', 'good', 'Recapture with the c-pawn, keeping a pawn on d5 in the centre.', [
                    m('Bd3', 'good', 'The bishop aims at h7 and stops …Bf5.', [
                      m('Nc6', 'good', 'Develop and put pressure on d4.', [
                        m('c3', 'good', 'Support d4 with a pawn (the Carlsbad structure in reverse).', [
                          m('Nf6', 'good', 'Develop the kingside knight; it guards h7 and eyes e4.', [
                            m('Bf4', 'good', 'White develops the bishop outside the chain.', [
                              m(
                                'Bg4',
                                'good',
                                'Develop the last minor piece with tempo on White’s queen. If Qb3, …Qd7 or …Na5 covers b7.',
                                [],
                                {
                                  goal: {
                                    kind: 'good-position',
                                    summary: 'All minor pieces out and a level, symmetrical game.',
                                  },
                                  annotation: { arrows: [{ from: 'g4', to: 'd1', color: 'green' }] },
                                },
                              ),
                            ]),
                          ]),
                        ]),
                      ]),
                    ], { annotation: { arrows: [{ from: 'd3', to: 'f5', color: 'blue' }] } }),
                  ]),
                ],
                { lineName: 'Exchange: 3.exd5' },
              ),
            ],
            { annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'green' }] } },
          ),
        ]),
        // ── Two Knights ─────────────────────────────────────────────
        m(
          'Nc3',
          'good',
          'The Two Knights set-up: White delays d4 and develops first.',
          [
            m('d5', 'good', 'Still challenge e4 — the c6-pawn supports this pawn.', [
              m('Nf3', 'good', 'The second knight comes out and guards e5.', [
                m(
                  'Bg4',
                  'good',
                  'Pin the f3-knight to White’s queen. After 4.h3 Black happily trades …Bxf3 and plays …e6 with a solid game.',
                  [
                    m(
                      'Ne5',
                      'mistake',
                      'White hopes for a Légal-style trick, but there is no bishop on c4 — moving the pinned knight just hangs the queen.',
                      [
                        m('Bxd1', 'punish', 'Take the queen! White has no mating follow-up.', [], {
                          goal: { kind: 'win-queen', summary: 'Queen for a bishop.' },
                          annotation: { highlights: [{ square: 'd1', color: 'green' }] },
                        }),
                      ],
                      { annotation: { arrows: [{ from: 'g4', to: 'd1', color: 'red' }] } },
                    ),
                  ],
                  { annotation: { arrows: [{ from: 'g4', to: 'd1', color: 'blue' }] } },
                ),
              ]),
            ]),
          ],
          { lineName: 'Two Knights: 4.Ne5?? Bxd1' },
        ),
      ]),
    ]),
  ],
};
