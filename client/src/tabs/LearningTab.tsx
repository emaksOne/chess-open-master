import { Board } from '../board/Board';
import type { TabProps } from './types';

/** Placeholder — ticket 003 builds the Learning tab (navigator, move tree, explanation). */
export function LearningTab({ colour }: TabProps) {
  return (
    <div className="tab-layout">
      <Board orientation={colour} />
      <aside className="tab-side placeholder">Learning — move tree and explanation coming soon.</aside>
    </div>
  );
}
