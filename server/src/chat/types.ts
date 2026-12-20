/** Chat API types — mirror the contract in spec 001 ("Chat server & API"). */
import { z } from 'zod';

export const COLOURS = ['green', 'red', 'blue'] as const;
export const MODELS = ['sonnet', 'opus', 'haiku'] as const;
export type ChatModel = (typeof MODELS)[number];

export const chatContextSchema = z.object({
  opening: z.string(),
  role: z.enum(['plays', 'faces']),
  tab: z.enum(['learning', 'training']),
  fen: z.string(),
  moveHistory: z.array(z.string()),
});
export type ChatContext = z.infer<typeof chatContextSchema>;

export const chatRequestSchema = z.object({
  conversationKey: z.string().min(1),
  model: z.enum(MODELS),
  message: z.string().min(1),
  context: chatContextSchema,
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const clearRequestSchema = z.object({ conversationKey: z.string().min(1) });

const square = z.string().regex(/^[a-h][1-8]$/, 'a square like "e4"');
const colour = z.enum(COLOURS);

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

export type ChatEvent =
  | { type: 'text'; delta: string }
  | {
      type: 'annotate';
      arrows: { from: string; to: string; color: (typeof COLOURS)[number] }[];
      highlights: { square: string; color: (typeof COLOURS)[number] }[];
    }
  | { type: 'done' }
  | { type: 'error'; message: string };
