/** Incremental parser for the chat SSE stream (`data: <json>` messages separated by blank lines). */
import type { ChatEvent } from './types';

export type SseParser = {
  /** Feed the next decoded text chunk; returns the events completed by it. */
  push: (chunk: string) => ChatEvent[];
};

export function createSseParser(): SseParser {
  let buffer = '';
  return {
    push(chunk) {
      buffer += chunk.replace(/\r\n/g, '\n');
      const events: ChatEvent[] = [];
      let end: number;
      while ((end = buffer.indexOf('\n\n')) !== -1) {
        const message = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        const data = message
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).replace(/^ /, ''))
          .join('\n');
        if (!data) continue;
        try {
          events.push(JSON.parse(data) as ChatEvent);
        } catch {
          events.push({ type: 'error', message: 'Malformed event from server' });
        }
      }
      return events;
    },
  };
}
