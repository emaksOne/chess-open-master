/**
 * Shared board state — pure reducer, no React.
 *
 * Tabs (Learning/Training) feed the position and tree annotation in;
 * the chat feeds assistant annotations in and reads fen/moveHistory out.
 * The board itself keeps the click-to-move selection here, so every position
 * change clears it. Hovering a piece or move in the text puts a hover hint here:
 * a third, temporary layer that never touches the other two.
 */
import type { Annotation } from '../logic/annotations';
import type { HoverHint } from '../logic/hoverHints';
import type { Selection } from '../logic/moveSelection';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export type BoardState = {
  fen: string;
  /** SAN moves from the start position to `fen`. */
  moveHistory: string[];
  treeAnnotation: Annotation;
  assistantAnnotation: Annotation;
  /** Click-to-move: the selected piece and its legal targets. */
  selection: Selection | null;
  /** What the hovered text names, drawn on top while the hover lasts. */
  hoverHint: HoverHint | null;
};

export type BoardAction =
  | { type: 'setPosition'; fen: string; moveHistory: string[]; treeAnnotation?: Annotation }
  | { type: 'setAssistantAnnotation'; annotation: Annotation }
  | { type: 'clearAssistantAnnotation' }
  | { type: 'setSelection'; selection: Selection | null }
  | { type: 'setHoverHint'; hint: HoverHint }
  | { type: 'clearHoverHint' }
  | { type: 'reset' };

export const initialBoardState: BoardState = {
  fen: START_FEN,
  moveHistory: [],
  treeAnnotation: {},
  assistantAnnotation: {},
  selection: null,
  hoverHint: null,
};

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'setPosition':
      return {
        fen: action.fen,
        moveHistory: action.moveHistory,
        treeAnnotation: action.treeAnnotation ?? {},
        assistantAnnotation: {},
        selection: null,
        hoverHint: null,
      };
    case 'setAssistantAnnotation':
      return { ...state, assistantAnnotation: action.annotation };
    case 'clearAssistantAnnotation':
      return { ...state, assistantAnnotation: {} };
    case 'setSelection':
      return { ...state, selection: action.selection };
    case 'setHoverHint':
      return { ...state, hoverHint: action.hint };
    case 'clearHoverHint':
      return state.hoverHint === null ? state : { ...state, hoverHint: null };
    case 'reset':
      return initialBoardState;
  }
}
