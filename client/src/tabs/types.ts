import type { Colour, OpeningId, Role } from '../logic/openings';

/** Props every main-area tab receives. Tabs are remounted when opening/role changes. */
export type TabProps = {
  opening: OpeningId;
  role: Role;
  colour: Colour;
};
