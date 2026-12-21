/**
 * Thin adapter over the Claude Agent SDK: runs one user turn of a coaching
 * conversation and reports SSE events. Authenticates through the locally
 * logged-in Claude Code CLI (no API key).
 */
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSdkMcpServer, query, tool, type SDKMessage } from '@anthropic-ai/claude-agent-sdk';
import { OPENINGS } from '../../../client/src/logic/openings';
import { annotateEvent } from './events.js';
import { annotateInputShape, type ChatEvent, type ChatModel } from './types.js';

/** "A, B or C" */
function listOr(items: string[]): string {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;
}

const SYSTEM_PROMPT = `You are a friendly, expert chess-opening coach inside an opening-trainer app.
The student studies one opening at a time (${listOr(OPENINGS.map((o) => o.name))}), either playing it or facing it.
Every user message begins with a <context> block: the opening, the student's role and colour, the app tab (Learning or Training), the current position as FEN, and the moves played so far. Use it; never ask the student to repeat it. The FEN is the position currently on the board — reason from it carefully and only suggest legal moves.

Answer in concise markdown: short paragraphs or bullet points, moves in standard algebraic notation.
The app draws piece icons next to moves and pieces in your text, so write them in these forms:
- Moves in numbered SAN: "3.Nf3" for White, "3…Nc6" for Black (e.g. "after 3.Nf3 Nc6 4.Bc4").
- A piece on a square as <square>-<piece>: "the e4-pawn", "your f3-knight", "the c4-bishop".
- Squares plainly ("e4", "the f7-square"), a diagonal by its end squares ("the c4–f7 diagonal"), a file as "the f-file". The student can hover each of these to see it on the board.

Whenever you refer to specific squares, moves, threats or plans, call the annotate_board tool to draw them on the board:
- green = good move or idea, red = threat or mistake, blue = point of attention.
- Arrows go from-square to to-square (e.g. g1→f3 for Nf3); highlights mark single squares.
- Call it at most once per answer, with everything you want shown; it replaces previous drawings.
You have no other tools.`;

/** Sessions persist on disk under ~/.claude/projects/<cwd-slug>/; keep them out of the user's real projects. */
const SESSION_CWD = join(tmpdir(), 'chess-opening-trainer-chat');

export type CoachTurn = {
  /** Agent SDK session to resume, if the conversation already exists. */
  sessionId?: string;
  model: ChatModel;
  prompt: string;
  emit: (event: ChatEvent) => void;
  signal?: AbortSignal;
};

/** Runs one turn. Resolves with the session id to resume next time. Emits text/annotate events; throws on failure. */
export async function runCoachTurn({ sessionId, model, prompt, emit, signal }: CoachTurn): Promise<string | undefined> {
  mkdirSync(SESSION_CWD, { recursive: true });

  const annotateBoard = tool(
    'annotate_board',
    'Draw arrows and highlight squares on the student\'s board. Colours: green = good move/idea, red = threat/mistake, blue = attention. Replaces any previous drawing.',
    annotateInputShape,
    async (input) => {
      emit(annotateEvent(input));
      return { content: [{ type: 'text', text: 'Drawn on the board.' }] };
    },
  );
  const board = createSdkMcpServer({ name: 'board', version: '1.0.0', tools: [annotateBoard] });

  const abortController = new AbortController();
  signal?.addEventListener('abort', () => abortController.abort(), { once: true });

  const q = query({
    prompt,
    options: {
      model,
      systemPrompt: SYSTEM_PROMPT,
      tools: [], // no built-in tools (file system, shell, web)
      mcpServers: { board },
      strictMcpConfig: true,
      allowedTools: ['mcp__board__annotate_board'],
      permissionMode: 'dontAsk',
      settingSources: [],
      includePartialMessages: true,
      cwd: SESSION_CWD,
      maxTurns: 4,
      abortController,
      ...(sessionId ? { resume: sessionId } : {}),
    },
  });

  let session = sessionId;
  let textSoFar = false;
  let separatorPending = false;
  for await (const m of q as AsyncIterable<SDKMessage>) {
    if (m.type === 'system' && m.subtype === 'init') {
      session = m.session_id;
    } else if (m.type === 'stream_event') {
      const e = m.event;
      // Text arrives per API turn (before and after a tool call); separate those blocks.
      if (e.type === 'message_start' && textSoFar) separatorPending = true;
      if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') {
        if (separatorPending) {
          emit({ type: 'text', delta: '\n\n' });
          separatorPending = false;
        }
        textSoFar = true;
        emit({ type: 'text', delta: e.delta.text });
      }
    } else if (m.type === 'result') {
      session = m.session_id ?? session;
      if (m.subtype !== 'success' || m.is_error) {
        const detail = 'errors' in m && Array.isArray(m.errors) && m.errors.length ? `: ${m.errors.join('; ')}` : '';
        const resultText = 'result' in m && typeof m.result === 'string' ? `: ${m.result}` : '';
        throw new Error(`Claude turn failed (${m.subtype})${detail || resultText}`);
      }
    }
  }
  return session;
}
