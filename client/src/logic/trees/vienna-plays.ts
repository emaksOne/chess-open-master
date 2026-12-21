// Vienna Gambit as White — curated content (ticket 007). Evals checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const viennaPlays: RepertoireTree = {
  opening: 'vienna',
  role: 'plays',
  intro:
    'Vienna Gambit as White: 1.e4 e5 2.Nc3 and, after 2…Nf6, 3.f4 — striking at e5 early to open the f-file and kick the f6-knight.',
  mainLineName: 'Main line: 3…d5 4.fxe5 Nxe4 5.Nf3',
  root: [
    m('e4', 'good', 'Take the centre with the king pawn, opening lines for the queen and the f1-bishop.', [
      m('e5', 'good', 'Black mirrors you and claims an equal share of the centre.', [
        m(
          'Nc3',
          'good',
          'The Vienna: the knight guards e4 and, unlike 2.Nf3, keeps the f-pawn free to advance to f4.',
          [
            m('Nf6', 'good', 'Black develops and hits your e4-pawn, the most common reply.', [
              m(
                'f4',
                'good',
                'The Vienna Gambit: the f-pawn attacks e5. If it gets to fxe5, the f6-knight is kicked and the f-file opens for your h1-rook.',
                [
                  // ── Main line: 3…d5 ───────────────────────────────────────────
                  m(
                    'd5',
                    'good',
                    'The principled reply: Black strikes back in the centre rather than defending e5.',
                    [
                      m(
                        'fxe5',
                        'good',
                        'Take on e5. The pawn gains space and attacks f6, so the knight must jump into e4.',
                        [
                          m(
                            'Nxe4',
                            'good',
                            'Black centralises the knight on e4, where it is supported by the d5-pawn.',
                            [
                              m(
                                'Nf3',
                                'good',
                                'Develop the king knight: it guards the e5-pawn, covers h4 against …Qh4+ and prepares d4.',
                                [
                                  m('Be7', 'good', 'Black develops quietly and gets ready to castle.', [
                                    m(
                                      'd4',
                                      'good',
                                      'Build the big centre: d4 backs up e5 and opens the c1-bishop. Your pawns on d4/e5 give you more space.',
                                      [
                                        m('O-O', 'good', 'Black castles to safety.', [
                                          m(
                                            'Bd3',
                                            'good',
                                            'Develop the bishop to its best diagonal, b1–h7, hitting the e4-knight and aiming at h7 once Black castled.',
                                            [],
                                            {
                                              goal: {
                                                kind: 'good-position',
                                                summary:
                                                  'Healthy space with the d4/e5 chain and an aggressive bishop on d3 — a comfortable, level game.',
                                              },
                                              annotation: {
                                                arrows: [
                                                  { from: 'd3', to: 'e4', color: 'blue' },
                                                  { from: 'd3', to: 'h7', color: 'green' },
                                                ],
                                              },
                                            },
                                          ),
                                        ]),
                                      ],
                                      { annotation: { highlights: [{ square: 'd4', color: 'green' }, { square: 'e5', color: 'green' }] } },
                                    ),
                                  ]),
                                ],
                                { annotation: { arrows: [{ from: 'f3', to: 'e5', color: 'green' }], highlights: [{ square: 'h4', color: 'blue' }] } },
                              ),
                            ],
                          ),
                        ],
                        { annotation: { arrows: [{ from: 'e5', to: 'f6', color: 'green' }] } },
                      ),
                    ],
                    { annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'red' }] } },
                  ),
                  // ── 3…exf4 ───────────────────────────────────────────────────
                  m(
                    'exf4',
                    'good',
                    'Black grabs the gambit pawn. Now the f6-knight has lost its e5 support.',
                    [
                      m(
                        'e5',
                        'good',
                        'Push e5 and kick the knight: g4 and h5 can be taken by the queen and e4 by the c3-knight, so g8 is its only safe square.',
                        [
                          m('Ng8', 'good', 'The knight retreats home — the correct but humbling move.', [
                            m(
                              'Nf3',
                              'good',
                              'Develop with tempo-saving purpose: the knight covers h4 against …Qh4+ and prepares d4 to win back f4.',
                              [
                                m('d6', 'good', 'Black chips at your e5-pawn to free the position.', [
                                  m(
                                    'd4',
                                    'good',
                                    'Grab the centre and open the c1-bishop toward f4. You lead in development and will regain the pawn.',
                                    [],
                                    {
                                      goal: {
                                        kind: 'good-position',
                                        summary: 'A strong centre and a clear lead in development; the f4-pawn will fall.',
                                      },
                                      annotation: { arrows: [{ from: 'c1', to: 'f4', color: 'green' }] },
                                    },
                                  ),
                                ]),
                              ],
                              { annotation: { highlights: [{ square: 'h4', color: 'blue' }] } },
                            ),
                          ]),
                          m(
                            'Ne4',
                            'mistake',
                            'Natural-looking centralisation, but the knight on e4 has no defender now that e5 pushed past it.',
                            [
                              m(
                                'Nxe4',
                                'punish',
                                'Simply take: nothing recaptures on e4, so you are a whole knight up.',
                                [
                                  m('d5', 'neutral', 'Black attacks your knight, hoping for counterplay.', [
                                    m(
                                      'Nf2',
                                      'good',
                                      'Step back to f2, safe from pawns and covering g4/h3. Next Nf3 and d4 regain the f4-pawn with a piece extra.',
                                      [],
                                      {
                                        goal: { kind: 'win-material', summary: 'You won a knight for a pawn.' },
                                        annotation: { highlights: [{ square: 'f2', color: 'green' }] },
                                      },
                                    ),
                                  ]),
                                ],
                                { annotation: { arrows: [{ from: 'c3', to: 'e4', color: 'green' }] } },
                              ),
                            ],
                            { lineName: 'Trap: 4…Ne4? loses the knight', annotation: { highlights: [{ square: 'e4', color: 'red' }] } },
                          ),
                        ],
                        { annotation: { arrows: [{ from: 'e5', to: 'f6', color: 'green' }], highlights: [{ square: 'f6', color: 'red' }] } },
                      ),
                    ],
                    { lineName: '3…exf4 4.e5' },
                  ),
                  // ── 3…d6 ─────────────────────────────────────────────────────
                  m(
                    'd6',
                    'good',
                    'The solid reply: Black keeps the e5-pawn defended and avoids the sharpest lines.',
                    [
                      m(
                        'Nf3',
                        'good',
                        'Develop and add a second attacker on e5. The knight also guards h4 against …Qh4+.',
                        [
                          m('Nc6', 'good', 'Black reinforces e5 with the knight.', [
                            m(
                              'Bb5',
                              'good',
                              'Pin the c6-knight to Black’s king — the main defender of e5 is now tied down.',
                              [
                                m('exf4', 'good', 'Black releases the tension and takes the pawn.', [
                                  m(
                                    'd4',
                                    'good',
                                    'Take the centre; the c1-bishop now eyes f4 and you will regain the pawn with an easy game.',
                                    [],
                                    {
                                      goal: {
                                        kind: 'good-position',
                                        summary: 'Big centre with e4/d4 and active pieces; the f4-pawn is a target.',
                                      },
                                      annotation: { highlights: [{ square: 'f4', color: 'blue' }] },
                                    },
                                  ),
                                ]),
                              ],
                              { annotation: { arrows: [{ from: 'b5', to: 'e8', color: 'blue' }] } },
                            ),
                          ]),
                        ],
                      ),
                    ],
                    { lineName: '3…d6 solid' },
                  ),
                ],
                { annotation: { arrows: [{ from: 'f4', to: 'e5', color: 'green' }] } },
              ),
            ]),
            // ── 2…Nc6 ───────────────────────────────────────────────────────
            m(
              'Nc6',
              'good',
              'Black develops the queen knight instead, so 3.f4 exf4 would be less effective here.',
              [
                m('Bc4', 'good', 'Develop the bishop to the active a2–g8 diagonal, aiming at the weak f7-square.', [
                  m('Bc5', 'good', 'Black copies you, also aiming at f2.', [
                    m(
                      'Qg4',
                      'good',
                      'The queen attacks g7, which nothing defends now that the f8-bishop has left. Black must find 4…Kf8 (or 4…g6); natural developing moves drop g7.',
                      [
                        m(
                          'Nf6',
                          'mistake',
                          'Develops and attacks your queen — but g7 is left hanging.',
                          [
                            m(
                              'Qxg7',
                              'punish',
                              'Grab g7 with tempo on the h8-rook. Black\'s kingside is wrecked and castling is no longer possible.',
                              [
                                m('Rf8', 'neutral', 'The rook steps aside, guarding f7.', [
                                  m(
                                    'd3',
                                    'good',
                                    'Calm consolidation: guard e4 against …Nxe4 and open the c1-bishop toward g5/h6. Your queen stays deep in Black\'s camp.',
                                    [],
                                    {
                                      goal: {
                                        kind: 'better-position',
                                        summary: 'A pawn up and Black\'s king stuck in the centre.',
                                      },
                                      annotation: { highlights: [{ square: 'e4', color: 'blue' }] },
                                    },
                                  ),
                                ]),
                              ],
                              { annotation: { arrows: [{ from: 'g4', to: 'g7', color: 'green' }] } },
                            ),
                          ],
                          { annotation: { highlights: [{ square: 'g7', color: 'red' }] } },
                        ),
                      ],
                      { annotation: { arrows: [{ from: 'g4', to: 'g7', color: 'red' }] } },
                    ),
                  ]),
                ]),
              ],
              { lineName: 'Vienna vs 2…Nc6: 4.Qg4' },
            ),
          ],
        ),
      ]),
    ]),
  ],
};
