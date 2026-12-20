// PLACEHOLDER content — replaced by the Vienna content ticket.
import type { RepertoireTree } from '../tree';
import { m } from './author';

export const viennaPlays: RepertoireTree = {
  opening: 'vienna',
  role: 'plays',
  colour: 'white',
  intro: 'Vienna Gambit as White: 1.e4 e5 2.Nc3 and 3.f4, striking at e5 early.',
  mainLineName: 'Main line: 3…d5',
  root: [
    m('e4', 'good', 'Take the centre and open lines for the queen and bishop.', [
      m('e5', 'good', 'Black mirrors, claiming central space.', [
        m('Nc3', 'good', 'The Vienna: the knight guards e4 and keeps the f-pawn free to advance.', [
          m('Nf6', 'good', 'Black develops and eyes e4.', [
            m('f4', 'good', 'The gambit: attack e5 and open the f-file.', [
              m('d5', 'good', 'The principled reply — strike back in the centre.', [
                m('fxe5', 'good', 'Take on e5, gaining space and kicking the f6-knight next.', [
                  m('Nxe4', 'good', 'Black centralises the knight.', [
                    m('Nf3', 'good', 'Develop and guard e5; White has more space.', [
                      m('Nc5', 'neutral', 'The knight retreats, eyeing e6 and d3.', [
                        m('d4', 'good', 'Kick the knight and build a big centre.', [], {
                          goal: { kind: 'better-position', summary: 'Space advantage with the e5 pawn.' },
                        }),
                      ]),
                    ]),
                  ]),
                ], { annotation: { arrows: [{ from: 'e5', to: 'f6', color: 'green' }] } }),
              ]),
              m('exf4', 'good', 'Black grabs the pawn.', [
                m('e5', 'good', 'Kick the knight from f6 — it has no good squares.', [
                  m('Ng8', 'good', 'The knight retreats home.', [
                    m('Nf3', 'good', 'Develop, prevent …Qh4+ and plan d4 to regain f4.', [], {
                      goal: { kind: 'better-position', summary: 'Big lead in development.' },
                    }),
                  ]),
                ], { annotation: { highlights: [{ square: 'f6', color: 'red' }] } }),
              ], { lineName: '3…exf4' }),
            ], { annotation: { arrows: [{ from: 'f4', to: 'e5', color: 'green' }] } }),
          ]),
        ]),
      ]),
    ]),
  ],
};
