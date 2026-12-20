// PLACEHOLDER content — replaced by the Caro-Kann content ticket.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const caroKannFaces: RepertoireTree = {
  opening: 'caro-kann',
  role: 'faces',
  colour: 'white',
  intro: 'Facing the Caro-Kann as White: grab space and watch for the Nd6# trick.',
  mainLineName: 'Advance: Short system',
  root: [
    m('e4', 'good', 'Take the centre.', [
      m('c6', 'good', 'The Caro-Kann.', [
        m('d4', 'good', 'Build the ideal centre.', [
          m('d5', 'good', 'Black challenges e4.', [
            m('e5', 'good', 'Advance: gain space and cramp Black’s kingside.', [
              m('Bf5', 'good', 'Black develops the bishop first.', [
                m('Nf3', 'good', 'Short system: simple development.', [
                  m('e6', 'good', 'Black completes the chain.', [
                    m('Be2', 'good', 'Calm development; castle next and expand with c4 or c3.', [
                      m('b5', 'neutral', 'Black grabs queenside space.', [
                        m('a4', 'good', 'Hit the b5 pawn at once and open the a-file.', [], {
                          goal: { kind: 'better-position', summary: 'Space advantage, easy development.' },
                        }),
                      ]),
                    ]),
                  ]),
                ]),
              ]),
            ], { annotation: { arrows: [{ from: 'e4', to: 'e5', color: 'green' }] } }),
            m('Nc3', 'good', 'Classical set-up: defend e4 with the knight.', [
              m('dxe4', 'good', 'Black takes.', [
                m('Nxe4', 'good', 'Recapture with a centralised knight.', [
                  m('Nd7', 'good', 'Black prepares …Ngf6.', [
                    m('Qe2', 'good', 'Set the trap: the queen lines up on the e-file against e7.', [
                      m('Ngf6', 'mistake', 'Natural, but it allows a smothered mate.', [
                        m('Nd6#', 'punish', 'Smothered mate! The e7 pawn is pinned by the queen.', [], {
                          goal: { kind: 'mate', summary: 'Smothered mate on d6.' },
                          annotation: {
                            arrows: [{ from: 'e2', to: 'e8', color: 'red' }],
                            highlights: [{ square: 'e8', color: 'red' }],
                          },
                        }),
                      ]),
                    ], { annotation: { arrows: [{ from: 'e2', to: 'e7', color: 'blue' }] } }),
                  ]),
                ]),
              ]),
            ], { lineName: 'Trap: 5…Ngf6?? Nd6#' }),
          ]),
        ]),
      ]),
    ]),
  ],
};
