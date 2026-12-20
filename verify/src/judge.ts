/**
 * Pure judgement functions for content verification — no engine I/O.
 *
 * All Scores passed in here are from WHITE's point of view (the engine adapter
 * converts Stockfish's side-to-move scores before they reach this module).
 */
import { Chess } from 'chess.js';
import type { Colour } from '../../client/src/logic/openings';
import type { Goal, GoalKind, Label } from '../../client/src/logic/tree';

/** `mate N`: N > 0 = White mates in N, N < 0 = Black mates in |N|. A position that is already checkmate is `checkmatedScore(...)`. */
export type Score = { type: 'cp'; value: number } | { type: 'mate'; value: number };

export type VerifyConfig = {
  /** Stockfish search depth per position. */
  depth: number;
  /** good/alternative/punish may lose at most this many centipawns vs the engine's best move. */
  maxLossCp: number;
  /** A mistake must be at least this many centipawns worse than the reference move. */
  minMistakeGapCp: number;
  /** If the mover is still at least this far ahead after a good move, a loss is not flagged. */
  decisiveCp: number;
  /** better-position goal: eval for the user's colour must be at least this. */
  betterPositionCp: number;
  /** good-position goal (sound line, roughly level): eval for the user's colour must be at least this (usually negative). */
  goodPositionCp: number;
  /** Plies of the engine's principal variation played out from a material-goal leaf before counting material. */
  continuationPlies: number;
  /** Material goals: minimum material lead for the user (pawn units, P=1 N=B=3 R=5 Q=9) after the continuation… */
  minMaterial: Record<MaterialGoal, number>;
  /** …or, failing that, minimum engine eval for the user (centipawns). */
  minMaterialEvalCp: Record<MaterialGoal, number>;
};

export type MaterialGoal = Extract<GoalKind, 'win-queen' | 'win-rook' | 'win-material'>;

export const DEFAULT_CONFIG: VerifyConfig = {
  depth: 14,
  maxLossCp: 120,
  minMistakeGapCp: 75,
  decisiveCp: 500,
  betterPositionCp: 50,
  goodPositionCp: -30,
  continuationPlies: 4,
  // win-rook allows a fork that wins the exchange-plus (e.g. Nxa8 then the knight is lost: +2).
  minMaterial: { 'win-queen': 5, 'win-rook': 2, 'win-material': 2 },
  minMaterialEvalCp: { 'win-queen': 600, 'win-rook': 300, 'win-material': 200 },
};

const MATE_CP = 100_000;

/** The Score of a position where `mated` has been checkmated. */
export function checkmatedScore(mated: Colour): Score {
  return { type: 'cp', value: mated === 'white' ? -MATE_CP : MATE_CP };
}

/** Score as centipawns from White's point of view; mates map to ±(100000 − N). */
export function toCp(score: Score): number {
  if (score.type === 'cp') return score.value;
  return Math.sign(score.value) * (MATE_CP - Math.abs(score.value));
}

/** Centipawns from `colour`'s point of view. */
export function forColour(score: Score, colour: Colour): number {
  const cp = toCp(score);
  return colour === 'white' ? cp : -cp;
}

export function formatScore(score: Score, pov: Colour = 'white'): string {
  if (score.type === 'mate') {
    const n = pov === 'white' ? score.value : -score.value;
    return n >= 0 ? `#${Math.abs(n)}` : `#-${Math.abs(n)}`;
  }
  return formatPawns(pov === 'white' ? score.value : -score.value);
}

function formatPawns(cp: number): string {
  if (Math.abs(cp) >= MATE_CP / 2) return cp > 0 ? 'mate' : '-mate';
  return `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(2)}`;
}

export type Judgement = { ok: boolean; message: string };

export type LabelInput = {
  label: Label;
  mover: Colour;
  /** Engine eval of the position before the move (= best play for the mover). */
  before: Score;
  /** Engine eval after the node's move. */
  after: Score;
  /** Evals after sibling moves at the same parent (for mistakes: compared to the best non-mistake sibling). */
  siblings: { san: string; label: Label; after: Score }[];
};

export function judgeLabel(input: LabelInput, config: VerifyConfig): Judgement {
  const { label, mover, before, after } = input;
  const best = forColour(before, mover);
  const now = forColour(after, mover);
  const loss = best - now;
  const evals = `before ${formatScore(before, mover)}, after ${formatScore(after, mover)} (mover POV)`;

  if (label === 'good' || label === 'alternative' || label === 'punish') {
    if (loss <= config.maxLossCp) return { ok: true, message: `${label} ok: ${evals}` };
    if (now >= config.decisiveCp) return { ok: true, message: `${label} ok (still decisive): ${evals}` };
    return {
      ok: false,
      message: `${label} move loses ${formatPawns(loss).replace('+', '')} for the mover (max ${(config.maxLossCp / 100).toFixed(2)}): ${evals}`,
    };
  }
  if (label === 'mistake') {
    // Reference: the best non-mistake sibling (the move the tree recommends here);
    // with none, the engine's best move.
    const refs = input.siblings
      .filter((s) => s.label !== 'mistake' && s.label !== 'neutral')
      .map((s) => ({ name: s.san, cp: forColour(s.after, mover), score: s.after }))
      .sort((a, b) => b.cp - a.cp);
    const ref = refs[0] ?? { name: 'the engine best move', cp: best, score: before };
    const gap = ref.cp - now;
    const detail = `${formatScore(after, mover)} vs ${ref.name} ${formatScore(ref.score, mover)} (mover POV)`;
    if (gap >= config.minMistakeGapCp) return { ok: true, message: `mistake ok: ${detail}` };
    return {
      ok: false,
      message: `mistake is not clearly worse than ${ref.name}: gap ${(gap / 100).toFixed(2)} < ${(config.minMistakeGapCp / 100).toFixed(2)}; ${detail}`,
    };
  }
  return { ok: true, message: `${label}: not checked` };
}

const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 } as const;

/** Material balance in pawn units from `colour`'s point of view. */
export function materialFor(fen: string, colour: Colour): number {
  let diff = 0;
  for (const row of new Chess(fen).board())
    for (const sq of row) if (sq) diff += (sq.color === 'w' ? 1 : -1) * PIECE_VALUE[sq.type];
  return colour === 'white' ? diff : -diff;
}

/** Plays UCI moves from `fen` (stopping early at the first illegal one); returns the resulting FEN. */
export function playUci(fen: string, uci: readonly string[]): string {
  const game = new Chess(fen);
  for (const mv of uci) {
    try {
      game.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] });
    } catch {
      break;
    }
  }
  return game.fen();
}

export type GoalInput = {
  goal: Goal;
  /** The user's colour for the tree. */
  user: Colour;
  /** Position at the leaf. */
  fen: string;
  /** Engine eval at the leaf (White POV). */
  eval: Score;
  /** Engine principal variation from the leaf (UCI), already cut to the continuation length. */
  pv: readonly string[];
};

const MATERIAL_WORDS: Record<MaterialGoal, string> = {
  'win-queen': 'queen',
  'win-rook': 'rook',
  'win-material': 'material',
};

export function judgeGoal(input: GoalInput, config: VerifyConfig): Judgement {
  const { goal, user, fen } = input;
  const evalForUser = forColour(input.eval, user);
  const evalText = `eval ${formatScore(input.eval, user)} (user POV)`;

  switch (goal.kind) {
    case 'mate': {
      const game = new Chess(fen);
      if (!game.isCheckmate()) return { ok: false, message: `mate goal: leaf is not checkmate (${evalText})` };
      const mated: Colour = game.turn() === 'w' ? 'white' : 'black';
      if (mated === user) return { ok: false, message: 'mate goal: leaf is checkmate but the user is mated' };
      return { ok: true, message: 'mate goal ok: checkmate' };
    }
    case 'win-queen':
    case 'win-rook':
    case 'win-material': {
      const after = playUci(fen, input.pv);
      const material = materialFor(after, user);
      const sign = material >= 0 ? '+' : '';
      const detail = `material ${sign}${material} after ${input.pv.length}-ply continuation [${input.pv.join(' ')}], ${evalText}`;
      if (material >= config.minMaterial[goal.kind]) return { ok: true, message: `${goal.kind} ok: ${detail}` };
      if (evalForUser >= config.minMaterialEvalCp[goal.kind])
        return { ok: true, message: `${goal.kind} ok via eval fallback: ${detail}` };
      return {
        ok: false,
        message: `${goal.kind} goal: no ${MATERIAL_WORDS[goal.kind]} swing — ${detail}; need material ≥ +${config.minMaterial[goal.kind]} or eval ≥ ${formatPawns(config.minMaterialEvalCp[goal.kind])}`,
      };
    }
    case 'better-position': {
      if (evalForUser >= config.betterPositionCp) return { ok: true, message: `better-position ok: ${evalText}` };
      return {
        ok: false,
        message: `better-position goal: ${evalText} is below ${formatPawns(config.betterPositionCp)}`,
      };
    }
    case 'good-position': {
      if (evalForUser >= config.goodPositionCp) return { ok: true, message: `good-position ok: ${evalText}` };
      return {
        ok: false,
        message: `good-position goal: ${evalText} is below ${formatPawns(config.goodPositionCp)} (user is worse)`,
      };
    }
  }
}
