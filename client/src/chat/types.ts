/** Chat API contract (spec 001 "Chat server & API"), client side. */
import type { Annotation } from '../logic/annotations';
import type { OpeningId, Role } from '../logic/openings';

export type ChatModel = 'sonnet' | 'opus' | 'haiku';

export const CHAT_MODELS: readonly { id: ChatModel; label: string }[] = [
  { id: 'sonnet', label: 'Sonnet' },
  { id: 'opus', label: 'Opus' },
  { id: 'haiku', label: 'Haiku' },
];

export type ChatContext = {
  opening: OpeningId;
  role: Role;
  tab: 'learning' | 'training';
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
