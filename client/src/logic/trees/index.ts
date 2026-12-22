/**
 * Repertoire trees registry, keyed by (Opening, Role). Pure TS — importable from Node.
 * Adding an opening: add one data file per role and register it here.
 */
import { selectionKey, type OpeningId, type Role } from '../openings';
import type { RepertoireTree } from '../tree';
import { caroKannFaces } from './caro-kann-faces';
import { caroKannPlays } from './caro-kann-plays';
import { italianFaces } from './italian-faces';
import { italianPlays } from './italian-plays';
import { queensGambitFaces } from './queens-gambit-faces';
import { queensGambitPlays } from './queens-gambit-plays';
import { scotchFaces } from './scotch-faces';
import { scotchPlays } from './scotch-plays';
import { sicilianFaces } from './sicilian-faces';
import { sicilianPlays } from './sicilian-plays';
import { viennaFaces } from './vienna-faces';
import { viennaPlays } from './vienna-plays';

const TREES: readonly RepertoireTree[] = [
  viennaPlays,
  viennaFaces,
  caroKannPlays,
  caroKannFaces,
  italianPlays,
  italianFaces,
  queensGambitPlays,
  queensGambitFaces,
  scotchPlays,
  scotchFaces,
  sicilianPlays,
  sicilianFaces,
];

const BY_KEY = new Map(TREES.map((t) => [selectionKey(t.opening, t.role), t]));

export function getTree(opening: OpeningId, role: Role): RepertoireTree {
  const tree = BY_KEY.get(selectionKey(opening, role));
  if (!tree) throw new Error(`No repertoire tree for ${selectionKey(opening, role)}`);
  return tree;
}

export function allTrees(): readonly RepertoireTree[] {
  return TREES;
}
