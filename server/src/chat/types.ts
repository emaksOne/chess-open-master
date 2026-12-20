/**
 * Server-side validation of the chat contract. The contract's types live in the client
 * (`client/src/chat/types.ts`); the zod schemas here are checked against them.
 */
import { z } from 'zod';
import { ANNOTATION_COLOURS, type Square } from '../../../client/src/logic/annotations';
import { OPENINGS, ROLES } from '../../../client/src/logic/openings';
import { TABS } from '../../../client/src/tabs/types';
import { CHAT_MODELS, type ChatContext, type ChatEvent, type ChatModel, type ChatRequest } from '../../../client/src/chat/types';

export type { ChatContext, ChatEvent, ChatModel, ChatRequest };

/** `[{ id }]` registry → the non-empty id tuple `z.enum` expects. */
function ids<T extends string>(items: readonly { id: T }[]): [T, ...T[]] {
  return items.map((i) => i.id) as [T, ...T[]];
}

export const chatContextSchema = z.object({
  opening: z.enum(ids(OPENINGS)),
  role: z.enum(ids(ROLES)),
  tab: z.enum(ids(TABS)),
  fen: z.string(),
  moveHistory: z.array(z.string()),
}) satisfies z.ZodType<ChatContext>;

export const chatRequestSchema = z.object({
  conversationKey: z.string().min(1),
  model: z.enum(ids(CHAT_MODELS)),
  message: z.string().min(1),
  context: chatContextSchema,
}) satisfies z.ZodType<ChatRequest>;

export const clearRequestSchema = z.object({ conversationKey: z.string().min(1) });

/** A board square; the regex keeps the tool's JSON schema simple for the model. */
const square = z.string().regex(/^[a-h][1-8]$/, 'a square like "e4"') as unknown as z.ZodType<Square>;
const colour = z.enum(ANNOTATION_COLOURS);

/** Input shape of the `annotate_board` tool (zod raw shape, as the Agent SDK `tool()` expects). */
export const annotateInputShape = {
  arrows: z
    .array(z.object({ from: square, to: square, color: colour }))
    .optional()
    .describe('Arrows to draw, e.g. {from:"g1",to:"f3",color:"green"}'),
  highlights: z
    .array(z.object({ square, color: colour }))
    .optional()
    .describe('Squares to highlight, e.g. {square:"f7",color:"red"}'),
};
export type AnnotateInput = z.infer<z.ZodObject<typeof annotateInputShape>>;
