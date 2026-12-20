import { useEffect, useMemo, useRef, useState } from 'react';
import { Board } from '../board/Board';
import { useBoard } from '../board/BoardProvider';
import { createNavigator, type LearningNavigator } from '../logic/navigator';
import { formatMove, listLines, type GoalKind, type Label } from '../logic/tree';
import { getTree } from '../logic/trees';
import { MoveTree } from './MoveTree';
import type { TabProps } from './types';

const LABEL_TEXT: Record<Label, string> = {
  good: 'Good move',
  alternative: 'Good alternative',
  mistake: 'Mistake',
  punish: 'Punishing move',
  neutral: '',
};

const GOAL_TEXT: Record<GoalKind, string> = {
  mate: 'Checkmate',
  'win-queen': 'Win the queen',
  'win-rook': 'Win a rook',
  'win-material': 'Win material',
  'better-position': 'Better position',
};

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

/** Learning tab: step through the repertoire tree with explanations and annotations. */
export function LearningTab({ opening, role, colour, lineId }: TabProps) {
  const tree = getTree(opening, role);
  const lines = useMemo(() => listLines(tree), [tree]);
  const [nav, setNav] = useState<LearningNavigator>(() => createNavigator(tree, { lineId }));
  // Branch picked in the chooser (↑/↓); null = the navigator's default.
  const [choice, setChoice] = useState<number | null>(null);

  const { setPosition } = useBoard();
  const setPositionRef = useRef(setPosition);
  setPositionRef.current = setPosition;
  useEffect(() => {
    const { fen, moveHistory, annotation } = nav.position;
    setPositionRef.current(fen, moveHistory, annotation);
  }, [nav]);

  const go = (update: (n: LearningNavigator) => LearningNavigator) => {
    setNav(update);
    setChoice(null);
  };
  const selected = choice ?? nav.defaultBranch;
  const stepForward = () => go((n) => n.next(selected ?? undefined));

  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  keyHandler.current = (e) => {
    if (isTyping(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
    const actions: Record<string, () => void> = {
      ArrowRight: stepForward,
      ArrowLeft: () => go((n) => n.prev()),
      Home: () => go((n) => n.toStart()),
      End: () => go((n) => n.toEnd()),
      ArrowDown: () => nav.branches.length > 1 && setChoice(((selected ?? 0) + 1) % nav.branches.length),
      ArrowUp: () =>
        nav.branches.length > 1 && setChoice(((selected ?? 0) - 1 + nav.branches.length) % nav.branches.length),
    };
    const action = actions[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  };
  useEffect(() => {
    const listener = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const { position, branches } = nav;
  const ply = nav.path.length - 1;
  const atLeaf = !nav.canNext;

  return (
    <div className="tab-layout">
      <div className="learning-main">
        <Board orientation={colour} />
        <div className="nav-controls">
          <button type="button" title="Start (Home)" disabled={!nav.canPrev} onClick={() => go((n) => n.toStart())}>
            ⏮
          </button>
          <button type="button" title="Back (←)" disabled={!nav.canPrev} onClick={() => go((n) => n.prev())}>
            ◀
          </button>
          <button type="button" title="Forward (→)" disabled={!nav.canNext} onClick={stepForward}>
            ▶
          </button>
          <button type="button" title="End (End)" disabled={!nav.canNext} onClick={() => go((n) => n.toEnd())}>
            ⏭
          </button>
        </div>

        {branches.length > 1 && (
          <div className="branch-chooser">
            <span className="branch-prompt">Choose a continuation (↑/↓, then ▶):</span>
            {branches.map((b) => (
              <button
                key={b.index}
                type="button"
                className={`branch label-${b.label}${b.index === selected ? ' selected' : ''}`}
                onClick={() => go((n) => n.next(b.index))}
              >
                {formatMove(nav.path.length, b.san)}
                {b.lineName && <span className="branch-name"> — {b.lineName}</span>}
              </button>
            ))}
          </div>
        )}

        <section className="explanation">
          {position.node && (
            <h3 className={`label-${position.label}`}>
              {formatMove(ply, position.node.san)}
              {position.label && LABEL_TEXT[position.label] && (
                <span className="label-text"> · {LABEL_TEXT[position.label]}</span>
              )}
            </h3>
          )}
          <p>{position.explanation}</p>
          {atLeaf && position.goal && (
            <div className="goal">
              <strong>Goal reached: {GOAL_TEXT[position.goal.kind]}.</strong> {position.goal.summary}
            </div>
          )}
        </section>
      </div>

      <aside className="tab-side learning-side">
        <label className="line-select">
          Line{' '}
          <select value={nav.lineId} onChange={(e) => go((n) => n.jumpToLine(e.target.value))}>
            {lines.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <MoveTree tree={tree} current={nav.path} trail={nav.trail} onSelect={(p) => go((n) => n.jumpTo(p))} />
      </aside>
    </div>
  );
}
