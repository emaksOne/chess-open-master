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
                  m('Nxe4', 'good', 'The knight jumps into e4 with an active, comfortable game.', [
                    m('Qe2', 'neutral', 'White attacks the e4-knight with the queen.', [
                      m('Nc6', 'good', 'Develop and hit e5; the knight on e4 is safe for now.', [], {
                        goal: { kind: 'better-position', summary: 'Active knight on e4, easy development.' },
                      }),
                    ]),
                  ]),
                ]),
                m('exd5', 'neutral', 'White takes on d5 instead.', [
                  m('e4', 'good', 'Push past! The pawn cramps White and blunts the Nc3.', [
                    m('Nxe4', 'mistake', 'Greedy: White grabs the e4 pawn, but the knight is loose.', [
                      m('Nxe4', 'punish', 'Take the knight — White gets only two pawns for a piece.', [], {
                        goal: { kind: 'win-material', summary: 'A piece for two pawns.' },
                        annotation: { highlights: [{ square: 'e4', color: 'green' }] },
                      }),
                    ]),
                  ], { annotation: { highlights: [{ square: 'e4', color: 'green' }] } }),
                ], { lineName: 'Punishing 5.Nxe4?' }),
              ], { annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'green' }] } }),
            ]),
          ]),
        ]),
      ]),
    ]),
  ],
};
