/** Small authoring helper for tree data files. */
import type { Label, TreeNode } from '../tree';

type Extra = Omit<TreeNode, 'san' | 'label' | 'explanation' | 'children'>;

/** A node: `m('e4', 'good', 'Why…', [children], { annotation, goal, lineName })`. */
export function m(san: string, label: Label, explanation: string, children: TreeNode[] = [], extra: Extra = {}): TreeNode {
  return { san, label, explanation, children, ...extra };
}
