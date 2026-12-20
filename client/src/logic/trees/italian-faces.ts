// Facing the Italian Game as Black — curated content (ticket 009). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const italianFaces: RepertoireTree = {
  opening: 'italian',
  role: 'faces',
  colour: 'black',
  intro:
    'Facing the Italian as Black: develop solidly with …Bc5 and …d6, meet 4.Ng5 against the Two Knights with 5…Na5!, ' +
    'and punish White when an early knight or bishop sortie goes too far.',
  mainLineName: 'Giuoco Pianissimo',
  root: [
    m('e4', 'good', 'White takes the centre.', [
      m('e5', 'good', 'Claim your share of the centre and free the f8-bishop.', [
        m('Nf3', 'good', 'White develops and attacks e5.', [
          m('Nc6', 'good', 'Defend e5 with a developing move.', [
            m(
              'Bc4',
              'good',
              'The Italian: White’s bishop aims at f7, the square only your king defends.',
              [
                // ── Main line: Giuoco Pianissimo ──────────────────────────
                m(
                  'Bc5',
                  'good',
                  'Mirror White: the c5-bishop eyes f2 and controls d4, making White’s d4 break harder.',
                  [
                    m('c3', 'good', 'White prepares d4.', [
                      m(
                        'Nf6',
                        'good',
                        'Develop and hit e4 — if White plays d4 now, the e4-pawn hangs.',
                        [
                          m('d3', 'good', 'The slow Pianissimo: White defends e4 and keeps d4 for later.', [
                            m(
                              'd6',
                              'good',
                              'Support e5 for good and open the c8-bishop. Now the c5-bishop has a solid base.',
                              [
                                m('O-O', 'good', 'White castles.', [
                                  m(
                                    'a6',
                                    'good',
                                    'Make luft for the bishop: after b4 it retreats to a7 instead of being chased to b6 and traded.',
                                    [
                                      m('a4', 'good', 'White grabs space on the queenside.', [
                                        m('O-O', 'good', 'Castle: your king is safe and the f8-rook joins the game.', [
                                          m('Re1', 'good', 'White supports a future d4.', [
                                            m(
                                              'Ba7',
                                              'good',
                                              'Tuck the bishop on a7: it still aims at f2 and is safe from b4 and d4. A sound, level position.',
                                              [],
                                              {
                                                goal: {
                                                  kind: 'good-position',
                                                  summary: 'Solid centre, safe king, and a bishop on the a7–g1 diagonal: fully equal.',
                                                },
                                                annotation: { arrows: [{ from: 'a7', to: 'f2', color: 'green' }] },
                                              },
                                            ),
                                          ]),
                                        ]),
                                      ]),
                                    ],
                                    { annotation: { arrows: [{ from: 'c5', to: 'a7', color: 'blue' }] } },
                                  ),
                                ]),
                              ],
                              { annotation: { highlights: [{ square: 'e5', color: 'green' }] } },
                            ),
                          ]),
                        ],
                        { annotation: { arrows: [{ from: 'f6', to: 'e4', color: 'green' }] } },
                      ),
                    ]),

                    // Early Ng5?
                    m(
                      'Ng5',
                      'mistake',
                      'An early attack on f7 — but the knight is simply loose: your queen sees g5 down the d8–h4 diagonal.',
                      [
                        m(
                          'Qxg5',
                          'punish',
                          'Take the knight for free. The queen also eyes g2.',
                          [
                            m(
                              'Qf3',
                              'neutral',
                              'White’s best try: the queen joins the c4-bishop and threatens Qxf7#.',
                              [
                                m(
                                  'Qf6',
                                  'punish',
                                  'Guard f7 and offer a queen trade. You stay a whole knight up with no danger.',
                                  [],
                                  {
                                    goal: { kind: 'win-material', summary: 'A clean extra knight.' },
                                    annotation: { highlights: [{ square: 'f7', color: 'green' }] },
                                  },
                                ),
                              ],
                              {
                                annotation: {
                                  arrows: [
                                    { from: 'f3', to: 'f7', color: 'red' },
                                    { from: 'c4', to: 'f7', color: 'red' },
                                  ],
                                },
                              },
                            ),
                          ],
                          { annotation: { arrows: [{ from: 'd8', to: 'g5', color: 'green' }] } },
                        ),
                      ],
                      { lineName: 'Early 4.Ng5?', annotation: { highlights: [{ square: 'g5', color: 'red' }] } },
                    ),
                  ],
                  { annotation: { arrows: [{ from: 'c5', to: 'f2', color: 'green' }] } },
                ),

                // ── Two Knights with 5…Na5 ────────────────────────────────
                m(
                  'Nf6',
                  'good',
                  'The Two Knights: develop and attack e4 at once, inviting the sharp 4.Ng5.',
                  [
                    m(
                      'Ng5',
                      'good',
                      'White attacks f7 twice (knight and bishop), threatening Nxf7 with a fork.',
                      [
                        m(
                          'd5',
                          'good',
                          'Block the c4-bishop’s diagonal with a pawn — the only good defence of f7.',
                          [
                            m('exd5', 'good', 'White takes the pawn.', [
                              m(
                                'Na5',
                                'good',
                                'The key move: chase the c4-bishop away from f7. Don’t play 5…Nxd5? — that allows the Fried Liver, 6.Nxf7!',
                                [
                                  m('Bb5+', 'good', 'White keeps the bishop active with check.', [
                                    m('c6', 'good', 'Block and offer a pawn: it opens lines for your pieces.', [
                                      m('dxc6', 'good', 'White takes.', [
                                        m(
                                          'bxc6',
                                          'good',
                                          'Recapture with tempo on the b5-bishop; the b-file opens for your rook.',
                                          [
                                            m('Bd3', 'good', 'The modern retreat.', [
                                              m(
                                                'Nd5',
                                                'good',
                                                'Centralise the knight: from d5 it eyes f4 and b4.',
                                                [
                                                  m('Nf3', 'good', 'White brings the knight back to attack e5.', [
                                                    m(
                                                      'Bd6',
                                                      'good',
                                                      'Defend e5 and develop. A pawn down but with active pieces and the centre — fully playable.',
                                                      [],
                                                      {
                                                        goal: {
                                                          kind: 'good-position',
                                                          summary: 'Development and central control fully compensate for the pawn.',
                                                        },
                                                        annotation: { arrows: [{ from: 'd6', to: 'e5', color: 'green' }] },
                                                      },
                                                    ),
                                                  ]),
                                                ],
                                              ),
                                            ]),

                                            // Greedy Bxc6+?
                                            m(
                                              'Bxc6+',
                                              'mistake',
                                              'Greedy: grabbing a second pawn with check gives the bishop away for a pawn.',
                                              [
                                                m(
                                                  'Nxc6',
                                                  'punish',
                                                  'Take the bishop. You are a piece up for two pawns, with a lead in development.',
                                                  [],
                                                  {
                                                    goal: { kind: 'win-material', summary: 'A piece for two pawns.' },
                                                    annotation: { arrows: [{ from: 'a5', to: 'c6', color: 'green' }] },
                                                  },
                                                ),
                                              ],
                                              {
                                                lineName: 'Greedy 8.Bxc6+?',
                                                annotation: { highlights: [{ square: 'c6', color: 'red' }] },
                                              },
                                            ),
                                          ],
                                          { annotation: { arrows: [{ from: 'c6', to: 'b5', color: 'green' }] } },
                                        ),
                                      ]),
                                    ]),
                                  ]),
                                ],
                                { annotation: { arrows: [{ from: 'a5', to: 'c4', color: 'green' }] } },
                              ),
                            ]),
                          ],
                          { annotation: { arrows: [{ from: 'd5', to: 'c4', color: 'blue' }] } },
                        ),
                      ],
                      {
                        annotation: {
                          arrows: [
                            { from: 'g5', to: 'f7', color: 'red' },
                            { from: 'c4', to: 'f7', color: 'red' },
                          ],
                        },
                      },
                    ),
                  ],
                  { lineName: 'Two Knights: 5…Na5' },
                ),

                // ── Blackburne Shilling ───────────────────────────────────
                m(
                  'Nd4',
                  'neutral',
                  'The Blackburne Shilling: a dubious trick that leaves e5 hanging on purpose. Against the calm 4.Nxd4 you are just worse — use it only as a surprise.',
                  [
                    m(
                      'Nxe5',
                      'mistake',
                      'Greedy! White grabs e5 and attacks f7, but leaves g2 and the king exposed.',
                      [
                        m(
                          'Qg5',
                          'punish',
                          'Hit the e5-knight and g2 at the same time.',
                          [
                            m(
                              'Nxf7',
                              'mistake',
                              'White forks queen and rook — but it is far too slow.',
                              [
                                m(
                                  'Qxg2',
                                  'punish',
                                  'Take g2 and attack the h1-rook.',
                                  [
                                    m('Rf1', 'neutral', 'The rook steps away.', [
                                      m(
                                        'Qxe4+',
                                        'punish',
                                        'Check down the open e-file.',
                                        [
                                          m('Be2', 'neutral', 'The only block — and now e2 is pinned.', [
                                            m(
                                              'Nf3#',
                                              'punish',
                                              'Smothered mate: the pinned e2-bishop can’t take, and the king is boxed in by its own pieces.',
                                              [],
                                              {
                                                goal: { kind: 'mate', summary: 'Mate with Nf3#.' },
                                                annotation: {
                                                  highlights: [{ square: 'e1', color: 'red' }],
                                                  arrows: [{ from: 'd4', to: 'f3', color: 'green' }],
                                                },
                                              },
                                            ),
                                          ]),
                                        ],
                                        { annotation: { arrows: [{ from: 'e4', to: 'e1', color: 'green' }] } },
                                      ),
                                    ]),
                                  ],
                                  { annotation: { arrows: [{ from: 'g2', to: 'h1', color: 'green' }] } },
                                ),
                              ],
                            ),
                            m(
                              'Bxf7+',
                              'good',
                              'White’s best: check, so the king has to move.',
                              [
                                m('Kd8', 'good', 'Step aside; the king is safe enough behind your pieces.', [
                                  m('O-O', 'good', 'White gives up the e5-knight to castle out of the queen’s reach and bring the rook to the f-file.', [
                                    m('Qxe5', 'good', 'Take the knight: you have a piece for two pawns, though your king has lost its castling rights.', [
                                      m('c3', 'good', 'White attacks your d4-knight.', [
                                        m(
                                          'Ne6',
                                          'good',
                                          'Retreat, covering the e-file and the g7/c7 squares around your king. The extra piece outweighs the pawns and your exposed king.',
                                          [],
                                          {
                                            goal: {
                                              kind: 'good-position',
                                              summary: 'A piece for two pawns: you are at least level, a little better.',
                                            },
                                          },
                                        ),
                                      ]),
                                    ]),
                                  ]),
                                ]),
                              ],
                              { lineName: 'Blackburne: 5.Bxf7+' },
                            ),
                          ],
                          {
                            annotation: {
                              arrows: [
                                { from: 'g5', to: 'g2', color: 'green' },
                                { from: 'g5', to: 'e5', color: 'green' },
                              ],
                            },
                          },
                        ),
                      ],
                    ),
                  ],
                  { lineName: 'Blackburne Shilling trap' },
                ),
              ],
              { annotation: { arrows: [{ from: 'c4', to: 'f7', color: 'red' }] } },
            ),
          ]),
        ]),
      ]),
    ]),
  ],
};
