import { describe, expect, it } from 'vitest';
import { FIXTURE } from './fixtures';
import { createNavigator } from './navigator';

describe('Learning navigator', () => {
  it('starts at the start position and steps forward along the main line', () => {
    let nav = createNavigator(FIXTURE);
    expect(nav.position.moveHistory).toEqual([]);
    expect(nav.canPrev).toBe(false);
    nav = nav.next().next().next();
    expect(nav.position.moveHistory).toEqual(['e4', 'e5', 'Nf3']);
    expect(nav.position.explanation).toBe('Explains Nf3');
  });

  it('steps back with prev and stops at the start', () => {
    const nav = createNavigator(FIXTURE).next().next().prev();
    expect(nav.position.moveHistory).toEqual(['e4']);
    expect(nav.prev().prev().position.moveHistory).toEqual([]);
  });

  it('does not move past a leaf', () => {
    const end = createNavigator(FIXTURE).toEnd();
    expect(end.position.moveHistory).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']);
    expect(end.canNext).toBe(false);
    expect(end.next().position.path).toEqual(end.position.path);
    expect(end.position.goal).toEqual({ kind: 'better-position', summary: 'Italian set-up' });
  });

  it('lists the available branches at a branching point, main continuation first', () => {
    const nav = createNavigator(FIXTURE).next().next().next();
    expect(nav.branches).toEqual([
      { index: 0, san: 'Nc6', label: 'good', lineName: undefined },
      { index: 1, san: 'd6', label: 'neutral', lineName: 'Philidor' },
      { index: 2, san: 'f6', label: 'mistake', lineName: 'Damiano' },
    ]);
    expect(nav.defaultBranch).toBe(0);
  });

  it('follows the chosen branch with next(branchIndex)', () => {
    const nav = createNavigator(FIXTURE).next().next().next().next(2);
    expect(nav.position.moveHistory).toEqual(['e4', 'e5', 'Nf3', 'f6']);
    expect(nav.position.label).toBe('mistake');
    expect(nav.toEnd().position.moveHistory).toEqual(['e4', 'e5', 'Nf3', 'f6', 'Nxe5']);
  });

  it('remembers the branch it came from when stepping back and forward again', () => {
    const inSideline = createNavigator(FIXTURE).next().next().next().next(1).next();
    const back = inSideline.toStart();
    expect(back.next().next().next().next().position.moveHistory).toEqual(['e4', 'e5', 'Nf3', 'd6']);
    expect(back.toEnd().position.moveHistory).toEqual(['e4', 'e5', 'Nf3', 'd6', 'd4']);
  });

  it('jumps to any node path (e.g. a click in the move tree)', () => {
    const nav = createNavigator(FIXTURE).jumpTo([0, 1]);
    expect(nav.position.moveHistory).toEqual(['e4', 'c5']);
    expect(nav.position.label).toBe('alternative');
    expect(nav.next().position.moveHistory).toEqual(['e4', 'c5', 'Nf3']);
  });

  it('throws when jumping to a path outside the tree', () => {
    expect(() => createNavigator(FIXTURE).jumpTo([3])).toThrow();
  });

  it('jumpToLine goes to the start with the line as its trail, so stepping follows that line', () => {
    const nav = createNavigator(FIXTURE).jumpToLine('damiano');
    expect(nav.position.moveHistory).toEqual([]);
    expect(nav.toEnd().position.moveHistory).toEqual(['e4', 'e5', 'Nf3', 'f6', 'Nxe5']);
    expect(nav.next().next().next().defaultBranch).toBe(2);
  });

  it('can be created already opened on a line', () => {
    const nav = createNavigator(FIXTURE, { lineId: 'sicilian' });
    expect(nav.lineId).toBe('sicilian');
    expect(nav.toEnd().position.moveHistory).toEqual(['e4', 'c5', 'Nf3']);
  });

  it('reports which line the cursor is on', () => {
    expect(createNavigator(FIXTURE).toEnd().lineId).toBe('main-line');
    expect(createNavigator(FIXTURE).jumpTo([0, 0, 0, 1]).lineId).toBe('philidor');
  });

  it('throws on an unknown line id', () => {
    expect(() => createNavigator(FIXTURE).jumpToLine('nope')).toThrow(/nope/);
  });
});
