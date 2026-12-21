import { Fragment, useMemo } from 'react';
import { movePrefix, type MentionContext } from '../logic/notation';
import type { Colour } from '../logic/openings';
import { lineHasTrap, lineView, listLines, resolvePath, type LineCell, type RepertoireTree } from '../logic/tree';
import { PlyMove, RichText } from '../notation/Notation';
import { GOAL_TEXT } from './labels';

type Props = {
  tree: RepertoireTree;
  /** The student's colour (owner of "your" pieces in names and goals). */
  student: Colour;
  /** The navigator's current line: its card is the open one. */
  lineId: string;
  current: readonly number[];
  onSelectLine: (lineId: string) => void;
  onSelectMove: (path: number[]) => void;
};

/** One card per Line in tree order; the current line's card is open with its move table. */
export function LineList({ tree, student, lineId, current, onSelectLine, onSelectMove }: Props) {
  const lines = useMemo(() => listLines(tree), [tree]);
  // Closed cards only need the trap badge; only the open card builds its move table.
  const traps = useMemo(() => new Map(lines.map((l) => [l.id, lineHasTrap(tree, l.path)])), [tree, lines]);
  // A card's name and goal speak of the line's final position.
  const contexts = useMemo(
    () =>
      new Map<string, MentionContext>(
        lines.map((l) => {
          const fen = resolvePath(tree, l.path).fen;
          return [l.id, { fen, finalFen: fen, student }];
        }),
      ),
    [tree, lines, student],
  );
  const openView = useMemo(
    () => (lines.some((l) => l.id === lineId) ? lineView(tree, lineId, current) : null),
    [tree, lines, lineId, current],
  );

  const cell = (c: LineCell | undefined) => {
    if (!c) return <td className="line-cell empty" />;
    const classes = ['line-move'];
    if (c.shared) classes.push('shared');
    if (c.current) classes.push('current');
    return (
      <td className="line-cell">
        <button
          type="button"
          className={classes.join(' ')}
          onClick={() => onSelectMove(c.path)}
          ref={c.current ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
        >
          <PlyMove ply={c.path.length - 1} san={c.san} label={c.label} numbered={false} />
        </button>
      </td>
    );
  };

  return (
    <div className="line-list">
      {lines.map((line) => {
        const open = line.id === lineId;
        const context = contexts.get(line.id);
        return (
          <section key={line.id} className={`line-card${open ? ' open' : ''}`}>
            <button
              type="button"
              className="line-card-header"
              aria-expanded={open}
              // Only a closed card jumps; the open one is already the current line.
              onClick={open ? undefined : () => onSelectLine(line.id)}
            >
              <span className="line-card-name">
                <RichText text={line.name} context={context} />
              </span>
              {traps.get(line.id) && <span className="trap-badge">trap</span>}
              {line.goal && (
                <span className="line-card-goal">
                  <strong>{GOAL_TEXT[line.goal.kind]}</strong> · <RichText text={line.goal.summary} context={context} />
                </span>
              )}
            </button>
            {open && openView && (
              <table className="line-table">
                <tbody>
                  {openView.rows.map((row, i) => (
                    <Fragment key={i}>
                      {i === openView.splitRow && openView.parent && (
                        <tr className="line-split">
                          <td colSpan={3}>↳ branches from <RichText text={openView.parent.name} context={contexts.get(openView.parent.id)} /></td>
                        </tr>
                      )}
                      <tr>
                        <td className="line-number">{movePrefix(row.number, row.white ? 'white' : 'black')}</td>
                        {cell(row.white)}
                        {cell(row.black)}
                      </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        );
      })}
    </div>
  );
}
