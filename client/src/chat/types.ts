/**
 * Chat API contract (spec 001 "Chat server & API") — the single source of truth for
 * client and server. The server validates requests with zod schemas typed against these.
 * Keep this file free of runtime dependencies: it ships in the client bundle.
 */
import type { Annotation } from '../logic/annotations';
import type { OpeningId, Role } from '../logic/openings';
import type { TabId } from '../tabs/types';

export const CHAT_MODELS = [
  { id: 'sonnet', label: 'Sonnet' },
  { id: 'opus', label: 'Opus' },
  { id: 'haiku', label: 'Haiku' },
] as const;
export type ChatModel = (typeof CHAT_MODELS)[number]['id'];

/** What the user is looking at; the server turns it into the prompt's context block. */
export type ChatContext = {
  opening: OpeningId;
  role: Role;
  tab: TabId;
  fen: string;
  moveHistory: string[];
};

export type ChatRequest = {
  conversationKey: string;
  model: ChatModel;
  message: string;
  context: ChatContext;
};

export type ChatEvent =
  | { type: 'text'; delta: string }
  | ({ type: 'annotate' } & Required<Annotation>)
  | { type: 'done' }
  | { type: 'error'; message: string };
