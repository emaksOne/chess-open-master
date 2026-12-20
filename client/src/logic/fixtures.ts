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
  colour: 'white',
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
