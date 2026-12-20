// Facing the Vienna Gambit as Black — curated content (ticket 007). Evals checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const viennaFaces: RepertoireTree = {
  opening: 'vienna',
  role: 'faces',
  colour: 'black',
  intro:
    'Facing the Vienna Gambit as Black: meet 3.f4 with the central counter 3…d5!, or sidestep the gambit with 2…Nc6 / 2…Bc5.',
  mainLineName: 'Main line: 3…d5! 4.fxe5 Nxe4',
  root: [
    m('e4', 'good', 'White takes the centre with the king pawn.', [
      m('e5', 'good', 'Claim your equal share of the centre and open the f8-bishop.', [
        m(
          'Nc3',
          'good',
          'The Vienna: the knight guards e4 and keeps the f-pawn free for f4.',
          [
            m('Nf6', 'good', 'Develop the knight and attack e4 — the most active reply.', [
              m(
                'f4',
                'good',
                'The Vienna Gambit: White attacks e5, hoping for fxe5 to kick your f6-knight.',
                [
                  m(
                    'd5',
                    'good',
                    'Strike back in the centre! Instead of defending e5, you attack e4, so the knight can land there after fxe5.',
                    [
                      // ── Main line: 4.fxe5 Nxe4 ─────────────────────────────────
                      m('fxe5', 'good', 'White takes on e5 and attacks your f6-knight.', [
                        m(
                          'Nxe4',
                          'good',
                          'Jump into e4: the knight is centralised, supported by the d5-pawn and eyes c3, f2 and g3.',
                          [
                            m(
                              'Nf3',
                              'good',
                              'White develops, guards e5 and covers h4 against …Qh4+.',
                              [
                                m('Be7', 'good', 'Develop the bishop quietly and prepare to castle; it also covers h4 and g5.', [
                                  m('d4', 'good', 'White builds a d4/e5 pawn chain.', [
                                    m(
                                      'c5',
                                      'good',
                                      'Hit the base of White\'s chain at once. Pressure on d4 keeps White busy while your e4-knight stays strong.',
                                      [],
                                      {
                                        goal: {
                                          kind: 'good-position',
                                          summary: 'Active knight on e4 and counterplay against d4 — a fully level game.',
                                        },
                                        annotation: { arrows: [{ from: 'c5', to: 'd4', color: 'green' }] },
                                      },
                                    ),
                                  ]),
                                ]),
                              ],
                            ),
                            m(
                              'Qe2',
                              'mistake',
                              'White attacks your e4-knight with the queen, but the queen blocks the f1-bishop and gets in the way.',
                              [
                                m(
                                  'Nc6',
                                  'punish',
                                  'Develop and attack e5. If 6.Nxe4, then 6…Nd4! hits the queen and c2 first, and …dxe4 follows with a big lead in development.',
                                  [
                                    m('Nf3', 'good', 'White guards e5.', [
                                      m(
                                        'Bf5',
                                        'good',
                                        'Defend the e4-knight with the bishop, finishing development. You are ahead in development and White\'s queen is clumsy on e2.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'better-position',
                                            summary: 'A big lead in development against White\'s misplaced queen.',
                                          },
                                          annotation: { arrows: [{ from: 'f5', to: 'e4', color: 'green' }] },
                                        },
                                      ),
                                    ]),
                                  ],
                                  { annotation: { arrows: [{ from: 'c6', to: 'e5', color: 'green' }, { from: 'c6', to: 'd4', color: 'blue' }] } },
                                ),
                              ],
                              { lineName: 'Punishing 5.Qe2?', annotation: { highlights: [{ square: 'f1', color: 'red' }] } },
                            ),
                          ],
                          { annotation: { highlights: [{ square: 'e4', color: 'green' }] } },
                        ),
                      ]),
                      // ── 4.exd5 e4! ────────────────────────────────────────────
                      m(
                        'exd5',
                        'neutral',
                        'White takes on d5 instead, grabbing a pawn but letting your e-pawn advance.',
                        [
                          m(
                            'e4',
                            'good',
                            'Push past! The e4-pawn cramps White, takes f3 away from the g1-knight and blunts the c3-knight.',
                            [
                              m('d3', 'good', 'White challenges the e4-pawn at once — the best try.', [
                                m(
                                  'Bb4',
                                  'good',
                                  'Pin the c3-knight to the king so it cannot recapture on e4 safely.',
                                  [
                                    m('dxe4', 'good', 'White takes the pawn.', [
                                      m(
                                        'Nxe4',
                                        'good',
                                        'Recapture with the knight: it is centralised and hits c3 while the pin holds.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'good-position',
                                            summary: 'Active pieces and pressure on c3; the pawn is regained soon — level.',
                                          },
                                          annotation: { arrows: [{ from: 'e4', to: 'c3', color: 'green' }] },
                                        },
                                      ),
                                    ]),
                                  ],
                                  { annotation: { arrows: [{ from: 'b4', to: 'e1', color: 'blue' }] } },
                                ),
                              ]),
                              m(
                                'Nf3',
                                'mistake',
                                'Natural development, but f3 is attacked by your e4-pawn.',
                                [
                                  m(
                                    'exf3',
                                    'punish',
                                    'Take the knight. White only gets a pawn back after Qxf3 — you are a piece for a pawn up.',
                                    [],
                                    {
                                      goal: { kind: 'win-material', summary: 'You won a knight for a pawn.' },
                                      annotation: { arrows: [{ from: 'e4', to: 'f3', color: 'green' }] },
                                    },
                                  ),
                                ],
                                { lineName: 'Punishing 5.Nf3?', annotation: { highlights: [{ square: 'f3', color: 'red' }] } },
                              ),
                            ],
                            { annotation: { arrows: [{ from: 'e4', to: 'f3', color: 'blue' }] } },
                          ),
                        ],
                        { lineName: '4.exd5 e4!' },
                      ),
                    ],
                    { annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'green' }] } },
                  ),
                ],
                { annotation: { arrows: [{ from: 'f4', to: 'e5', color: 'red' }] } },
              ),
            ]),
            // ── 2…Nc6 sidestep ───────────────────────────────────────────────
            m(
              'Nc6',
              'alternative',
              'Sidestep: the knight defends e5 so 3.f4 is less dangerous — and if White gambits anyway you take and hold the pawn.',
              [
                m('f4', 'neutral', 'White gambits anyway.', [
                  m('exf4', 'good', 'Take the pawn; it blocks White\'s c1-bishop and the f-file.', [
                    m('Nf3', 'good', 'White develops and stops …Qh4+.', [
                      m(
                        'g5',
                        'good',
                        'Defend f4 with the g-pawn (the King\'s Gambit recipe) and gain space. Next …g4 kicks the f3-knight.',
                        [],
                        {
                          goal: { kind: 'good-position', summary: 'An extra pawn held firmly on f4 with kingside space.' },
                          annotation: { arrows: [{ from: 'g5', to: 'f4', color: 'green' }], highlights: [{ square: 'f4', color: 'blue' }] },
                        },
                      ),
                    ]),
                  ]),
                ]),
              ],
              { lineName: 'Sidestep: 2…Nc6' },
            ),
            // ── 2…Bc5 sidestep ───────────────────────────────────────────────
            m(
              'Bc5',
              'alternative',
              'Sidestep: the bishop eyes f2 and the g1-knight, which makes an early f4 risky for White.',
              [
                m('f4', 'neutral', 'White pushes f4 anyway.', [
                  m(
                    'd6',
                    'good',
                    'Hold e5 with the pawn. Your c5-bishop keeps White from castling kingside comfortably.',
                    [
                      m('Nf3', 'good', 'White develops and attacks e5 again.', [
                        m(
                          'Nf6',
                          'good',
                          'Develop and attack e4. You are ready to castle while the bishop controls the a7–g1 diagonal.',
                          [],
                          {
                            goal: { kind: 'good-position', summary: 'Comfortable development and a strong c5-bishop — level.' },
                            annotation: { arrows: [{ from: 'c5', to: 'g1', color: 'blue' }, { from: 'f6', to: 'e4', color: 'green' }] },
                          },
                        ),
                      ]),
                    ],
                  ),
                ]),
              ],
              { lineName: 'Sidestep: 2…Bc5' },
            ),
          ],
        ),
      ]),
    ]),
  ],
};
