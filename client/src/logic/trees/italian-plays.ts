// Italian Game as White — curated content (ticket 009). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const italianPlays: RepertoireTree = {
  opening: 'italian',
  role: 'plays',
  intro:
    'Italian Game as White: the c4-bishop aims at f7, Black’s weakest square, then c3 and d4 build a big centre. ' +
    'Against the Two Knights you go straight for f7 with Ng5, and you learn to punish three classic mistakes.',
  mainLineName: 'Giuoco Piano: c3 + d4',
  root: [
    m('e4', 'good', 'Take the centre and open lines for the f1-bishop and the queen.', [
      m('e5', 'good', 'Black claims an equal share of the centre.', [
        m('Nf3', 'good', 'Develop the knight with tempo: it attacks the e5-pawn.', [
          m('Nc6', 'good', 'Black defends e5 by developing the b8-knight.', [
            m(
              'Bc4',
              'good',
              'The Italian bishop: from c4 it stares down the c4–f7 diagonal at f7, which only the black king defends.',
              [
                // ── Main line: Giuoco Piano ──────────────────────────────
                m('Bc5', 'good', 'The Giuoco Piano: Black mirrors you, and the c5-bishop eyes your own f2-square.', [
                  m(
                    'c3',
                    'good',
                    'Prepare d4. The c3-pawn will support a pawn on d4, so you can build a two-pawn centre and gain time on the c5-bishop.',
                    [
                      m('Nf6', 'good', 'Black counter-attacks your e4-pawn instead of waiting.', [
                        m(
                          'd4',
                          'good',
                          'Strike now: d4 hits the c5-bishop and the e5-pawn at once. If Black takes with …exd4, cxd4 gives you two pawns side by side in the centre.',
                          [
                            m('exd4', 'good', 'Black gives up the centre pawn rather than retreat passively.', [
                              m(
                                'cxd4',
                                'good',
                                'Recapture toward the centre: pawns on d4 and e4 now control c5, d5, e5 and f5.',
                                [
                                  m('Bb4+', 'good', 'The bishop gets out of the pawns’ way with check.', [
                                    m(
                                      'Bd2',
                                      'good',
                                      'Block with the bishop, offering a trade. Keeping it simple is the safe route; Nc3 leads to sharp gambits. Next: castle, develop the b1-knight to d2 or c3, and use your d4+e4 centre.',
                                      [],
                                      {
                                        goal: {
                                          kind: 'good-position',
                                          summary: 'A broad pawn centre and easy development: a healthy, balanced middlegame.',
                                        },
                                        annotation: { arrows: [{ from: 'd2', to: 'b4', color: 'blue' }] },
                                      },
                                    ),
                                  ]),
                                ],
                                { annotation: { highlights: [{ square: 'd4', color: 'green' }, { square: 'e4', color: 'green' }] } },
                              ),
                            ]),
                          ],
                          {
                            annotation: {
                              arrows: [
                                { from: 'd4', to: 'c5', color: 'green' },
                                { from: 'd4', to: 'e5', color: 'green' },
                              ],
                            },
                          },
                        ),
                      ]),
                    ],
                    { annotation: { arrows: [{ from: 'd2', to: 'd4', color: 'blue' }] } },
                  ),
                ]),

                // ── Two Knights Defence ───────────────────────────────────
                m(
                  'Nf6',
                  'good',
                  'The Two Knights Defence: Black attacks e4 and allows you to attack f7 straight away.',
                  [
                    m(
                      'Ng5',
                      'good',
                      'Go for f7: the g5-knight and the c4-bishop both hit it, threatening Nxf7 forking queen and rook.',
                      [
                        m('d5', 'good', 'The only good defence: block the c4–f7 diagonal with a pawn.', [
                          m('exd5', 'good', 'Take the pawn; the d5-pawn keeps the c4–f7 diagonal shut for Black.', [
                            m(
                              'Na5',
                              'good',
                              'The best reply: the knight attacks your c4-bishop and gives up the pawn on d5 for fast development.',
                              [
                                m(
                                  'Bb5+',
                                  'good',
                                  'Check, keeping the bishop active instead of retreating it passively.',
                                  [
                                    m('c6', 'good', 'Black blocks and offers a second pawn to open lines.', [
                                      m(
                                        'dxc6',
                                        'good',
                                        'Take: the c6-pawn would otherwise chase your b5-bishop with tempo. After …bxc6 retreat with Bd3 (or Be2): you are a pawn up, Black has quick development — roughly level.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'good-position',
                                            summary: 'Extra pawn against Black’s activity: a sound, balanced position.',
                                          },
                                          annotation: { arrows: [{ from: 'b5', to: 'd3', color: 'blue' }] },
                                        },
                                      ),
                                    ]),
                                  ],
                                  { annotation: { arrows: [{ from: 'b5', to: 'e8', color: 'green' }] } },
                                ),
                              ],
                              { lineName: 'Two Knights: 5…Na5', annotation: { arrows: [{ from: 'a5', to: 'c4', color: 'red' }] } },
                            ),

                            // Fried Liver
                            m(
                              'Nxd5',
                              'mistake',
                              'Natural but wrong: the d5-knight is now loose, and f7 is defended only by the king.',
                              [
                                m(
                                  'Nxf7',
                                  'punish',
                                  'The Fried Liver sacrifice: the knight takes f7, forking queen and h8-rook and dragging Black’s king out.',
                                  [
                                    m('Kxf7', 'neutral', 'Black takes the knight; the king is now exposed.', [
                                      m(
                                        'Qf3+',
                                        'punish',
                                        'Check, and the queen joins the c4-bishop against the pinned d5-knight. After …Ke6 Nc3 brings a third attacker; Black’s king is stuck in the centre.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'better-position',
                                            summary: 'Black’s king is dragged into the open with the d5-knight pinned.',
                                          },
                                          annotation: {
                                            arrows: [
                                              { from: 'f3', to: 'd5', color: 'green' },
                                              { from: 'c4', to: 'd5', color: 'green' },
                                            ],
                                            highlights: [{ square: 'f7', color: 'red' }],
                                          },
                                        },
                                      ),
                                    ]),
                                  ],
                                  { annotation: { arrows: [{ from: 'g5', to: 'f7', color: 'red' }] } },
                                ),
                              ],
                              { lineName: 'Fried Liver', annotation: { highlights: [{ square: 'f7', color: 'red' }] } },
                            ),
                          ]),
                        ]),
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
                  'mistake',
                  'The Blackburne Shilling: it hopes for 4.Nxe5? Qg5!, but the knight move wastes time and abandons e5.',
                  [
                    m(
                      'Nxd4',
                      'punish',
                      'Don’t take on e5 — just trade the d4-knight off. Black’s e-pawn lands on d4 and you are well ahead in development.',
                      [
                        m('exd4', 'neutral', 'Black recaptures; the d4-pawn is now a target.', [
                          m(
                            'O-O',
                            'punish',
                            'Castle and prepare Re1 and c3 to open the e-file against Black’s uncastled king.',
                            [],
                            {
                              goal: {
                                kind: 'better-position',
                                summary: 'Big lead in development and a weak d4-pawn to attack.',
                              },
                              annotation: { arrows: [{ from: 'f1', to: 'e1', color: 'blue' }] },
                            },
                          ),
                        ]),
                      ],
                      { annotation: { arrows: [{ from: 'f3', to: 'd4', color: 'green' }] } },
                    ),
                  ],
                  {
                    lineName: 'Blackburne Shilling',
                    annotation: { highlights: [{ square: 'e5', color: 'red' }], arrows: [{ from: 'd8', to: 'g5', color: 'red' }] },
                  },
                ),

                // ── Légal mate pattern ────────────────────────────────────
                m('d6', 'neutral', 'A solid, slightly passive choice: Black supports e5 with a pawn.', [
                  m('Nc3', 'good', 'Develop and guard d5, a key square for the Légal pattern.', [
                    m('Bg4', 'neutral', 'Black pins your f3-knight to your queen.', [
                      m('h3', 'good', 'Ask the bishop: take on f3 or retreat.', [
                        m(
                          'Bh5',
                          'neutral',
                          'Inaccurate: keeping the pin feels natural, but the pin is fake — the knight can move.',
                          [
                            m(
                              'Nxe5',
                              'good',
                              'Légal’s idea: ignore the pin and grab e5, offering your queen.',
                              [
                                m(
                                  'Bxd1',
                                  'mistake',
                                  'Greedy! Taking the queen allows mate in two.',
                                  [
                                    m(
                                      'Bxf7+',
                                      'punish',
                                      'Check from the bishop; the king has only e7.',
                                      [
                                        m('Ke7', 'neutral', 'Forced.', [
                                          m(
                                            'Nd5#',
                                            'punish',
                                            'Légal’s mate: the d5-knight checks and covers f6, the e5-knight covers d7, the f7-bishop covers e6 and e8, and Black’s own d6-pawn and f8-bishop block the rest.',
                                            [],
                                            {
                                              goal: { kind: 'mate', summary: 'Légal’s mate with Nd5#.' },
                                              annotation: {
                                                highlights: [{ square: 'e7', color: 'red' }],
                                                arrows: [{ from: 'd5', to: 'e7', color: 'green' }],
                                              },
                                            },
                                          ),
                                        ]),
                                      ],
                                      { annotation: { arrows: [{ from: 'c4', to: 'f7', color: 'green' }] } },
                                    ),
                                  ],
                                ),
                                m(
                                  'Nxe5',
                                  'good',
                                  'Black’s best: take the knight instead of White’s queen.',
                                  [
                                    m(
                                      'Qxh5',
                                      'good',
                                      'Your queen takes the bishop that was pinning nothing. If Black grabs your c4-bishop with …Nxc4, Qb5+ forks king and knight and wins the piece back — you stay a clean pawn up.',
                                      [],
                                      {
                                        goal: { kind: 'better-position', summary: 'A healthy extra pawn and the better development.' },
                                        annotation: {
                                          arrows: [{ from: 'h5', to: 'b5', color: 'blue' }],
                                          highlights: [{ square: 'c4', color: 'red' }],
                                        },
                                      },
                                    ),
                                  ],
                                  { lineName: 'Légal: 6…Nxe5' },
                                ),
                              ],
                              {
                                annotation: {
                                  arrows: [
                                    { from: 'h5', to: 'd1', color: 'red' },
                                    { from: 'c4', to: 'f7', color: 'green' },
                                  ],
                                },
                              },
                            ),
                          ],
                        ),
                      ]),
                    ]),
                  ]),
                ], { lineName: 'Légal mate' }),
              ],
              { annotation: { arrows: [{ from: 'c4', to: 'f7', color: 'green' }] } },
            ),
          ]),
        ]),
      ]),
    ]),
  ],
};
