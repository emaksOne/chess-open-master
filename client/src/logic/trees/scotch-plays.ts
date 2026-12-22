// Scotch Game as White — curated content (ticket 019). Checked with `npm run verify`.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const scotchPlays: RepertoireTree = {
  opening: 'scotch',
  role: 'plays',
  intro:
    'Scotch Game as White: after 1.e4 e5 2.Nf3 Nc6, 3.d4 opens the centre at once instead of building up slowly with 3.Bc4. ' +
    'After 3…exd4 4.Nxd4 your d4-knight stands in the middle of the board and your pieces come out fast. ' +
    'You learn the Mieses space grab with e5 and c4, how to guard the d4-knight and f2 against …Bc5 and …Qf6, how to punish the early …Qh4 and …Nxd4, and two traps.',
  mainLineName: 'Mieses Variation',
  root: [
    m('e4', 'good', 'Take the centre and open lines for the f1-bishop and the queen.', [
      m('e5', 'good', 'Black claims an equal share of the centre.', [
        m('Nf3', 'good', 'Develop the knight with tempo: it attacks the e5-pawn.', [
          m('Nc6', 'good', 'Black defends e5 by developing the b8-knight.', [
            m(
              'd4',
              'good',
              'The Scotch: strike at the e5-pawn with a second pawn right away. Both the d4-pawn and the f3-knight hit e5, so Black must take or lose the centre.',
              [
                m('exd4', 'good', 'Black takes: holding e5 with …d6 would leave Black cramped.', [
                  m(
                    'Nxd4',
                    'good',
                    'Win the pawn back with the knight. Your d4-knight is now in the centre, and the d1-queen guards it from behind.',
                    [
                      // ── Main line: Mieses Variation ───────────────────
                      m('Nf6', 'good', 'Black develops and attacks your e4-pawn — the most popular reply.', [
                        m(
                          'Nxc6',
                          'good',
                          'Trade knights first. Black must recapture with a pawn, which leaves doubled c-pawns, and your e-pawn can then push to e5 to chase the f6-knight.',
                          [
                            m('bxc6', 'good', 'Black recaptures toward the centre, and the b-file opens for Black’s a8-rook.', [
                              m(
                                'e5',
                                'good',
                                'The Mieses space grab: the e5-pawn hits the f6-knight and takes away f6 and d6 from Black’s pieces.',
                                [
                                  m('Qe7', 'good', 'Black pins the e5-pawn to your king: it cannot take the f6-knight for now, and …Qxe5+ is threatened.', [
                                    m(
                                      'Qe2',
                                      'good',
                                      'Block the e-file with the queen: the pin is gone, and the defended e5-pawn attacks the f6-knight again.',
                                      [
                                        m('Nd5', 'good', 'The f6-knight jumps to d5: it was attacked, and d5 is its only good square.', [
                                          m(
                                            'c4',
                                            'good',
                                            'Chase the d5-knight with tempo and take more space. Next: Nd2 or b3, then the c1-bishop to b2 and castling, keeping the e5-pawn as a wedge.',
                                            [],
                                            {
                                              goal: {
                                                kind: 'good-position',
                                                summary: 'More space, a strong e5-pawn and Black’s knight pushed back: a pleasant, balanced middlegame.',
                                              },
                                              annotation: { arrows: [{ from: 'c4', to: 'd5', color: 'green' }] },
                                            },
                                          ),
                                        ]),
                                      ],
                                      { annotation: { arrows: [{ from: 'e2', to: 'e5', color: 'blue' }] } },
                                    ),
                                  ]),
                                ],
                                { annotation: { arrows: [{ from: 'e5', to: 'f6', color: 'green' }] } },
                              ),
                            ]),
                          ],
                        ),
                      ]),

                      // ── Classical: 4…Bc5 ──────────────────────────────
                      m(
                        'Bc5',
                        'good',
                        'The Classical: the c5-bishop attacks your d4-knight and aims at your f2-pawn.',
                        [
                          m(
                            'Be3',
                            'good',
                            'Guard the d4-knight a second time with the bishop. If Black trades on d4, you recapture and keep a firm grip on the centre.',
                            [
                              m('Qf6', 'good', 'Black adds a third attacker on d4 and eyes f2 along the f-file.', [
                                m(
                                  'c3',
                                  'good',
                                  'Support the d4-knight with a pawn as well. Now it is defended by the e3-bishop, the d1-queen and the c3-pawn.',
                                  [
                                    m('Nge7', 'good', 'Black develops the g8-knight to e7, keeping the f-file open for the queen.', [
                                      m(
                                        'Bc4',
                                        'good',
                                        'Develop the last minor piece and point it at f7. If …Ne5 hits it, retreat to b3. Then castle, play Nd2 and push the f-pawn.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'good-position',
                                            summary: 'The d4-knight is rock solid and f2 is safe: a sound, balanced middlegame.',
                                          },
                                          annotation: { arrows: [{ from: 'c4', to: 'f7', color: 'blue' }] },
                                        },
                                      ),
                                    ]),
                                  ],
                                  { annotation: { arrows: [{ from: 'c3', to: 'd4', color: 'green' }] } },
                                ),
                              ]),
                            ],
                            { annotation: { arrows: [{ from: 'e3', to: 'd4', color: 'green' }] } },
                          ),
                        ],
                        { lineName: 'Classical: 4…Bc5', annotation: { arrows: [{ from: 'c5', to: 'f2', color: 'red' }] } },
                      ),

                      // ── Steinitz: 4…Qh4 ───────────────────────────────
                      m(
                        'Qh4',
                        'good',
                        'The Steinitz: an early queen sortie that attacks your e4-pawn. It grabs material but costs Black time.',
                        [
                          m('Nc3', 'good', 'Defend the e4-pawn by developing a piece. Every tempo the queen spends, you spend on development.', [
                            m('Bb4', 'good', 'Black pins your c3-knight, so it no longer guards e4.', [
                              m(
                                'Be2',
                                'good',
                                'Develop and get ready to castle. You let the e4-pawn go: in return the queen on e4 will become a target.',
                                [
                                  m('Qxe4', 'good', 'Black takes the pawn.', [
                                    m(
                                      'Nb5',
                                      'good',
                                      'The knight jumps out with a threat: Nxc7+ forks the king and the a8-rook.',
                                      [
                                        m('Bxc3+', 'good', 'Black gives up the bishop pair to remove the c3-knight first.', [
                                          m(
                                            'bxc3',
                                            'good',
                                            'Recapture: Nxc7+ is still threatened, so Black’s king should step to d8 and lose castling. Next: castle and bring the f1-rook to e1.',
                                            [],
                                            {
                                              goal: {
                                                kind: 'better-position',
                                                summary: 'The bishop pair and a big lead in development against a king stuck in the centre.',
                                              },
                                              annotation: {
                                                arrows: [{ from: 'b5', to: 'c7', color: 'red' }],
                                                highlights: [{ square: 'e8', color: 'red' }],
                                              },
                                            },
                                          ),
                                        ]),

                                        // Trap: grabbing a second pawn
                                        m(
                                          'Qxg2',
                                          'mistake',
                                          'Greedy: the queen grabs the g2-pawn and hits your h1-rook, but Black ignores your threat of Nxc7+.',
                                          [
                                            m(
                                              'Bf3',
                                              'punish',
                                              'Attack the g2-queen with the bishop. The queen must leave g2 (taking the h1-rook only gives the queen for a rook), and then Nxc7+ forks the king and the a8-rook.',
                                              [],
                                              {
                                                goal: {
                                                  kind: 'better-position',
                                                  summary: 'Nxc7+ forks the king and the a8-rook, and Black’s king is stuck in the centre: worth far more than two pawns.',
                                                },
                                                annotation: {
                                                  arrows: [
                                                    { from: 'f3', to: 'g2', color: 'green' },
                                                    { from: 'b5', to: 'c7', color: 'green' },
                                                  ],
                                                },
                                              },
                                            ),
                                          ],
                                          { lineName: 'Steinitz: 7…Qxg2?', annotation: { highlights: [{ square: 'c7', color: 'red' }] } },
                                        ),
                                      ],
                                      { annotation: { arrows: [{ from: 'b5', to: 'c7', color: 'red' }] } },
                                    ),
                                  ]),
                                ],
                              ),
                            ]),
                          ]),
                        ],
                        { lineName: 'Steinitz: 4…Qh4' },
                      ),

                      // ── Early …Nxd4 ───────────────────────────────────
                      m(
                        'Nxd4',
                        'neutral',
                        'A premature trade: it removes your d4-knight, but your queen recaptures and lands in the centre without losing time.',
                        [
                          m('Qxd4', 'good', 'Recapture with the queen. It stands in the centre, and no black minor piece can attack it at once.', [
                            m('Nf6', 'neutral', 'Natural development, but it lets your e-pawn gain time on the f6-knight.', [
                              m(
                                'e5',
                                'good',
                                'Push with tempo: the e5-pawn attacks the f6-knight, and the d4-queen guards the pawn.',
                                [
                                  m('c5', 'good', 'Black kicks your queen first, before saving the knight.', [
                                    m(
                                      'Qe3',
                                      'good',
                                      'Step back but keep guarding the e5-pawn. The f6-knight is still attacked, so Black has to spend another move on it.',
                                      [],
                                      {
                                        goal: {
                                          kind: 'better-position',
                                          summary: 'A space-gaining e5-pawn and a clear lead in development.',
                                        },
                                        annotation: { arrows: [{ from: 'e5', to: 'f6', color: 'green' }] },
                                      },
                                    ),
                                  ]),

                                  // Trap: the "pin" on the e-file
                                  m(
                                    'Qe7',
                                    'mistake',
                                    'A trick: the queen pins your e5-pawn to your king, so it cannot take the f6-knight for now. But the pin is easy to break.',
                                    [
                                      m(
                                        'Be3',
                                        'punish',
                                        'Block the e-file with the bishop. The e5-pawn is free again and threatens to take the f6-knight. Its best retreat is back to g8, and Black’s queen still blocks the f8-bishop.',
                                        [],
                                        {
                                          goal: {
                                            kind: 'better-position',
                                            summary: 'Black’s pieces are back on their first rank while yours are out: a winning lead in development.',
                                          },
                                          annotation: {
                                            arrows: [{ from: 'e5', to: 'f6', color: 'green' }],
                                            highlights: [{ square: 'e3', color: 'green' }],
                                          },
                                        },
                                      ),
                                    ],
                                    {
                                      lineName: 'Early …Nxd4: 6…Qe7?',
                                      annotation: { arrows: [{ from: 'e7', to: 'e1', color: 'red' }] },
                                    },
                                  ),
                                ],
                                { annotation: { arrows: [{ from: 'e5', to: 'f6', color: 'green' }] } },
                              ),
                            ]),
                          ]),
                        ],
                        { lineName: 'Early …Nxd4' },
                      ),
                    ],
                    { annotation: { highlights: [{ square: 'd4', color: 'green' }] } },
                  ),
                ]),
              ],
              {
                annotation: {
                  arrows: [
                    { from: 'd4', to: 'e5', color: 'green' },
                    { from: 'f3', to: 'e5', color: 'green' },
                  ],
                },
              },
            ),
          ]),
        ]),
      ]),
    ]),
  ],
};
