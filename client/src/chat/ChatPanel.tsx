import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Markdown from 'react-markdown';
import { useBoard } from '../board/BoardProvider';
import { selectionKey, type OpeningId, type Role } from '../logic/openings';
import type { TabId } from '../tabs/types';
import { shouldDrawAnnotation } from './annotateGuard';
import { clearChat, streamChat } from './chatApi';
import { CHAT_MODELS, type ChatModel } from './types';

export type ChatPanelProps = {
  opening: OpeningId;
  role: Role;
  tab: TabId;
};

type Message = { role: 'user' | 'assistant'; text: string; error?: string };

/**
 * AI coach chat. One conversation per (Opening, Role) — the server keeps the
 * Claude session, this keeps the visible transcript. Every message carries the
 * current board context; `annotate` events draw on the board's assistant layer.
 */
export function ChatPanel({ opening, role, tab }: ChatPanelProps) {
  const board = useBoard();
  const conversationKey = selectionKey(opening, role);
  const [logs, setLogs] = useState<Record<string, Message[]>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [model, setModel] = useState<ChatModel>('sonnet');
  const [draft, setDraft] = useState('');
  const messages = logs[conversationKey] ?? [];
  const busy = pending[conversationKey] ?? false;

  // Latest values for async callbacks.
  const currentKey = useRef(conversationKey);
  currentKey.current = conversationKey;
  const boardRef = useRef(board);
  boardRef.current = board;
  const controllers = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const map = controllers.current;
    return () => map.forEach((c) => c.abort());
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const updateLast = (key: string, update: (m: Message) => Message) =>
    setLogs((all) => {
      const log = all[key] ?? [];
      return { ...all, [key]: [...log.slice(0, -1), update(log[log.length - 1])] };
    });

  const send = async (text: string) => {
    const key = conversationKey;
    const { fen, moveHistory } = board.state;
    const controller = new AbortController();
    controllers.current.set(key, controller);
    setPending((p) => ({ ...p, [key]: true }));
    setLogs((all) => ({
      ...all,
      [key]: [...(all[key] ?? []), { role: 'user', text }, { role: 'assistant', text: '' }],
    }));

    try {
      await streamChat(
        { conversationKey: key, model, message: text, context: { opening, role, tab, fen, moveHistory } },
        (event) => {
          switch (event.type) {
            case 'text':
              updateLast(key, (m) => ({ ...m, text: m.text + event.delta }));
              break;
            case 'annotate':
              // Only draw if the user still looks at this conversation and position.
              if (
                shouldDrawAnnotation(
                  { conversationKey: key, fen },
                  { conversationKey: currentKey.current, fen: boardRef.current.state.fen },
                )
              ) {
                boardRef.current.setAssistantAnnotation({ arrows: event.arrows, highlights: event.highlights });
              }
              break;
            case 'error':
              updateLast(key, (m) => ({ ...m, error: event.message }));
              break;
            case 'done':
              break;
          }
        },
        controller.signal,
      );
    } catch (err) {
      if (!controller.signal.aborted) {
        updateLast(key, (m) => ({ ...m, error: err instanceof Error ? err.message : String(err) }));
      }
    } finally {
      controllers.current.delete(key);
      setPending((p) => ({ ...p, [key]: false }));
    }
  };

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setDraft('');
    void send(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) submit(e);
  };

  const clear = () => {
    controllers.current.get(conversationKey)?.abort();
    setLogs((all) => ({ ...all, [conversationKey]: [] }));
    board.clearAssistantAnnotation();
    void clearChat(conversationKey);
  };

  const { arrows = [], highlights = [] } = board.state.assistantAnnotation;
  const hasDrawing = arrows.length + highlights.length > 0;

  return (
    <section className="chat">
      <header className="chat-toolbar">
        <label>
          Model{' '}
          <select value={model} onChange={(e) => setModel(e.target.value as ChatModel)}>
            {CHAT_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        {hasDrawing && (
          <button type="button" className="chat-clear-drawing" onClick={board.clearAssistantAnnotation}>
            ✕ Clear drawing
          </button>
        )}
        <button type="button" onClick={clear} disabled={messages.length === 0 && !busy}>
          Clear chat
        </button>
      </header>

      <div className="chat-messages" ref={scrollRef}>
        {messages.length === 0 && (
          <p className="placeholder">
            Ask the coach about this position — it already knows the opening, your side and the moves played.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`chat-message ${m.role}`}>
            {m.role === 'assistant' ? (
              m.text ? (
                <Markdown>{m.text}</Markdown>
              ) : (
                !m.error && <span className="chat-thinking">Thinking…</span>
              )
            ) : (
              m.text
            )}
            {m.error && <p className="chat-error">⚠ {m.error}</p>}
          </div>
        ))}
      </div>

      <form className="chat-input" onSubmit={submit}>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask about this position… (Enter to send, Shift+Enter for a new line)"
          rows={2}
        />
        <button type="submit" disabled={busy || !draft.trim()}>
          {busy ? '…' : 'Send'}
        </button>
      </form>
    </section>
  );
}
