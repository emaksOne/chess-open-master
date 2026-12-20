/** Network calls for the chat (proxied to the server by Vite). */
import { createSseParser } from './sse';
import type { ChatEvent, ChatRequest } from './types';

/** Sends one message and reports streamed events. Resolves when the stream ends. */
export async function streamChat(request: ChatRequest, onEvent: (event: ChatEvent) => void, signal?: AbortSignal) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });
  if (!res.ok || !res.body) {
    onEvent({ type: 'error', message: `Chat request failed (${res.status})` });
    return;
  }
  const parser = createSseParser();
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    parser.push(value).forEach(onEvent);
  }
}

export async function clearChat(conversationKey: string) {
  await fetch('/api/chat/clear', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ conversationKey }),
  });
}
