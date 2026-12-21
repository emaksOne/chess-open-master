// Facing the Caro-Kann as White. Verified with `npm run verify -- --tree caro-kann:faces`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const caroKannFaces: RepertoireTree = {
  opening: 'caro-kann',
  role: 'faces',
  intro:
    'Facing the Caro-Kann: Black aims for a solid …d5 centre with the light-squared bishop developed. ' +
    'Grab space with 3.e5, play the sharp 3.f3, or develop with 3.Nc3 — and know the tricks Black can fall into.',
  mainLineName: 'Advance: Short system',
  root: [
    m('e4', 'good', 'Take the centre and open lines for the queen and the f1-bishop.', [
      m('c6', 'good', 'The Caro-Kann: Black prepares …d5 with the c-pawn as support.', [
        m('d4', 'good', 'Build the ideal two-pawn centre.', [
          m(
            'd5',
            'good',
            'Black challenges e4. Choose how to handle the tension.',
            [
              // ── Advance: Short system (main line) ─────────────────────
              m(
                'e5',
                'good',
                'The Advance: gain space, take f6 away from Black’s g8-knight and cramp the kingside.',
                [
                  m('Bf5', 'good', 'Black develops the bishop before closing it in with …e6.', [
                    m('Nf3', 'good', 'The Short system: simple development, castle, then decide on c3 or c4.', [
                      m('e6', 'good', 'Black completes the pawn chain.', [
                        m(
                          'Be2',
                          'good',
                          'Develop modestly and castle. Do not play Nh4 yet: the knight on h4 would hang to …Qxh4, because the e6-pawn has opened the d8–h4 diagonal.',
                          [
                            m('c5', 'good', 'Black hits d4, the base of White’s chain.', [
                              m('O-O', 'good', 'Castle first; the king is safe and the rook can come to e1 or c1.', [
                                m('Nc6', 'good', 'Black adds a second attacker on d4.', [
                                  m(
                                    'c3',
                                    'good',
                                    'Support d4 with a pawn so the centre holds. White keeps the space edge from e5.',
                                    [],
                                    {
                                      goal: {
                                        kind: 'good-position',
                                        summary: 'A firm centre, extra space on the kingside and a safe king.',
                                      },
                                      annotation: {
                                        arrows: [{ from: 'c3', to: 'd4', color: 'green' }],
                                        highlights: [{ square: 'e5', color: 'green' }],
                                      },
                                    },
                                  ),
                                ]),
                              ]),
                            ], { annotation: { arrows: [{ from: 'c5', to: 'd4', color: 'red' }] } }),
                          ],
                        ),
                      ]),
                    ]),
                  ]),
                ],
                { annotation: { arrows: [{ from: 'e4', to: 'e5', color: 'green' }], highlights: [{ square: 'f6', color: 'blue' }] } },
              ),
              // ── Classical ─────────────────────────────────────────────
              m(
                'Nc3',
                'good',
                'Defend e4 with the knight and develop at the same time.',
                [
                  m('dxe4', 'good', 'Black releases the tension.', [
                    m('Nxe4', 'good', 'Recapture with a centralised knight that eyes d6 and f6.', [
                      m(
                        'Bf5',
                        'good',
                        'The Classical: Black develops the bishop with tempo on the knight.',
                        [
                          m('Ng3', 'good', 'Retreat with tempo on the bishop.', [
                            m('Bg6', 'good', 'The bishop stays on the h7–b1 diagonal.', [
                              m('h4', 'good', 'Threaten h5, trapping the bishop on g6.', [
                                m('h6', 'good', 'Black makes room for the bishop on h7.', [
                                  m(
                                    'h5',
                                    'good',
                                    'Push on: the bishop must go to h7, and the h5-pawn gives White lasting kingside space.',
                                    [],
                                    {
                                      goal: {
                                        kind: 'good-position',
                                        summary: 'Space on the kingside and smooth development (Nf3, Bd3, Qxd3).',
                                      },
                                      annotation: {
                                        arrows: [{ from: 'g6', to: 'h7', color: 'blue' }],
                                        highlights: [{ square: 'h5', color: 'green' }],
                                      },
                                    },
                                  ),
                                ]),
                              ], { annotation: { arrows: [{ from: 'h4', to: 'h5', color: 'green' }] } }),
                            ]),
                          ]),
                        ],
                        { lineName: 'Classical: 4…Bf5' },
                      ),
                      m(
                        'Nd7',
                        'good',
                        'The Karpov system: Black prepares …Ngf6. Watch the d6-square.',
                        [
                          m(
                            'Qe2',
                            'good',
                            'Set the trap: the queen pins the e7-pawn to Black’s king, so d6 is a hole the e4-knight can jump into.',
                            [
                              m(
                                'Ngf6',
                                'mistake',
                                'Natural development, but it ignores the e4-knight. The d7-knight blocks the king’s only flight square, and the e7-pawn is pinned, so a check from d6 is mate.',
                                [
                                  m(
                                    'Nd6#',
                                    'punish',
                                    'Smothered mate! The e7-pawn is pinned by the queen, so it cannot take, and the king is boxed in by its own pieces.',
                                    [],
                                    {
                                      goal: { kind: 'mate', summary: 'Smothered mate on move 6.' },
                                      annotation: {
                                        arrows: [
                                          { from: 'e2', to: 'e8', color: 'red' },
                                          { from: 'd6', to: 'e8', color: 'green' },
                                        ],
                                        highlights: [{ square: 'e8', color: 'red' }],
                                      },
                                    },
                                  ),
                                ],
                              ),
                            ],
                            {
                              annotation: {
                                arrows: [
                                  { from: 'e2', to: 'e7', color: 'blue' },
                                  { from: 'e4', to: 'd6', color: 'green' },
                                ],
                              },
                            },
                          ),
                        ],
                        { lineName: 'Trap: 5…Ngf6?? Nd6#' },
                      ),
                    ]),
                  ]),
                ],
              ),
              // ── Exchange ──────────────────────────────────────────────
              m(
                'exd5',
                'good',
                'The Exchange Variation: a calm structure where White’s pieces are slightly more active.',
                [
                  m('cxd5', 'good', 'Black recaptures with the c-pawn.', [
                    m('Bd3', 'good', 'Aim the bishop at h7 and prevent …Bf5.', [
                      m('Nc6', 'good', 'Black develops and presses d4.', [
                        m('c3', 'good', 'Support d4 with a pawn; the queen can later go to b3 to hit b7.', [
                          m('Nf6', 'good', 'Black develops the kingside knight.', [
                            m('Bf4', 'good', 'Develop the bishop outside the chain, eyeing b8 and c7.', [], {
                              goal: {
                                kind: 'good-position',
                                summary: 'Harmonious development with ideas of Qb3 and Nf3.',
                              },
                              annotation: { arrows: [{ from: 'f4', to: 'b8', color: 'green' }] },
                            }),
                          ]),
                          m(
                            'Bf5',
                            'mistake',
                            'Black copies the Advance-line idea of trading bishops — but with no pawn on e6 or g6, nothing can recapture on f5.',
                            [
                              m('Bxf5', 'punish', 'Just take the bishop: Black is a whole piece down.', [], {
                                goal: { kind: 'win-material', summary: 'A clean extra bishop.' },
                                annotation: { highlights: [{ square: 'f5', color: 'green' }] },
                              }),
                            ],
                            {
                              lineName: 'Trap: 5…Bf5?? Bxf5',
                              annotation: { arrows: [{ from: 'd3', to: 'f5', color: 'red' }] },
                            },
                          ),
                        ]),
                      ]),
                    ], { annotation: { arrows: [{ from: 'd3', to: 'h7', color: 'blue' }] } }),
                  ]),
                ],
                { lineName: 'Exchange: 3.exd5' },
              ),
              // ── Fantasy ───────────────────────────────────────────────
              m(
                'f3',
                'good',
                'The Fantasy Variation: support e4 with a pawn so …dxe4 can be met by fxe4, keeping a big centre.',
                [
                  m('dxe4', 'good', 'Black takes anyway.', [
                    m('fxe4', 'good', 'Recapture: White has a broad centre and the half-open f-file.', [
                      m('e5', 'good', 'Black strikes back at d4 at once.', [
                        m('Nf3', 'good', 'Develop and attack e5; the knight also covers h4 against …Qh4+.', [
                          m('Bg4', 'good', 'Black pins the knight.', [
                            m('Bc4', 'good', 'Aim at f7, the weakest point in Black’s camp.', [
                              m('Nd7', 'good', 'Black reinforces e5 and prepares …Ngf6 to finish development.', [
                                m(
                                  'O-O',
                                  'good',
                                  'Castle onto the half-open f-file: the rook joins the pressure on f7.',
                                  [],
                                  {
                                    goal: {
                                      kind: 'good-position',
                                      summary: 'Active pieces aimed at f7 and a lead in development.',
                                    },
                                    annotation: {
                                      arrows: [
                                        { from: 'f1', to: 'f7', color: 'green' },
                                        { from: 'c4', to: 'f7', color: 'green' },
                                      ],
                                      highlights: [{ square: 'f7', color: 'red' }],
                                    },
                                  },
                                ),
                              ]),
                            ], { annotation: { arrows: [{ from: 'c4', to: 'f7', color: 'green' }] } }),
                          ]),
                        ]),
                      ]),
                    ]),
                  ]),
                ],
                { lineName: 'Fantasy: 3.f3' },
              ),
            ],
          ),
        ]),
      ]),
    ]),
  ],
};
