// Sicilian Defense as White (Open Sicilian) — curated content (ticket 020). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const sicilianFaces: RepertoireTree = {
  opening: 'sicilian',
  role: 'faces',
  intro:
    'Facing the Sicilian as White: play the Open Sicilian, 2.Nf3 and 3.d4. You give up a centre pawn for a side pawn, and in return you get open lines and faster development. ' +
    'You learn one plan against each main set-up: 6.Bg5 against the Najdorf, the Yugoslav Attack against the Dragon, and play for d5 against the Sveshnikov. ' +
    'Two traps show how fast Black can lose after one careless move.',
  mainLineName: 'Najdorf: 6.Bg5',
  root: [
    m('e4', 'good', 'Take the centre and open lines for your queen and f1-bishop.', [
      m('c5', 'good', 'The Sicilian: Black controls d4 with a side pawn and avoids a symmetrical game.', [
        m('Nf3', 'good', 'Develop and prepare d4, which opens the game while you are ahead in development.', [
          m('d6', 'good', 'Black guards e5 and prepares …Nf6. The Najdorf and the Dragon both start this way.', [
            m(
              'd4',
              'good',
              'Open the centre. You trade your d-pawn for Black’s c-pawn, but your pieces get open lines.',
              [
                m('cxd4', 'good', 'Black takes, swapping a side pawn for a centre pawn.', [
                  m('Nxd4', 'good', 'Recapture with the knight, which now stands strongly in the centre.', [
                    m('Nf6', 'good', 'Black develops and attacks the e4-pawn.', [
                      m(
                        'Nc3',
                        'good',
                        'Defend the e4-pawn and develop. Now Black shows which Sicilian it is: …a6, …g6 or …Nc6.',
                        [
                          // ── Main line: Najdorf 6.Bg5 ──────────────────
                          m('a6', 'good', 'The Najdorf: Black keeps your pieces off b5 and prepares …e5.', [
                            m(
                              'Bg5',
                              'good',
                              'The sharpest answer: develop and press on the f6-knight. If it is ever traded off, Black loses a guard of d5.',
                              [
                                m('e6', 'good', 'Black opens the f8-bishop. Now the f6-knight is pinned to the queen.', [
                                  m('f4', 'good', 'Take space and prepare the e5 push, which would hit the pinned f6-knight.', [
                                    m('Be7', 'good', 'Black breaks the pin and gets ready to castle.', [
                                      m('Qf3', 'good', 'Clear the back rank, so you can castle queenside and put a rook on d1. The queen also guards the e4-pawn and supports a pawn storm.', [
                                        m('Qc7', 'good', 'Black backs up the d6-pawn, which holds e5, and keeps the f1-bishop from settling on c4.', [
                                          m(
                                            'O-O-O',
                                            'good',
                                            'Castle queenside: the rook lands on the half-open d-file, right behind the d4-knight. Next, push the g-pawn to g4, trade your g5-bishop on f6, and then g5 hits the piece that recaptured.',
                                            [],
                                            {
                                              goal: {
                                                kind: 'good-position',
                                                summary: 'Your king is safe, your rook is on the d-file and a kingside pawn storm is coming: a rich, balanced fight.',
                                              },
                                              annotation: {
                                                arrows: [
                                                  { from: 'g2', to: 'g4', color: 'blue' },
                                                  { from: 'd1', to: 'd4', color: 'green' },
                                                ],
                                              },
                                            },
                                          ),
                                        ]),
                                      ], { annotation: { arrows: [{ from: 'e1', to: 'c1', color: 'blue' }] } }),
                                    ]),
                                  ], { annotation: { arrows: [{ from: 'e4', to: 'e5', color: 'blue' }] } }),
                                ]),
                              ],
                              { annotation: { arrows: [{ from: 'g5', to: 'f6', color: 'green' }] } },
                            ),
                          ]),

                          // ── Dragon: Yugoslav Attack ───────────────────
                          m(
                            'g6',
                            'good',
                            'The Dragon: the f8-bishop will go to g7 and rule the long diagonal.',
                            [
                              m('Be3', 'good', 'Support the d4-knight and prepare Qd2. If 6…Ng4, you have the strong 7.Bb5+.', [
                                m('Bg7', 'good', 'The Dragon bishop: it looks through the f6-knight at your d4-knight.', [
                                  m('f3', 'good', 'Take g4 away from the f6-knight, so your e3-bishop is safe, and make the e4-pawn rock-solid.', [
                                    m('O-O', 'good', 'Black castles. Now you know where to attack.', [
                                      m('Qd2', 'good', 'Line up the queen with the e3-bishop, so it can go to h6 and trade off the g7-bishop. The move also clears the way to castle queenside.', [
                                        m('Nc6', 'good', 'Black develops and puts pressure on the d4-knight.', [
                                          m(
                                            'O-O-O',
                                            'good',
                                            'Castle away from your own attack. The plan: your e3-bishop goes to h6 to trade off the g7-bishop, the best defender of Black’s king, and the h-pawn runs to h5 to open the h-file.',
                                            [],
                                            {
                                              goal: {
                                                kind: 'good-position',
                                                summary: 'The Yugoslav Attack is ready: your king is on the queenside and you attack on the kingside.',
                                              },
                                              annotation: {
                                                arrows: [
                                                  { from: 'e3', to: 'h6', color: 'green' },
                                                  { from: 'h2', to: 'h4', color: 'blue' },
                                                ],
                                                highlights: [{ square: 'g7', color: 'red' }],
                                              },
                                            },
                                          ),
                                        ]),
                                      ], { annotation: { arrows: [{ from: 'd2', to: 'h6', color: 'green' }] } }),
                                    ]),
                                  ], { annotation: { highlights: [{ square: 'g4', color: 'green' }] } }),
                                ]),

                                // Trap: 6…Ng4??
                                m(
                                  'Ng4',
                                  'mistake',
                                  'Black wants to trade the knight for your e3-bishop. But only the c8-bishop guards the g4-knight, and Black’s king is still in the centre.',
                                  [
                                    m(
                                      'Bb5+',
                                      'punish',
                                      'Check, and every answer loses material. If 7…Nd7, the c8–g4 diagonal is blocked; if 7…Bd7, that bishop is pinned to the king. Either way 8.Qxg4 wins a piece. If 7…Nc6, then 8.Nxc6 bxc6 9.Bxc6+ forks the king and the a8-rook.',
                                      [],
                                      {
                                        goal: { kind: 'win-material', summary: 'You win the g4-knight or the a8-rook, whichever way Black meets the check.' },
                                        annotation: {
                                          arrows: [
                                            { from: 'b5', to: 'e8', color: 'green' },
                                            { from: 'd1', to: 'g4', color: 'green' },
                                          ],
                                        },
                                      },
                                    ),
                                  ],
                                  {
                                    lineName: 'Dragon trap: 6…Ng4??',
                                    annotation: { arrows: [{ from: 'f1', to: 'b5', color: 'red' }] },
                                  },
                                ),
                              ]),
                            ],
                            { lineName: 'Dragon: Yugoslav Attack' },
                          ),

                          // ── Classical: Magnus Smith Trap ──────────────
                          m(
                            'Nc6',
                            'good',
                            'The Classical Sicilian: Black develops and attacks the d4-knight.',
                            [
                              m('Bc4', 'good', 'Aim at f7, the weakest square near Black’s king.', [
                                m('g6', 'neutral', 'Black plays the Dragon set-up, but here it is inaccurate: 6…e6 would block the c4-bishop first.', [
                                  m('Nxc6', 'good', 'Trade knights, so that the e5 push comes with more force.', [
                                    m('bxc6', 'good', 'Black recaptures toward the centre.', [
                                      m(
                                        'e5',
                                        'good',
                                        'Attack the f6-knight and the d6-pawn. If the d6-pawn takes, the d-file opens between the two queens.',
                                        [
                                          m(
                                            'dxe5',
                                            'mistake',
                                            'Black grabs a pawn and opens the d-file. Now only the king guards the d8-queen. With 8…Ng4 Black would stay in the game.',
                                            [
                                              m(
                                                'Bxf7+',
                                                'punish',
                                                'The Magnus Smith Trap: the king has to take on f7, and then nothing guards the d8-queen. After 9…Kxf7 10.Qxd8 you have won the queen for a bishop.',
                                                [],
                                                {
                                                  goal: { kind: 'win-queen', summary: 'You win the queen for a bishop.' },
                                                  annotation: {
                                                    arrows: [
                                                      { from: 'f7', to: 'e8', color: 'green' },
                                                      { from: 'd1', to: 'd8', color: 'green' },
                                                    ],
                                                  },
                                                },
                                              ),
                                            ],
                                            { annotation: { arrows: [{ from: 'd1', to: 'd8', color: 'red' }] } },
                                          ),
                                        ],
                                        {
                                          annotation: {
                                            arrows: [
                                              { from: 'e5', to: 'f6', color: 'green' },
                                              { from: 'e5', to: 'd6', color: 'green' },
                                            ],
                                          },
                                        },
                                      ),
                                    ]),
                                  ]),
                                ]),
                              ], { annotation: { arrows: [{ from: 'c4', to: 'f7', color: 'green' }] } }),
                            ],
                            { lineName: 'Classical: Magnus Smith Trap' },
                          ),
                        ],
                      ),
                    ]),
                  ]),
                ]),
              ],
            ),
          ]),

          // ── Sveshnikov ────────────────────────────────────────────────
          m(
            'Nc6',
            'good',
            'Black develops and guards d4 a second time.',
            [
              m('d4', 'good', 'Open the centre as before.', [
                m('cxd4', 'good', 'Black takes the d4-pawn.', [
                  m('Nxd4', 'good', 'Recapture with the knight.', [
                    m('Nf6', 'good', 'Black develops and attacks the e4-pawn.', [
                      m('Nc3', 'good', 'Defend the e4-pawn by developing.', [
                        m('e5', 'good', 'The Sveshnikov: Black gains time on the d4-knight, but gives up control of d5 for good.', [
                          m(
                            'Ndb5',
                            'good',
                            'Jump in: the b5-knight threatens Nd6+, which would force Black to give up the dark-squared bishop.',
                            [
                              m('d6', 'good', 'Black stops the check on d6. The d6-pawn is now stuck behind the e5-pawn.', [
                                m(
                                  'Bg5',
                                  'good',
                                  'Pin the f6-knight to the queen. It is the main guard of d5, the square you are fighting for.',
                                  [
                                    m('a6', 'good', 'Black chases the b5-knight.', [
                                      m('Na3', 'good', 'Step back. The knight looks poor on a3, but it will return through c2.', [
                                        m('b5', 'good', 'Black takes c4 from the a3-knight and threatens …b4, a fork of both your knights.', [
                                          m(
                                            'Nd5',
                                            'good',
                                            'Take the outpost: no black pawn can ever chase the d5-knight, and the …b4 fork is gone. Next, trade on f6, play c3 and bring the a3-knight back through c2.',
                                            [],
                                            {
                                              goal: {
                                                kind: 'good-position',
                                                summary: 'Your knight owns d5 and you have a clear plan: a small, lasting edge.',
                                              },
                                              annotation: {
                                                arrows: [
                                                  { from: 'c2', to: 'c3', color: 'blue' },
                                                  { from: 'a3', to: 'c2', color: 'blue' },
                                                ],
                                                highlights: [{ square: 'd5', color: 'green' }],
                                              },
                                            },
                                          ),
                                        ], { annotation: { arrows: [{ from: 'b5', to: 'b4', color: 'red' }] } }),
                                      ]),
                                    ]),
                                  ],
                                  {
                                    annotation: {
                                      arrows: [{ from: 'g5', to: 'd8', color: 'green' }],
                                      highlights: [{ square: 'd5', color: 'green' }],
                                    },
                                  },
                                ),
                              ]),
                            ],
                            { annotation: { arrows: [{ from: 'b5', to: 'd6', color: 'green' }] } },
                          ),
                        ]),
                      ]),
                    ]),
                  ]),
                ]),
              ]),
            ],
            { lineName: 'Sveshnikov: 9.Nd5' },
          ),
        ]),
      ]),
    ]),
  ],
};
