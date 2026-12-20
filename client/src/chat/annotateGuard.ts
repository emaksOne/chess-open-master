/** Where a chat message was sent from, or what the user is looking at now. */
export type ChatView = { conversationKey: string; fen: string };

/**
 * An `annotate` event describes the position its message was sent from: draw it only
 * if the user is still in that conversation and the board still shows that position.
 */
export function shouldDrawAnnotation(sent: ChatView, current: ChatView): boolean {
  return sent.conversationKey === current.conversationKey && sent.fen === current.fen;
}
