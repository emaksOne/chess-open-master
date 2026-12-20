import type { OpeningId, Role } from '../logic/openings';

export type ChatPanelProps = {
  opening: OpeningId;
  role: Role;
  tab: 'learning' | 'training';
};

/** Placeholder — ticket 005 builds the AI chat. Fills the right panel below the selectors. */
export function ChatPanel(_props: ChatPanelProps) {
  return <section className="chat placeholder">AI chat coming soon.</section>;
}
