import type { Colour, OpeningId, Role } from '../logic/openings';

/** Props every main-area tab receives. Tabs are remounted when opening/role changes. */
export type TabProps = {
  opening: OpeningId;
  role: Role;
  colour: Colour;
  /** Learning: open on this Line (from "Open in Learning"). */
  lineId?: string;
  /** Switch to the Learning tab, opened on `lineId` (Training's "Open in Learning"). */
  openInLearning: (lineId: string) => void;
};
