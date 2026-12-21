/** Small hand-written trees for logic tests. Not real repertoire content. */
import type { RepertoireTree, TreeNode } from './tree';

const n = (san: string, children: TreeNode[] = [], extra: Partial<TreeNode> = {}): TreeNode => ({
  san,
  label: 'good',
  explanation: `Explains ${san}`,
  children,
  ...extra,
});

/**
 * 1.e4 e5 2.Nf3 (main: 2...Nc6 3.Bc4 — goal) (2...d6 "Philidor" 3.d4) (2...f6? "Damiano" 3.Nxe5! — goal)
 *        (1...c5 "Sicilian" 2.Nf3)
 */
export const FIXTURE: RepertoireTree = {
  opening: 'italian',
  role: 'plays',
  intro: 'Fixture intro',
  root: [
    n('e4', [
      n('e5', [
        n(
          'Nf3',
          [
            n('Nc6', [n('Bc4', [], { goal: { kind: 'better-position', summary: 'Italian set-up' } })]),
            n('d6', [n('d4', [], { goal: { kind: 'better-position', summary: 'Centre' } })], {
              lineName: 'Philidor',
              label: 'neutral',
            }),
            n('f6', [n('Nxe5', [], { label: 'punish', goal: { kind: 'win-material', summary: 'Pawn up' } })], {
              lineName: 'Damiano',
              label: 'mistake',
            }),
          ],
          { annotation: { arrows: [{ from: 'g1', to: 'f3', color: 'green' }] } },
        ),
      ]),
      n('c5', [n('Nf3')], { lineName: 'Sicilian', label: 'alternative' }),
    ]),
  ],
};

/**
 * Drill fixture, user is White:
 * 1.e4 e5 2.Nf3 (main: 2...Nc6 3.Bc4 — goal) (2...f6? "Damiano" 3.Nxe5! — goal)
 *         (2.Qh5? mistake 2...Nc6 — refutation, not drillable) (2.Bc4 alternative 2...Nf6 3.d3 — goal)
 * (1.d4 alternative "Queen's pawn" 1...d5 2.c4 — goal)
 */
export const DRILL_WHITE: RepertoireTree = {
  opening: 'italian',
  role: 'plays',
  root: [
    n('e4', [
      n('e5', [
        n('Nf3', [
          n('Nc6', [n('Bc4', [], { goal: { kind: 'better-position', summary: 'Italian set-up' } })]),
          n('f6', [n('Nxe5', [], { label: 'punish', goal: { kind: 'win-material', summary: 'Pawn up' } })], {
            lineName: 'Damiano',
            label: 'mistake',
          }),
        ]),
        n('Qh5', [n('Nc6', [], { goal: { kind: 'better-position', summary: 'Black develops with tempo' } })], {
          lineName: 'Early queen',
          label: 'mistake',
          explanation: 'Too early: the queen gets chased.',
        }),
        n('Bc4', [n('Nf6', [n('d3', [], { goal: { kind: 'better-position', summary: 'Quiet Italian' } })])], {
          lineName: 'Bishop first',
          label: 'alternative',
        }),
      ]),
    ]),
    n('d4', [n('d5', [n('c4', [], { goal: { kind: 'better-position', summary: "Queen's Gambit" } })])], {
      lineName: "Queen's pawn",
      label: 'alternative',
    }),
  ],
};

/** Drill fixture, user is Black: 1.e4 c6 2.d4 d5 (goal) | 1.d4 d5 2.c4 e6 (goal) */
export const DRILL_BLACK: RepertoireTree = {
  opening: 'caro-kann',
  role: 'plays',
  root: [
    n('e4', [n('c6', [n('d4', [n('d5', [], { goal: { kind: 'better-position', summary: 'Caro-Kann centre' } })])])]),
    n('d4', [n('d5', [n('c4', [n('e6', [], { goal: { kind: 'better-position', summary: 'Solid' } })])])], {
      lineName: 'Queen pawn',
    }),
  ],
};

/**
 * Nested branches: 1.e4 e5 2.Nf3 Nc6 (main) | (2.Bc4 "Bishop" 2...Nf6) | (2.Bc4 2...Bc5 "Classical" — branch of Bishop)
 */
export const NESTED: RepertoireTree = {
  opening: 'italian',
  role: 'plays',
  root: [
    n('e4', [
      n('e5', [
        n('Nf3', [n('Nc6')]),
        n('Bc4', [n('Nf6'), n('Bc5', [], { lineName: 'Classical' })], { lineName: 'Bishop' }),
      ]),
    ]),
  ],
};
