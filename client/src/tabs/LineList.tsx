import { Fragment } from 'react';
import { lineView, listLines, type LineCell, type RepertoireTree } from '../logic/tree';
import { PlyMove, RichText } from '../notation/Notation';
import { GOAL_TEXT } from './labels';

type Props = {
  tree: RepertoireTree;
  /** The navigator's current line: its card is the open one. */
  lineId: string;
  current: readonly number[];
  onSelectLine: (lineId: string) => void;
  onSelectMove: (path: number[]) => void;
};

/** One card per Line in tree order; the current line's card is open with its move table. */
export function LineList({ tree, lineId, current, onSelectLine, onSelectMove }: Props) {
  const lines = listLines(tree);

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
        const view = lineView(tree, line.id, open ? current : []);
        return (
          <section key={line.id} className={`line-card${open ? ' open' : ''}`}>
            <button
              type="button"
              className="line-card-header"
              aria-expanded={open}
              onClick={() => onSelectLine(line.id)}
            >
              <span className="line-card-name">
                <RichText text={line.name} />
              </span>
              {view.hasTrap && <span className="trap-badge">trap</span>}
              {line.goal && (
                <span className="line-card-goal">
                  <strong>{GOAL_TEXT[line.goal.kind]}</strong> · <RichText text={line.goal.summary} />
                </span>
              )}
            </button>
            {open && (
              <table className="line-table">
                <tbody>
                  {view.rows.map((row, i) => (
                    <Fragment key={i}>
                      {i === view.splitRow && view.parent && (
                        <tr className="line-split">
                          <td colSpan={3}>↳ branches from <RichText text={view.parent.name} /></td>
                        </tr>
                      )}
                      <tr>
                        <td className="line-number">{row.white ? `${row.number}.` : `${row.number}…`}</td>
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
