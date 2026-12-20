import { OPENINGS, ROLES, colourFor, type OpeningId, type Role } from '../logic/openings';

export type Selection = { opening: OpeningId; role: Role };

/** Compact opening selector + role toggle at the top of the right panel. */
export function SelectionBar({
  selection,
  onChange,
}: {
  selection: Selection;
  onChange: (next: Selection) => void;
}) {
  const colour = colourFor(selection.opening, selection.role);
  return (
    <div className="selection-bar">
      <select
        aria-label="Opening"
        value={selection.opening}
        onChange={(e) => onChange({ ...selection, opening: e.target.value as OpeningId })}
      >
        {OPENINGS.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
      <div className="role-toggle" role="radiogroup" aria-label="Role">
        {ROLES.map((r) => (
          <button
            key={r.id}
            role="radio"
            aria-checked={selection.role === r.id}
            className={selection.role === r.id ? 'active' : ''}
            onClick={() => selection.role !== r.id && onChange({ ...selection, role: r.id })}
          >
            {r.label}
          </button>
        ))}
      </div>
      <span className={`colour-badge ${colour}`}>You play {colour === 'white' ? 'White' : 'Black'}</span>
    </div>
  );
}
