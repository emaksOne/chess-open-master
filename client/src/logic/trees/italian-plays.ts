// PLACEHOLDER content — replaced by the Italian content ticket.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const italianPlays: RepertoireTree = {
  opening: 'italian',
  role: 'plays',
  colour: 'white',
  intro: 'Italian Game as White: Bc4 aims at f7, then c3 and d4 build the centre.',
  mainLineName: 'Giuoco Piano: c3 + d4',
  root: [
    m('e4', 'good', 'Take the centre.', [
      m('e5', 'good', 'Black mirrors.', [
        m('Nf3', 'good', 'Develop with an attack on e5.', [
          m('Nc6', 'good', 'Black defends e5.', [
            m('Bc4', 'good', 'The Italian: the bishop eyes f7, Black’s weakest point.', [
              m('Bc5', 'good', 'Black mirrors with the bishop.', [
                m('c3', 'good', 'Prepare d4 to build a big centre.', [
                  m('Nf6', 'good', 'Black attacks e4.', [
                    m('d4', 'good', 'Strike in the centre with tempo on the c5-bishop.', [
                      m('Bb6', 'neutral', 'The bishop retreats, leaving e5 to fend for itself.', [
                        m('Nxe5', 'good', 'Take the centre pawn.', [], {
                          goal: { kind: 'better-position', summary: 'Strong pawn centre.' },
                        }),
                      ]),
                    ], { annotation: { arrows: [{ from: 'd4', to: 'c5', color: 'green' }] } }),
                  ]),
                ], { annotation: { arrows: [{ from: 'd2', to: 'd4', color: 'blue' }] } }),
              ]),
              m('Nd4', 'mistake', 'The Blackburne Shilling trick — it hopes for 4.Nxe5? Qg5!', [
                m('Nxd4', 'punish', 'Simply trade the knight off; no tricks for Black.', [
                  m('exd4', 'neutral', 'Black recaptures with a doubled-looking pawn.', [
                    m('O-O', 'good', 'Castle — White is ahead in development.', [], {
                      goal: { kind: 'better-position', summary: 'Lead in development.' },
                    }),
                  ]),
                ]),
              ], { lineName: 'Blackburne Shilling', annotation: { highlights: [{ square: 'e5', color: 'red' }] } }),
            ], { annotation: { arrows: [{ from: 'c4', to: 'f7', color: 'green' }] } }),
          ]),
        ]),
      ]),
    ]),
  ],
};
