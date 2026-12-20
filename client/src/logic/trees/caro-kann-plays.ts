// PLACEHOLDER content — replaced by the Caro-Kann content ticket.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const caroKannPlays: RepertoireTree = {
  opening: 'caro-kann',
  role: 'plays',
  colour: 'black',
  intro: 'Caro-Kann as Black: 1…c6 prepares …d5 with a rock-solid pawn chain.',
  mainLineName: 'Advance: 3.e5 Bf5',
  root: [
    m('e4', 'good', 'White takes the centre.', [
      m('c6', 'good', 'Prepare …d5 while keeping the light-squared bishop free.', [
        m('d4', 'good', 'White builds a full centre.', [
          m('d5', 'good', 'Challenge e4 immediately.', [
            m('e5', 'good', 'The Advance Variation: White gains space.', [
              m('Bf5', 'good', 'Develop the bishop outside the pawn chain before …e6.', [
                m('Nf3', 'good', 'White develops calmly.', [
                  m('e6', 'good', 'Solid: the chain is complete and the bishop is already out.', [], {
                    goal: { kind: 'better-position', summary: 'Solid position with no bad bishop.' },
                  }),
                ]),
              ], { annotation: { arrows: [{ from: 'c8', to: 'f5', color: 'green' }] } }),
            ]),
            m('Nc3', 'good', 'The Classical: White defends e4 with the knight.', [
              m('dxe4', 'good', 'Release the tension.', [
                m('Nxe4', 'good', 'White recaptures.', [
                  m('Bf5', 'good', 'Develop with tempo on the e4-knight.', [
                    m('Ng3', 'good', 'The knight retreats, hitting the bishop.', [
                      m('Bg6', 'good', 'Keep the bishop on the long diagonal.', [], {
                        goal: { kind: 'better-position', summary: 'Harmonious, solid development.' },
                      }),
                    ]),
                  ], { annotation: { arrows: [{ from: 'f5', to: 'e4', color: 'green' }] } }),
                ]),
              ]),
            ], { lineName: 'Classical: 4…Bf5' }),
          ], { annotation: { arrows: [{ from: 'd5', to: 'e4', color: 'green' }] } }),
        ]),
      ]),
    ]),
  ],
};
