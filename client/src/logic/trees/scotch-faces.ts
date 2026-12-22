// Scotch Game as Black (facing it) — curated content (ticket 019). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const scotchFaces: RepertoireTree = {
  opening: 'scotch',
  role: 'faces',
  intro:
    'Facing the Scotch Game as Black: after 3.d4 take with 3…exd4, then hit back at White’s centre with your pieces. ' +
    'Against 4.Nxd4 you play …Nf6. In the Mieses you get doubled c-pawns but quick play against White’s e5-pawn and c4-pawn; against Nc3 you pin with …Bb4 and free your game with …d5. ' +
    'You also learn the Scotch Gambit (4.Bc4) and the Göring Gambit (4.c3), and two traps that punish natural-looking White moves.',
  mainLineName: 'Mieses Variation',
  root: [
    m('e4', 'good', 'White takes the centre and opens lines for the f1-bishop and the queen.', [
      m('e5', 'good', 'Meet it head-on: your e5-pawn claims an equal share of the centre.', [
        m('Nf3', 'good', 'White develops with tempo: the knight attacks your e5-pawn.', [
          m('Nc6', 'good', 'Defend e5 by developing the b8-knight.', [
            m(
              'd4',
              'good',
              'The Scotch: White strikes at the e5-pawn with a second pawn right away and opens the centre.',
              [
                m(
                  'exd4',
                  'good',
                  'Take: holding e5 with …d6 would leave you cramped. Now White has to spend a move winning the d4-pawn back.',
                  [
                    m('Nxd4', 'good', 'The main move: White recaptures with the knight, which lands in the centre.', [
                      m(
                        'Nf6',
                        'good',
                        'Develop with a threat: the f6-knight attacks White’s e4-pawn.',
                        [
                          // ── Main line: Mieses Variation ───────────────
                          m('Nxc6', 'good', 'The Mieses: White trades knights before pushing the e-pawn.', [
                            m(
                              'bxc6',
                              'good',
                              'Recapture toward the centre. Your c6-pawn controls d5 and b5, and the b-file opens for your a8-rook.',
                              [
                                m('e5', 'good', 'White grabs space and attacks the f6-knight.', [
                                  m(
                                    'Qe7',
                                    'good',
                                    'Pin the e5-pawn to White’s king: it cannot take on f6 for now, and …Qxe5+ is threatened.',
                                    [
                                      m('Qe2', 'good', 'White blocks the e-file with the queen and defends the e5-pawn.', [
                                        m(
                                          'Nd5',
                                          'good',
                                          'The pin is gone, so the f6-knight is attacked again. Jump to d5, the best square in the centre.',
                                          [
                                            m('c4', 'good', 'White chases the d5-knight and takes more space.', [
                                              m(
                                                'Ba6',
                                                'good',
                                                'Leave the knight on d5 and pin the c4-pawn to White’s queen along the a6–e2 diagonal. If cxd5 now, …Bxe2 wins the queen.',
                                                [
                                                  m('b3', 'good', 'White defends the c4-pawn a second time with a pawn.', [
                                                    m(
                                                      'g6',
                                                      'good',
                                                      'Prepare …Bg7 to hit the e5-pawn from the side. Next: …Bg7, castle, then …d6, …f6 or a push of the a-pawn to break up White’s pawns.',
                                                      [],
                                                      {
                                                        goal: {
                                                          kind: 'good-position',
                                                          summary: 'Active pieces and a clear target in White’s e5-pawn: a fully playable, balanced game.',
                                                        },
                                                        annotation: { arrows: [{ from: 'f8', to: 'g7', color: 'blue' }] },
                                                      },
                                                    ),
                                                  ]),

                                                  // Trap: the c4-pawn is pinned to the queen
                                                  m(
                                                    'cxd5',
                                                    'mistake',
                                                    'White grabs the d5-knight, forgetting that the c4-pawn was pinned to the queen.',
                                                    [
                                                      m(
                                                        'Bxe2',
                                                        'punish',
                                                        'Take the queen. White can only get a bishop and a knight for it: you come out a lot of material ahead.',
                                                        [],
                                                        {
                                                          goal: { kind: 'win-material', summary: 'Queen for two minor pieces: a winning material lead.' },
                                                          annotation: { arrows: [{ from: 'a6', to: 'e2', color: 'green' }] },
                                                        },
                                                      ),
                                                    ],
                                                    { lineName: 'Mieses: 9.cxd5??', annotation: { highlights: [{ square: 'e2', color: 'red' }] } },
                                                  ),
                                                ],
                                                { annotation: { arrows: [{ from: 'a6', to: 'e2', color: 'green' }] } },
                                              ),
                                            ]),
                                          ],
                                        ),
                                      ]),
                                    ],
                                    { annotation: { arrows: [{ from: 'e7', to: 'e1', color: 'green' }] } },
                                  ),
                                ]),
                              ],
                            ),
                          ]),

                          // ── Scotch Four Knights ───────────────────────
                          m('Nc3', 'good', 'The Scotch Four Knights: White defends the e4-pawn by developing.', [
                            m(
                              'Bb4',
                              'good',
                              'Pin the c3-knight to White’s king, so it no longer guards the e4-pawn. Now …Nxe4 is a threat.',
                              [
                                m('Nxc6', 'good', 'White trades knights first.', [
                                  m('bxc6', 'good', 'Recapture toward the centre; your c6-pawn will support …d5.', [
                                    m('Bd3', 'good', 'White guards the e4-pawn with the bishop.', [
                                      m(
                                        'd5',
                                        'good',
                                        'Strike at the centre: your pieces are free, and …dxe4 is threatened. Next: castle and bring the f8-rook to e8.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'good-position',
                                            summary: 'Free development and a strong d5-pawn: a comfortable, equal game.',
                                          },
                                          annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'green' }] },
                                        },
                                      ),
                                    ]),
                                  ]),
                                ]),
                              ],
                              { annotation: { arrows: [{ from: 'b4', to: 'c3', color: 'green' }] } },
                            ),
                          ], { lineName: 'Scotch Four Knights' }),
                        ],
                        { annotation: { arrows: [{ from: 'f6', to: 'e4', color: 'green' }] } },
                      ),
                    ]),

                    // ── Scotch Gambit: 4.Bc4 ──────────────────────────────
                    m(
                      'Bc4',
                      'good',
                      'The Scotch Gambit: White leaves the d4-pawn alone for now and develops the bishop toward f7.',
                      [
                        m('Bc5', 'good', 'Develop and guard your d4-pawn with the bishop.', [
                          m('c3', 'good', 'White offers a second pawn to build a centre.', [
                            m('Nf6', 'good', 'Develop and attack the e4-pawn. Don’t take on c3: White would get a huge lead in development.', [
                              m('cxd4', 'good', 'White takes back the pawn and builds a centre with the d4-pawn and the e4-pawn.', [
                                m(
                                  'Bb4+',
                                  'good',
                                  'Check, stepping out of the way of the d4-pawn. This is the Italian Giuoco Piano by another move order. Next, your f6-knight can take the e4-pawn, or your d-pawn goes to d5 to hit the centre.',
                                  [],
                                  {
                                    goal: { kind: 'good-position', summary: 'White’s centre is under fire and you develop easily: equal.' },
                                    annotation: { arrows: [{ from: 'b4', to: 'e1', color: 'green' }] },
                                  },
                                ),
                              ]),
                            ]),
                          ]),
                        ]),
                      ],
                      { lineName: 'Scotch Gambit: 4.Bc4' },
                    ),

                    // ── Göring Gambit: 4.c3 ───────────────────────────────
                    m(
                      'c3',
                      'good',
                      'The Göring Gambit: White offers the c3-pawn for quick development.',
                      [
                        m(
                          'd5',
                          'good',
                          'Decline the gambit with a counter-strike in the centre. Your d5-pawn hits White’s e4-pawn, and your pieces come out fast.',
                          [
                            m('exd5', 'good', 'White takes the d5-pawn.', [
                              m('Qxd5', 'good', 'Recapture with the queen: it guards your d4-pawn and controls the centre.', [
                                m('cxd4', 'good', 'White wins back the d4-pawn. Material is level.', [
                                  m(
                                    'Bg4',
                                    'good',
                                    'Pin the f3-knight to White’s queen. The f3-knight guards the d4-pawn, so the pin puts pressure on it.',
                                    [
                                      m('Be2', 'good', 'White breaks the pin.', [
                                        m(
                                          'Bb4+',
                                          'good',
                                          'Check, and develop with tempo. Next, the g4-bishop takes on f3, and your queen goes to c4 or you castle long, with pressure on the d4-pawn.',
                                          [],
                                          {
                                            goal: { kind: 'good-position', summary: 'Easy development and a weak d4-pawn to aim at: equal or better.' },
                                            annotation: { arrows: [{ from: 'b4', to: 'e1', color: 'green' }] },
                                          },
                                        ),
                                      ]),

                                      // Trap: Bd3 cuts the queen off from d4
                                      m(
                                        'Bd3',
                                        'mistake',
                                        'A natural developing move, but the bishop blocks the d1-queen from the d4-pawn. Now only the f3-knight guards it.',
                                        [
                                          m(
                                            'Bxf3',
                                            'punish',
                                            'Remove the defender of the d4-pawn. After 8.Qxf3 Qxf3 9.gxf3 Nxd4 you are a pawn up, and White’s kingside pawns are broken.',
                                            [],
                                            {
                                              goal: {
                                                kind: 'better-position',
                                                summary: 'You win the d4-pawn and wreck White’s kingside pawns.',
                                              },
                                              annotation: {
                                                arrows: [{ from: 'd5', to: 'd4', color: 'green' }],
                                                highlights: [{ square: 'd4', color: 'red' }],
                                              },
                                            },
                                          ),
                                        ],
                                        { lineName: 'Göring: 7.Bd3?', annotation: { arrows: [{ from: 'd1', to: 'd4', color: 'red' }] } },
                                      ),
                                    ],
                                    { annotation: { arrows: [{ from: 'g4', to: 'd1', color: 'green' }] } },
                                  ),
                                ]),
                              ]),
                            ]),
                          ],
                          { annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'green' }] } },
                        ),
                      ],
                      { lineName: 'Göring Gambit: 4.c3' },
                    ),
                  ],
                ),
              ],
            ),
          ]),
        ]),
      ]),
    ]),
  ],
};
