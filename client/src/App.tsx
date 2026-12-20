import { useState } from 'react';
import { BoardProvider, useBoard } from './board/BoardProvider';
import { ChatPanel } from './chat/ChatPanel';
import { SelectionBar, type Selection } from './layout/SelectionBar';
import { TabBar } from './layout/TabBar';
import type { TabId } from './tabs/types';
import { colourFor, selectionKey } from './logic/openings';
import { LearningTab } from './tabs/LearningTab';
import { TrainingTab } from './tabs/TrainingTab';

export function App() {
  return (
    <BoardProvider>
      <Shell />
    </BoardProvider>
  );
}

function Shell() {
  const board = useBoard();
  const [selection, setSelection] = useState<Selection>({ opening: 'vienna', role: 'plays' });
  const [tab, setTab] = useState<TabId>('learning');
  // Line the Learning tab opens on, set by "Open in Learning"; cleared by manual navigation.
  const [learningLineId, setLearningLineId] = useState<string | undefined>();

  const colour = colourFor(selection.opening, selection.role);
  // Tab content is keyed by (opening, role, tab): changing any of them remounts it,
  // which resets the tab's own state. The shared board is reset explicitly.
  const key = `${selectionKey(selection.opening, selection.role)}:${tab}:${learningLineId ?? ''}`;

  const changeSelection = (next: Selection) => {
    board.reset();
    setLearningLineId(undefined);
    setSelection(next);
  };
  const changeTab = (next: TabId) => {
    board.reset();
    setLearningLineId(undefined);
    setTab(next);
  };
  const openInLearning = (lineId: string) => {
    board.reset();
    setLearningLineId(lineId);
    setTab('learning');
  };

  const tabProps = {
    opening: selection.opening,
    role: selection.role,
    colour,
    lineId: tab === 'learning' ? learningLineId : undefined,
    openInLearning,
  };

  return (
    <div className="app">
      <main className="main-area">
        <TabBar active={tab} onChange={changeTab} />
        <div className="tab-content">
          {tab === 'learning' ? <LearningTab key={key} {...tabProps} /> : <TrainingTab key={key} {...tabProps} />}
        </div>
      </main>
      <aside className="right-panel">
        <SelectionBar selection={selection} onChange={changeSelection} />
        <ChatPanel opening={selection.opening} role={selection.role} tab={tab} />
      </aside>
    </div>
  );
}
