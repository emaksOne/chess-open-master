import { describe, expect, it } from 'vitest';
import { hintPosition } from '../hoverHints';
import { colourFor, selectionKey } from '../openings';
import { hintSegments } from '../textHints';
import type { RepertoireTree, TreeNode } from '../tree';
import { allTrees } from './index';

/**
 * References that rightly show nothing: moves played earlier, prevented or only
 * planned, and pieces that do not exist yet. [wording, start of the explanation].
 */
const NO_HINT: [string, string][] = [
  ['…Qh4+', 'Develop and add a second attacker on e5.'], // prevented: the f6-knight blocks the queen
  ['pawn', 'Sidestep: the knight defends e5'], // the gambit pawn White has not offered yet
  ['…e6', 'A natural-looking hit on the f5-bishop'], // played two moves ago
  ['…Bb4+', 'Do NOT grab the d5-pawn'], // after the trap's exchanges, not from this position
  ['…d4', 'The Albin Countergambit'], // a plan for after 3.dxe5
];

/** Every explanation of `tree` with the position it explains. */
function explanations(tree: RepertoireTree) {
  const out: { moves: string[]; text: string }[] = [];
  const walk = (nodes: TreeNode[], moves: string[]) => {
    for (const node of nodes) {
      out.push({ moves: [...moves, node.san], text: node.explanation });
      walk(node.children, [...moves, node.san]);
    }
  };
  walk(tree.root, []);
  return out;
}

describe.each(allTrees().map((t) => [selectionKey(t.opening, t.role), t] as const))('%s explanations', (_, tree) => {
  it('show every piece, square, line and move they name on the board', () => {
    const student = colourFor(tree.opening, tree.role);
    const missing: string[] = [];
    for (const { moves, text } of explanations(tree)) {
      const position = hintPosition(moves);
      for (const segment of hintSegments(text, { fen: position.fen, student }, position)) {
        if (segment.kind === 'text' || segment.hint) continue;
        const wording = segment.kind === 'move' ? `${segment.move.prefix ?? ''}${segment.move.san}` : segment.text;
        if (!NO_HINT.some(([word, start]) => word === wording && text.startsWith(start))) {
          missing.push(`${moves.join(' ')}: "${wording}" in "${text}"`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
