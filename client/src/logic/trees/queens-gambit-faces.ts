// Queen's Gambit as Black (facing it) — curated content (ticket 016). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const queensGambitFaces: RepertoireTree = {
  opening: 'queens-gambit',
  role: 'faces',
  intro:
    'Facing the Queen’s Gambit as Black: the safest answer is 2…e6, the Queen’s Gambit Declined, holding the d5-pawn with a pawn. ' +
    'You also learn the Accepted (take on c4, then hit back with …c5 instead of clinging to the pawn) and the sharp Albin Countergambit. ' +
    'Two famous traps reward White’s greed: the Elephant Trap and the Lasker Trap.',
  mainLineName: 'QGD: Tartakower set-up',
  root: [
    m('d4', 'good', 'White takes the centre with the queen’s pawn.', [
      m('d5', 'good', 'Meet it head-on: your d5-pawn stops e4 and claims an equal share of the centre.', [
        m(
          'c4',
          'good',
          'The Queen’s Gambit: White offers the c4-pawn to lure your d5-pawn away from the centre.',
          [
            // ── Main line: Queen's Gambit Declined ──────────────────────
            m(
              'e6',
              'good',
              'Decline: back up the d5-pawn with a pawn. Rock solid, and the f8-bishop can now develop. The price is a shut-in c8-bishop, which you free later.',
              [
                m('Nc3', 'good', 'White adds a second attacker on d5.', [
                  m('Nf6', 'good', 'Develop and defend d5 again with the knight.', [
                    m('Bg5', 'good', 'White pins your f6-knight to your queen, pressuring d5 indirectly.', [
                      m('Be7', 'good', 'Break the pin by putting the bishop between the knight on f6 and your queen.', [
                        m('e3', 'good', 'White opens the f1-bishop and locks in the d4-pawn.', [
                          m('O-O', 'good', 'Castle: your king is safe before anything opens up.', [
                            m('Nf3', 'good', 'White completes kingside development.', [
                              m('h6', 'good', 'Ask the g5-bishop: take on f6 and give you the bishop pair, or retreat.', [
                                m('Bh4', 'good', 'White keeps the pin.', [
                                  m(
                                    'b6',
                                    'good',
                                    'The Tartakower: …b6 and …Bb7 solve your one problem piece, the c8-bishop, by putting it on the long a8–h1 diagonal.',
                                    [],
                                    {
                                      goal: {
                                        kind: 'good-position',
                                        summary: 'Safe king, solid centre and a plan for every piece: a fully equal QGD.',
                                      },
                                      annotation: { arrows: [{ from: 'c8', to: 'b7', color: 'blue' }] },
                                    },
                                  ),
                                ]),
                              ], { annotation: { arrows: [{ from: 'h6', to: 'g5', color: 'green' }] } }),
                            ]),
                          ]),
                        ]),
                      ]),

                      // ── Elephant Trap ─────────────────────────────────
                      m(
                        'Nbd7',
                        'alternative',
                        'Block with the b8-knight instead. A sound move that also sets the Elephant Trap: the d5-pawn looks loose, but it is poisoned.',
                        [
                          m('e3', 'good', 'White ignores the bait and develops normally.', [
                            m('Be7', 'good', 'Unpin the knight on f6 and prepare to castle.', [
                              m('Nf3', 'good', 'White develops the g1-knight; the f1-bishop will follow.', [
                                m(
                                  'O-O',
                                  'good',
                                  'Castle. Next: …c6 and …dxc4 followed by …e5 or …c5 to free your game.',
                                  [],
                                  {
                                    goal: { kind: 'good-position', summary: 'A sound Queen’s Gambit Declined set-up with no weaknesses.' },
                                    annotation: { arrows: [{ from: 'c7', to: 'c5', color: 'blue' }] },
                                  },
                                ),
                              ]),
                            ]),
                          ]),
                          m('cxd5', 'good', 'The Exchange: White trades on d5.', [
                            m('exd5', 'good', 'Recapture with the pawn: it opens the c8–h3 diagonal for the c8-bishop.', [
                              m(
                                'Nxd5',
                                'mistake',
                                'Greedy! White grabs the d5-pawn, counting on the pin of your f6-knight. The pin is an illusion.',
                                [
                                  m(
                                    'Nxd5',
                                    'punish',
                                    'Take the knight and let White take your queen. White’s queen is about to be lost in return.',
                                    [
                                      m('Bxd8', 'neutral', 'White takes the queen.', [
                                        m(
                                          'Bb4+',
                                          'punish',
                                          'Check! White’s only legal reply is to block with the queen on the d2-square, where your bishop takes it.',
                                          [
                                            m('Qd2', 'neutral', 'Forced: the queen has to block the check.', [
                                              m('Bxd2+', 'punish', 'Take the queen with check.', [
                                                m('Kxd2', 'neutral', 'White recaptures.', [
                                                  m(
                                                    'Kxd8',
                                                    'punish',
                                                    'And take White’s d8-bishop. Queens are off and you have won a whole piece.',
                                                    [],
                                                    {
                                                      goal: { kind: 'win-material', summary: 'The Elephant Trap: you win a piece.' },
                                                      annotation: { highlights: [{ square: 'd8', color: 'green' }] },
                                                    },
                                                  ),
                                                ]),
                                              ]),
                                            ]),
                                          ],
                                          { annotation: { arrows: [{ from: 'b4', to: 'e1', color: 'green' }] } },
                                        ),
                                      ]),
                                    ],
                                    { annotation: { arrows: [{ from: 'f8', to: 'b4', color: 'green' }] } },
                                  ),
                                ],
                                { lineName: 'Elephant Trap', annotation: { highlights: [{ square: 'd5', color: 'red' }] } },
                              ),
                            ]),
                          ]),
                        ],
                        { lineName: 'Elephant set-up: 5.e3' },
                      ),
                    ]),

                    // ── Exchange Variation ──────────────────────────────
                    m('cxd5', 'good', 'The Exchange Variation: White releases the tension straight away.', [
                      m('exd5', 'good', 'Recapture with the pawn. Your c8-bishop is free at last.', [
                        m('Bg5', 'good', 'White pins the f6-knight.', [
                          m('c6', 'good', 'Support the d5-pawn and give your queen the d8–a5 diagonal.', [
                            m('Qc2', 'good', 'White stops …Bf5, which would trade off your problem bishop.', [
                              m('Be7', 'good', 'Unpin the knight on f6.', [
                                m('e3', 'good', 'White opens the f1-bishop.', [
                                  m(
                                    'Nbd7',
                                    'good',
                                    'Develop the b8-knight; next …O-O, …Re8 and …Nf8. Solid and comfortable.',
                                    [],
                                    {
                                      goal: { kind: 'good-position', summary: 'A sturdy Carlsbad structure: you are safe and close to equal.' },
                                      annotation: { highlights: [{ square: 'd5', color: 'green' }] },
                                    },
                                  ),
                                ]),
                              ]),
                            ]),
                          ]),
                        ]),
                      ]),
                    ], { lineName: 'Exchange Variation' }),
                  ]),
                ]),
              ],
            ),

            // ── Queen's Gambit Accepted ───────────────────────────────────
            m(
              'dxc4',
              'alternative',
              'Accept: take the pawn, but don’t try to keep it. Your plan is quick development and an early …c5.',
              [
                m('Nf3', 'good', 'White develops and stops …e5.', [
                  m('Nf6', 'good', 'Develop and keep an eye on e4.', [
                    m('e3', 'good', 'White prepares Bxc4 to win the c4-pawn back.', [
                      m('e6', 'good', 'Open the f8-bishop. Holding the c4-pawn with …b5 would only weaken your queenside.', [
                        m('Bxc4', 'good', 'White regains the pawn.', [
                          m('c5', 'good', 'Strike at the d4-pawn: the standard way to free your game in the QGA.', [
                            m('O-O', 'good', 'White castles.', [
                              m(
                                'a6',
                                'good',
                                'Prepare …b5 to gain time on the c4-bishop and develop your c8-bishop to b7.',
                                [],
                                {
                                  goal: { kind: 'good-position', summary: 'Active pieces and pressure on d4: a healthy, equal game.' },
                                  annotation: { arrows: [{ from: 'b7', to: 'b5', color: 'blue' }] },
                                },
                              ),
                            ]),
                          ], { annotation: { arrows: [{ from: 'c5', to: 'd4', color: 'green' }] } }),
                        ]),
                      ]),
                    ]),
                  ]),
                ]),
              ],
              { lineName: 'Queen’s Gambit Accepted' },
            ),

            // ── Albin Countergambit / Lasker Trap ─────────────────────────
            m(
              'e5',
              'alternative',
              'The Albin Countergambit: give a pawn back at once to gain space with …d4. Sharp, and full of traps for an unprepared White.',
              [
                m('dxe5', 'good', 'White takes the e5-pawn.', [
                  m('d4', 'good', 'Push past: the d4-pawn cramps White and stops Nc3.', [
                    m(
                      'e3',
                      'mistake',
                      'Natural, but wrong: White attacks the d4-pawn, but after …Bb4+ and …dxe3 the pawn on e3 becomes a lever against f2. 4.Nf3 is best.',
                      [
                        m('Bb4+', 'punish', 'Check, with the bishop. White must block.', [
                          m('Bd2', 'neutral', 'The natural block.', [
                            m(
                              'dxe3',
                              'punish',
                              'Ignore the bishop on d2: the pawn takes e3 and now threatens exf2+.',
                              [
                                m(
                                  'Bxb4',
                                  'mistake',
                                  'Greedy: White takes your bishop. Now the e3-pawn crashes through to f2.',
                                  [
                                    m('exf2+', 'punish', 'Check, and the pawn attacks the g1-knight.', [
                                      m('Ke2', 'neutral', 'The king has to step up.', [
                                        m(
                                          'fxg1=N+',
                                          'punish',
                                          'The Lasker Trap: promote to a KNIGHT, with check. A queen here would not give check. After Rxg1 you play …Bg4+ and win White’s queen.',
                                          [],
                                          {
                                            goal: {
                                              kind: 'win-material',
                                              summary: 'The Lasker Trap: a new knight with check, then …Bg4+ wins White’s queen.',
                                            },
                                            annotation: {
                                              highlights: [{ square: 'g1', color: 'green' }],
                                              arrows: [{ from: 'c8', to: 'g4', color: 'green' }],
                                            },
                                          },
                                        ),
                                      ]),
                                    ]),
                                  ],
                                  { annotation: { arrows: [{ from: 'e3', to: 'f2', color: 'green' }] } },
                                ),
                              ],
                            ),
                          ]),
                        ]),
                      ],
                      { annotation: { arrows: [{ from: 'f8', to: 'b4', color: 'green' }] } },
                    ),
                  ]),
                ]),
              ],
              { lineName: 'Albin: Lasker Trap' },
            ),
          ],
        ),
      ]),
    ]),
  ],
};
