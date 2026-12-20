/** Builds the default context block prepended to every user message. */
import { colourFor, getOpening, ROLES } from '../../../client/src/logic/openings';
import { TABS } from '../../../client/src/tabs/types';
import type { ChatContext } from './types.js';

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function describeRole({ opening, role }: ChatContext): string {
  const label = ROLES.find((r) => r.id === role)?.label ?? role;
  return `${label} (I am ${capitalise(colourFor(opening, role))})`;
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
    `Opening: ${getOpening(context.opening).name}`,
    `Role: ${describeRole(context)}`,
    `Tab: ${TABS.find((t) => t.id === context.tab)?.label ?? context.tab}`,
    `FEN: ${context.fen}`,
    `Moves: ${formatMoves(context.moveHistory)}`,
    '</context>',
    '',
    message,
  ].join('\n');
}
