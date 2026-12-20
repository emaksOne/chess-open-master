import { Board } from '../board/Board';
import type { TabProps } from './types';

/** Placeholder — ticket 004 builds the Training tab (drill session, hints, result card). */
export function TrainingTab({ colour }: TabProps) {
  return (
    <div className="tab-layout">
      <Board orientation={colour} />
      <aside className="tab-side placeholder">Training — drills coming soon.</aside>
    </div>
  );
}
