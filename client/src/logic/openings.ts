/**
 * Opening registry — pure TS, no React or network.
 *
 * Domain vocabulary (spec 001): an Opening declares the Colour that plays it;
 * the user's Colour is derived from (Opening, Role) via `colourFor`.
 */

export type Colour = 'white' | 'black';

/** chess.js side to move (`game.turn()`) → Colour. */
export function turnColour(turn: 'w' | 'b'): Colour {
  return turn === 'w' ? 'white' : 'black';
}
export type Role = 'plays' | 'faces';
export type OpeningId = 'vienna' | 'caro-kann' | 'italian' | 'queens-gambit' | 'scotch' | 'sicilian';

export type Opening = {
  id: OpeningId;
  name: string;
  /** The colour whose player "plays" this opening. */
  playedBy: Colour;
};

export const OPENINGS: readonly Opening[] = [
  { id: 'vienna', name: 'Vienna Gambit', playedBy: 'white' },
  { id: 'caro-kann', name: 'Caro-Kann Defense', playedBy: 'black' },
  { id: 'italian', name: 'Italian Game', playedBy: 'white' },
  { id: 'queens-gambit', name: "Queen's Gambit", playedBy: 'white' },
  { id: 'scotch', name: 'Scotch Game', playedBy: 'white' },
  { id: 'sicilian', name: 'Sicilian Defense', playedBy: 'black' },
];

export const ROLES: readonly { id: Role; label: string }[] = [
  { id: 'plays', label: 'I play it' },
  { id: 'faces', label: 'I face it' },
];

export function getOpening(id: OpeningId): Opening {
  const opening = OPENINGS.find((o) => o.id === id);
  if (!opening) throw new Error(`Unknown opening: ${id}`);
  return opening;
}

export function opposite(colour: Colour): Colour {
  return colour === 'white' ? 'black' : 'white';
}

/** The colour the user plays for a given (Opening, Role). */
export function colourFor(opening: OpeningId, role: Role): Colour {
  const { playedBy } = getOpening(opening);
  return role === 'plays' ? playedBy : opposite(playedBy);
}

/** Stable key for an (Opening, Role); also the chat `conversationKey`. */
export function selectionKey(opening: OpeningId, role: Role): string {
  return `${opening}:${role}`;
}
