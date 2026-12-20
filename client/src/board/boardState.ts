/**
 * Shared board state — pure reducer, no React.
 *
 * Tabs (Learning/Training) feed the position and tree annotation in;
 * the chat feeds assistant annotations in and reads fen/moveHistory out.
 */
import type { Annotation } from '../logic/annotations';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export type BoardState = {
  fen: string;
  /** SAN moves from the start position to `fen`. */
  moveHistory: string[];
  treeAnnotation: Annotation;
  assistantAnnotation: Annotation;
};

export type BoardAction =
  | { type: 'setPosition'; fen: string; moveHistory: string[]; treeAnnotation?: Annotation }
  | { type: 'setAssistantAnnotation'; annotation: Annotation }
  | { type: 'clearAssistantAnnotation' }
  | { type: 'reset' };

export const initialBoardState: BoardState = {
  fen: START_FEN,
  moveHistory: [],
  treeAnnotation: {},
  assistantAnnotation: {},
};

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'setPosition':
      return {
        fen: action.fen,
        moveHistory: action.moveHistory,
        treeAnnotation: action.treeAnnotation ?? {},
        assistantAnnotation: {},
      };
    case 'setAssistantAnnotation':
      return { ...state, assistantAnnotation: action.annotation };
    case 'clearAssistantAnnotation':
      return { ...state, assistantAnnotation: {} };
    case 'reset':
      return initialBoardState;
  }
}
