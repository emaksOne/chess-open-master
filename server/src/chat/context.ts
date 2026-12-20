/** Builds the default context block prepended to every user message. */
import type { ChatContext } from './types.js';

const OPENINGS: Record<string, { name: string; playedBy: 'White' | 'Black' }> = {
  vienna: { name: 'Vienna Gambit', playedBy: 'White' },
  'caro-kann': { name: 'Caro-Kann Defense', playedBy: 'Black' },
  italian: { name: 'Italian Game', playedBy: 'White' },
};

function describeRole(opening: string, role: ChatContext['role']): string {
  const label = role === 'plays' ? 'I play it' : 'I face it';
  const playedBy = OPENINGS[opening]?.playedBy;
  if (!playedBy) return label;
  const mine = role === 'plays' ? playedBy : playedBy === 'White' ? 'Black' : 'White';
  return `${label} (I am ${mine})`;
}

/** SAN list → "1. e4 e5 2. Nc3". Assumes the history starts from the initial position. */
function formatMoves(moves: string[]): string {
  if (moves.length === 0) return '(start position)';
  const parts: string[] = [];
  moves.forEach((san, i) => {
    parts.push(i % 2 === 0 ? `${i / 2 + 1}. ${san}` : san);
  });
  return parts.join(' ');
}

export function buildPrompt(message: string, context: ChatContext): string {
  return [
    '<context>',
    `Opening: ${OPENINGS[context.opening]?.name ?? context.opening}`,
    `Role: ${describeRole(context.opening, context.role)}`,
    `Tab: ${context.tab === 'learning' ? 'Learning' : 'Training'}`,
    `FEN: ${context.fen}`,
    `Moves: ${formatMoves(context.moveHistory)}`,
    '</context>',
    '',
    message,
  ].join('\n');
}
