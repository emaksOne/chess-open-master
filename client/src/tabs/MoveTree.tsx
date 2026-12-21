import type { ReactNode } from 'react';
import type { RepertoireTree, TreeNode } from '../logic/tree';
import { PlyMove, RichText } from '../notation/Notation';

type Props = {
  tree: RepertoireTree;
  current: readonly number[];
  trail: readonly number[];
  onSelect: (path: number[]) => void;
};

const startsWith = (path: readonly number[], prefix: readonly number[]) =>
  prefix.length <= path.length && prefix.every((v, i) => path[i] === v);
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && startsWith(a, b);

/**
 * Clickable, colour-coded move tree. The main continuation runs inline; side
 * branches are indented blocks under the move they branch from.
 */
export function MoveTree({ tree, current, trail, onSelect }: Props) {
  const moveButton = (node: TreeNode, path: number[], forceNumber: boolean) => {
    const ply = path.length - 1;
    const classes = ['move', `label-${node.label}`];
    if (same(path, current)) classes.push('current');
    else if (startsWith(trail, path)) classes.push('on-trail');
    return (
      <button
        key={`m${path.join('.')}`}
        type="button"
        className={classes.join(' ')}
        title={node.lineName}
        onClick={() => onSelect(path)}
        ref={same(path, current) ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
      >
        <PlyMove ply={ply} san={node.san} label={node.label} numbered={ply % 2 === 0 || forceNumber} />
      </button>
    );
  };

  /** Renders a run of moves starting with `nodes[first]` at `parent`. */
  const renderLine = (nodes: TreeNode[], parent: number[], first: number, forceNumber: boolean): ReactNode[] => {
    const out: ReactNode[] = [];
    let siblings = nodes;
    let at = parent;
    let index = first;
    let numbered = forceNumber;
    for (;;) {
      const node = siblings[index];
      const path = [...at, index];
      out.push(moveButton(node, path, numbered));
      numbered = false;
      // Alternatives to this move (only from the main entry of a sibling group).
      if (index === 0 && siblings.length > 1) {
        for (let i = 1; i < siblings.length; i++) {
          const alt = siblings[i];
          out.push(
            <div key={`v${[...at, i].join('.')}`} className="variation">
              {alt.lineName && <span className="line-name">
                  <RichText text={alt.lineName} />
                </span>}
              {renderLine(siblings, at, i, true)}
            </div>,
          );
        }
        numbered = true;
      }
      if (node.children.length === 0) break;
      siblings = node.children;
      at = path;
      index = 0;
    }
    return out;
  };

  return <div className="move-tree">{tree.root.length > 0 && renderLine(tree.root, [], 0, true)}</div>;
}
