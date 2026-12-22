// Sicilian Defense as Black (Najdorf) — curated content (ticket 020). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const sicilianPlays: RepertoireTree = {
  opening: 'sicilian',
  role: 'plays',
  intro:
    'The Sicilian Defense: answer 1.e4 with 1…c5. You fight for d4 with a side pawn instead of copying White, so the game is unbalanced from move one. ' +
    'Against the Open Sicilian (2.Nf3 and 3.d4) you play the Najdorf, with …d6, …Nf6 and …a6. ' +
    'You also learn answers to the Alapin (2.c3) and the Closed Sicilian (2.Nc3), and two traps: one against an early e5 push, one against the Smith-Morra Gambit.',
  mainLineName: 'Najdorf: English Attack',
  root: [
    m('e4', 'good', 'White takes the centre and opens lines for the f1-bishop and the queen.', [
      m(
        'c5',
        'good',
        'The Sicilian: your c5-pawn controls d4. If White plays d4 anyway, you swap a side pawn for a centre pawn.',
        [
          m('Nf3', 'good', 'White develops and prepares d4, the Open Sicilian.', [
            m('d6', 'good', 'Take control of e5 and open the c8-bishop. Now …Nf6 can come without White gaining time by pushing the e4-pawn.', [
              m('d4', 'good', 'White opens the centre to get lines for quick development.', [
                m(
                  'cxd4',
                  'good',
                  'Take: you give your c-pawn for White’s d-pawn. You keep two centre pawns against one, and the half-open c-file is yours for a rook.',
                  [
                    m('Nxd4', 'good', 'White recaptures, and the knight stands well in the centre.', [
                      m(
                        'Nf6',
                        'good',
                        'Develop with a threat: the f6-knight attacks the e4-pawn. White usually defends with Nc3, which blocks the c2-pawn.',
                        [
                          // ── Main line: Najdorf, English Attack ────────
                          m('Nc3', 'good', 'White defends the e4-pawn by developing.', [
                            m(
                              'a6',
                              'good',
                              'The Najdorf move. Your a6-pawn keeps White’s pieces off b5, so you can play …e5 next. If you play 5…e5 at once, 6.Bb5+ is annoying.',
                              [
                                m('Be3', 'good', 'The English Attack: White plans f3, Qd2 and long castling, then a pawn storm on the kingside.', [
                                  m(
                                    'e5',
                                    'good',
                                    'Grab space and chase the d4-knight. The price is the d5-square: no pawn of yours can guard it any more, so your pieces must.',
                                    [
                                      m('Nb3', 'good', 'The knight steps back and stays out of the way of the other pieces.', [
                                        m(
                                          'Be6',
                                          'good',
                                          'Develop and guard the weak d5-square. The e6-bishop also looks at the b3-knight.',
                                          [
                                            m('f3', 'good', 'White supports the e4-pawn, stops …Ng4 and prepares to push the g-pawn.', [
                                              m(
                                                'Be7',
                                                'good',
                                                'Finish kingside development and get ready to castle. Next: …O-O, …Nbd7 and …b5 for play on the queenside. A well-timed …d5 would free your whole game.',
                                                [],
                                                {
                                                  goal: {
                                                    kind: 'good-position',
                                                    summary: 'A sound Najdorf: space in the centre, d5 under control and queenside play to come.',
                                                  },
                                                  annotation: {
                                                    arrows: [
                                                      { from: 'b8', to: 'd7', color: 'blue' },
                                                      { from: 'b7', to: 'b5', color: 'blue' },
                                                    ],
                                                    highlights: [{ square: 'd5', color: 'red' }],
                                                  },
                                                },
                                              ),
                                            ]),
                                          ],
                                          { annotation: { arrows: [{ from: 'e6', to: 'd5', color: 'green' }] } },
                                        ),
                                      ]),
                                    ],
                                    {
                                      annotation: {
                                        arrows: [{ from: 'e5', to: 'd4', color: 'green' }],
                                        highlights: [{ square: 'd5', color: 'red' }],
                                      },
                                    },
                                  ),
                                ]),
                              ],
                              { annotation: { highlights: [{ square: 'b5', color: 'green' }] } },
                            ),
                          ]),

                          // ── Trap: the early e5 push ───────────────────
                          m(
                            'e5',
                            'mistake',
                            'White pushes the attacked pawn and hits your f6-knight. But nothing defends the e5-pawn, and your d6-pawn can take it.',
                            [
                              m(
                                'dxe5',
                                'punish',
                                'Take the pawn. Your e5-pawn now attacks the d4-knight, and the open d-file lets you trade queens. If 6.Nf3, then 6…Qxd1+ 7.Kxd1 Nc6 and White has lost a pawn and the right to castle.',
                                [],
                                {
                                  goal: { kind: 'better-position', summary: 'A clean extra pawn, and a queen trade that costs White the right to castle.' },
                                  annotation: {
                                    arrows: [
                                      { from: 'e5', to: 'd4', color: 'green' },
                                      { from: 'd8', to: 'd4', color: 'green' },
                                    ],
                                  },
                                },
                              ),
                            ],
                            { lineName: 'Trap: 5.e5?', annotation: { arrows: [{ from: 'd6', to: 'e5', color: 'red' }] } },
                          ),
                        ],
                        { annotation: { arrows: [{ from: 'f6', to: 'e4', color: 'green' }] } },
                      ),
                    ]),
                  ],
                ),
              ]),
            ]),
          ]),

          // ── Alapin: 2.c3 ──────────────────────────────────────────────
          m(
            'c3',
            'good',
            'The Alapin: White prepares d4, to recapture with a pawn and keep a big centre.',
            [
              m(
                'Nf6',
                'good',
                'Attack the e4-pawn at once. White’s own c3-pawn stands on the best square for the b1-knight, so the knight cannot defend from there.',
                [
                  m('e5', 'good', 'White pushes past and attacks the f6-knight.', [
                    m('Nd5', 'good', 'Jump to d5. If White chases the knight by pushing the c3-pawn to c4, that pawn no longer supports d4.', [
                      m('d4', 'good', 'White builds the centre.', [
                        m('cxd4', 'good', 'Take now, so White must spend a move winning the pawn back. White will recapture with the c3-pawn and keep a big centre, which you then attack.', [
                          m('Nf3', 'good', 'White develops first and will take back on d4 next.', [
                            m('Nc6', 'good', 'Develop and add an attacker to d4 and e5.', [
                              m('cxd4', 'good', 'White recaptures and has pawns on d4 and e5.', [
                                m(
                                  'd6',
                                  'good',
                                  'Hit the e5-pawn, the front of White’s centre. If 7.Bc4, then 7…Nb6 hits back at c4, and …dxe5 comes next.',
                                  [],
                                  {
                                    goal: {
                                      kind: 'good-position',
                                      summary: 'White’s centre is under fire and your knights are active: a level game.',
                                    },
                                    annotation: {
                                      arrows: [
                                        { from: 'd6', to: 'e5', color: 'green' },
                                        { from: 'c6', to: 'e5', color: 'green' },
                                      ],
                                    },
                                  },
                                ),
                              ]),
                            ]),
                          ]),
                        ]),
                      ]),
                    ]),
                  ]),
                ],
                {
                  annotation: {
                    arrows: [{ from: 'f6', to: 'e4', color: 'green' }],
                    highlights: [{ square: 'c3', color: 'red' }],
                  },
                },
              ),
            ],
            { lineName: 'Alapin: 2.c3' },
          ),

          // ── Closed Sicilian / Grand Prix: 2.Nc3 ───────────────────────
          m(
            'Nc3',
            'good',
            'The Closed Sicilian: White keeps the centre closed and plans an attack on the kingside.',
            [
              m('Nc6', 'good', 'Develop and tighten your grip on d4, which White can no longer support with a pawn on c3.', [
                m('f4', 'good', 'The Grand Prix Attack: White grabs kingside space and wants to attack your king.', [
                  m('g6', 'good', 'Prepare …Bg7. From g7 the f8-bishop will control d4 and e5.', [
                    m('Nf3', 'good', 'White develops and looks at d4 and e5.', [
                      m(
                        'Bg7',
                        'good',
                        'The g7-bishop looks down the long diagonal and joins your c5-pawn and c6-knight in the fight for d4.',
                        [
                          m('Bb5', 'good', 'White wants to take on c6 and double your pawns.', [
                            m(
                              'Nd4',
                              'good',
                              'Dodge the trade and land on d4 with a hit on the b5-bishop. If White trades with 6.Nxd4, then 6…cxd4 gains more time on the c3-knight.',
                              [],
                              {
                                goal: {
                                  kind: 'good-position',
                                  summary: 'You own d4 and the long diagonal: a comfortable, equal game.',
                                },
                                annotation: {
                                  arrows: [{ from: 'd4', to: 'b5', color: 'green' }],
                                  highlights: [{ square: 'd4', color: 'green' }],
                                },
                              },
                            ),
                          ]),
                        ],
                        { annotation: { arrows: [{ from: 'g7', to: 'd4', color: 'green' }] } },
                      ),
                    ]),
                  ]),
                ]),
              ]),
            ],
            { lineName: 'Closed Sicilian: Grand Prix' },
          ),

          // ── Smith-Morra Gambit: Siberian Trap ─────────────────────────
          m(
            'd4',
            'good',
            'White opens the centre at once, heading for the Smith-Morra Gambit.',
            [
              m('cxd4', 'good', 'Take. If 3.Qxd4, then 3…Nc6 develops with tempo on the queen.', [
                m('c3', 'good', 'The Smith-Morra: White offers a pawn for open lines and quick development.', [
                  m('dxc3', 'good', 'Accept the pawn. White gets play for it, but you have no weaknesses.', [
                    m('Nxc3', 'good', 'White recaptures and has a lead in development.', [
                      m('Nc6', 'good', 'Develop and control d4 and e5.', [
                        m('Nf3', 'good', 'White develops and gets ready to castle.', [
                          m('e6', 'good', 'Blunt the c4–f7 diagonal before the f1-bishop gets there, and open the f8-bishop.', [
                            m('Bc4', 'good', 'The usual Morra square, although your e6-pawn now blocks the bishop.', [
                              m('Nf6', 'good', 'Develop and attack the e4-pawn.', [
                                m('O-O', 'good', 'White castles. The c3-knight guards the e4-pawn.', [
                                  m(
                                    'Qc7',
                                    'neutral',
                                    'The Siberian set-up: the queen looks down the c7–h2 diagonal at White’s king. It is a little risky: after the precise 8.Re1 White has good play. But the natural 8.Qe2 allows a deep trap.',
                                    [
                                      m('Qe2', 'good', 'White backs up the e4-pawn and clears d1 for a rook. It is the most natural move here.', [
                                        m(
                                          'Ng4',
                                          'good',
                                          'The point: the g4-knight and the queen both aim at h2. The threat is …Nd4, which hits the e2-queen and removes the f3-knight, the only piece that helps the king guard h2.',
                                          [
                                            m(
                                              'h3',
                                              'mistake',
                                              'White chases the g4-knight, the most natural reaction. But it does not stop your main threat.',
                                              [
                                                m(
                                                  'Nd4',
                                                  'punish',
                                                  'The Siberian Trap. The d4-knight attacks the e2-queen and the f3-knight, and if 10.Nxd4, then 10…Qh2# is mate. White’s best is 10.hxg4 Nxe2+ 11.Bxe2, and you have a queen for two knights.',
                                                  [],
                                                  {
                                                    goal: { kind: 'win-material', summary: 'You win the queen for two knights: a winning material lead.' },
                                                    annotation: {
                                                      arrows: [
                                                        { from: 'd4', to: 'e2', color: 'green' },
                                                        { from: 'd4', to: 'f3', color: 'green' },
                                                        { from: 'c7', to: 'h2', color: 'red' },
                                                      ],
                                                    },
                                                  },
                                                ),
                                              ],
                                              { annotation: { arrows: [{ from: 'c6', to: 'd4', color: 'red' }] } },
                                            ),
                                          ],
                                          {
                                            annotation: {
                                              arrows: [
                                                { from: 'c7', to: 'h2', color: 'green' },
                                                { from: 'g4', to: 'h2', color: 'green' },
                                                { from: 'c6', to: 'd4', color: 'blue' },
                                              ],
                                            },
                                          },
                                        ),
                                      ]),
                                    ],
                                    { annotation: { arrows: [{ from: 'c7', to: 'h2', color: 'green' }] } },
                                  ),
                                ]),
                              ]),
                            ]),
                          ]),
                        ]),
                      ]),
                    ]),
                  ]),
                ]),
              ]),
            ],
            { lineName: 'Smith-Morra: Siberian Trap' },
          ),
        ],
        { annotation: { arrows: [{ from: 'c5', to: 'd4', color: 'green' }] } },
      ),
    ]),
  ],
};
