// PLACEHOLDER content — replaced by the Vienna content ticket.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const viennaFaces: RepertoireTree = {
  opening: 'vienna',
  role: 'faces',
  colour: 'black',
  intro: 'Facing the Vienna Gambit as Black: meet 3.f4 with the central counter 3…d5!',
  mainLineName: 'Main line: 3…d5!',
  root: [
    m('e4', 'good', 'White takes the centre.', [
      m('e5', 'good', 'Claim your share of the centre.', [
        m('Nc3', 'good', 'The Vienna.', [
          m('Nf6', 'good', 'Develop and pressure e4.', [
            m('f4', 'good', 'The Vienna Gambit, attacking e5.', [
              m('d5', 'good', 'Strike back in the centre instead of passively defending.', [
                m('fxe5', 'good', 'White takes on e5.', [
                  m('Nxe4', 'good', 'The knight jumps into e4 with an active, comfortable game.', [], {
                    goal: { kind: 'better-position', summary: 'Active knight on e4, easy development.' },
                  }),
                ]),
                m('exd5', 'mistake', 'Natural but wrong: it lets Black gain space with tempo.', [
                  m('e4', 'punish', 'Push past! The pawn cramps White and blunts the Nc3.', [
                    m('Qe2', 'neutral', 'White attacks the e4 pawn.', [
                      m('Bb4', 'punish', 'Pin the knight — e4 is defended indirectly and Black develops fast.', [], {
                        goal: { kind: 'better-position', summary: 'Space and a big lead in development.' },
                        annotation: { arrows: [{ from: 'b4', to: 'c3', color: 'green' }] },
                      }),
                    ]),
                  ], { annotation: { highlights: [{ square: 'e4', color: 'green' }] } }),
                ], { lineName: 'Punishing 4.exd5?' }),
              ], { annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'green' }] } }),
            ]),
          ]),
        ]),
      ]),
    ]),
  ],
};
