import { describe, expect, it } from 'vitest';
import { OPENINGS, ROLES, selectionKey } from '../openings';
import { childrenAt, listLines, resolvePath, type NodePath, type RepertoireTree } from '../tree';
import { allTrees, getTree } from './index';

function allPaths(tree: RepertoireTree, path: number[] = []): NodePath[] {
  return childrenAt(tree, path).flatMap((_, i) => [[...path, i], ...allPaths(tree, [...path, i])]);
}

describe('trees registry', () => {
  it('has one tree for every (Opening, Role)', () => {
    for (const o of OPENINGS) {
      for (const r of ROLES) {
        const tree = getTree(o.id, r.id);
        expect([tree.opening, tree.role]).toEqual([o.id, r.id]);
      }
    }
    expect(allTrees()).toHaveLength(OPENINGS.length * ROLES.length);
  });

  describe.each(allTrees().map((t) => [selectionKey(t.opening, t.role), t] as const))('%s', (_, tree) => {
    it('resolves every node to a legal position', () => {
      for (const path of allPaths(tree)) expect(() => resolvePath(tree, path)).not.toThrow();
    });

    it('has uniquely-named lines that each end in a goal', () => {
      const lines = listLines(tree);
      expect(lines.length).toBeGreaterThanOrEqual(2);
      expect(new Set(lines.map((l) => l.id)).size).toBe(lines.length);
      for (const l of lines) expect(l.goal, l.id).toBeDefined();
    });
  });
});
