import { LABEL_TEXT } from './labels';

const LABELS = ['good', 'alternative', 'mistake', 'punish'] as const;

/** Key for the move colours used in line cards, plus the faded "shared moves" style. */
export function MoveLegend() {
  return (
    <ul className="move-legend" aria-label="Move colour legend">
      {LABELS.map((label) => (
        <li key={label} className={`label-${label}`}>
          <span className="move-legend-swatch" aria-hidden="true" />
          {LABEL_TEXT[label]}
        </li>
      ))}
      <li className="move-legend-shared">
        <span className="move-legend-swatch" aria-hidden="true" />
        Shared with the parent line
      </li>
    </ul>
  );
}
