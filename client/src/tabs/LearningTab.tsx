import { useEffect, useMemo, useRef, useState } from 'react';
import { Board } from '../board/Board';
import { useBoard } from '../board/BoardProvider';
import { createNavigator, type LearningNavigator } from '../logic/navigator';
import type { MentionContext } from '../logic/notation';
import { findLine, resolvePath } from '../logic/tree';
import { getTree } from '../logic/trees';
import { GOAL_TEXT, LABEL_TEXT } from './labels';
import { PlyMove, RichText } from '../notation/Notation';
import { LineList } from './LineList';
import { MoveLegend } from './MoveLegend';
import type { TabProps } from './types';

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

/** Learning tab: step through the repertoire tree with explanations and annotations. */
export function LearningTab({ opening, role, colour, lineId }: TabProps) {
  const tree = getTree(opening, role);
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
  // Piece mentions take their colour from this position, then from the line's end.
  const finalFen = useMemo(() => resolvePath(tree, findLine(tree, nav.lineId).path).fen, [tree, nav.lineId]);
  const context: MentionContext = { fen: position.fen, finalFen, student: colour };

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
                <PlyMove ply={nav.path.length} san={b.san} label={b.label} />
                {b.lineName && (
                  <span className="branch-name">
                    {' — '}
                    <RichText text={b.lineName} context={context} />
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        <section className="explanation">
          {position.node && (
            <h3 className={`label-${position.label}`}>
              <PlyMove ply={ply} san={position.node.san} label={position.label} />
              {position.label && LABEL_TEXT[position.label] && (
                <span className="label-text"> · {LABEL_TEXT[position.label]}</span>
              )}
            </h3>
          )}
          <p>
            <RichText text={position.explanation} context={context} interactive />
          </p>
          {atLeaf && position.goal && (
            <div className="goal">
              <strong>Goal reached: {GOAL_TEXT[position.goal.kind]}.</strong> <RichText text={position.goal.summary} context={context} />
            </div>
          )}
        </section>
      </div>

      <aside className="tab-side learning-side">
        <MoveLegend />
        <LineList
          tree={tree}
          student={colour}
          lineId={nav.lineId}
          current={nav.path}
          onSelectLine={(id) => go((n) => n.jumpToLine(id))}
          onSelectMove={(p) => go((n) => n.jumpTo(p))}
        />
      </aside>
    </div>
  );
}
