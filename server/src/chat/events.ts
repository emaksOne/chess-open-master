/** Pure mappings onto the chat SSE event stream. */
import type { AnnotateInput, ChatEvent } from './types.js';

export function annotateEvent(input: AnnotateInput): Extract<ChatEvent, { type: 'annotate' }> {
  return { type: 'annotate', arrows: input.arrows ?? [], highlights: input.highlights ?? [] };
}

/** One SSE message. JSON never contains raw newlines, so a single `data:` line suffices. */
export function toSse(event: ChatEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}
