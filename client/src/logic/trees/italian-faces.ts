// PLACEHOLDER content — replaced by the Italian content ticket.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const italianFaces: RepertoireTree = {
  opening: 'italian',
  role: 'faces',
  colour: 'black',
  intro: 'Facing the Italian as Black: solid development, and a trick if White gets greedy.',
  mainLineName: 'Giuoco Pianissimo',
  root: [
    m('e4', 'good', 'White takes the centre.', [
      m('e5', 'good', 'Claim the centre.', [
        m('Nf3', 'good', 'White attacks e5.', [
          m('Nc6', 'good', 'Defend e5 and develop.', [
            m('Bc4', 'good', 'The Italian.', [
              m('Bc5', 'good', 'Mirror: the bishop eyes f2.', [
                m('c3', 'good', 'White prepares d4.', [
                  m('Nf6', 'good', 'Develop and attack e4.', [
                    m('d3', 'good', 'The slow Pianissimo.', [
                      m('d6', 'good', 'Solid: support e5 and open the c8-bishop.', [
                        m('Bd5', 'neutral', 'White centralises the bishop.', [
                          m('Nxd5', 'good', 'Trade it off and take the bishop pair.', [], {
                            goal: { kind: 'better-position', summary: 'The bishop pair and a solid centre.' },
                          }),
                        ]),
                      ]),
                    ]),
                  ]),
                ]),
              ], { annotation: { arrows: [{ from: 'c5', to: 'f2', color: 'green' }] } }),
              m('Nd4', 'neutral', 'The Blackburne Shilling — a trap for a greedy opponent.', [
                m('Nxe5', 'mistake', 'Greedy! White grabs e5 but walks into a mating attack.', [
                  m('Qg5', 'punish', 'Attack the knight and g2 at once.', [
                    m('Nxf7', 'mistake', 'White forks queen and rook — but it is too slow.', [
                      m('Qxg2', 'punish', 'Take g2 and attack the rook.', [
                        m('Rf1', 'neutral', 'The rook escapes.', [
                          m('Qxe4+', 'punish', 'Check, and the e-file opens.', [
                            m('Be2', 'neutral', 'The only block.', [
                              m('Nf3#', 'punish', 'Smothered mate — the e2-bishop is pinned.', [], {
                                goal: { kind: 'mate', summary: 'Mate with Nf3#.' },
                                annotation: { highlights: [{ square: 'e1', color: 'red' }] },
                              }),
                            ]),
                          ]),
                        ]),
                      ]),
                    ]),
                  ], { annotation: { arrows: [{ from: 'g5', to: 'g2', color: 'red' }] } }),
                ]),
              ], { lineName: 'Blackburne Shilling trap' }),
            ]),
          ]),
        ]),
      ]),
    ]),
  ],
};
