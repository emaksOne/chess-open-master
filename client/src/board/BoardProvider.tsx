/**
 * Shared board store. Tabs push position + tree annotation in (`setPosition`),
 * the chat pushes assistant annotations in and reads fen/moveHistory out.
 * A tab that accepts moves registers a drop handler with `usePieceDropHandler`;
 * that also turns on click-to-move, whose selection lives here too.
 */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import type { Annotation, Square } from '../logic/annotations';
import type { Selection } from '../logic/moveSelection';
import { boardReducer, initialBoardState, type BoardState } from './boardState';

/** Return true to accept the move, false to snap the piece back. */
export type PieceDropHandler = (move: { from: Square; to: Square; piece: string }) => boolean;

type BoardApi = {
  state: BoardState;
  setPosition: (fen: string, moveHistory: string[], treeAnnotation?: Annotation) => void;
  setAssistantAnnotation: (annotation: Annotation) => void;
  clearAssistantAnnotation: () => void;
  reset: () => void;
  /** Internal: used by <Board> for click-to-move. */
  setSelection: (selection: Selection | null) => void;
  /** Internal: used by <Board>. */
  dropHandlerRef: { current: PieceDropHandler | null };
};

const BoardContext = createContext<BoardApi | null>(null);

export function BoardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(boardReducer, initialBoardState);
  const dropHandlerRef = useRef<PieceDropHandler | null>(null);

  const api = useMemo<BoardApi>(
    () => ({
      state,
      setPosition: (fen, moveHistory, treeAnnotation) =>
        dispatch({ type: 'setPosition', fen, moveHistory, treeAnnotation }),
      setAssistantAnnotation: (annotation) => dispatch({ type: 'setAssistantAnnotation', annotation }),
      clearAssistantAnnotation: () => dispatch({ type: 'clearAssistantAnnotation' }),
      reset: () => dispatch({ type: 'reset' }),
      setSelection: (selection) => dispatch({ type: 'setSelection', selection }),
      dropHandlerRef,
    }),
    [state],
  );

  return <BoardContext.Provider value={api}>{children}</BoardContext.Provider>;
}

export function useBoard(): BoardApi {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error('useBoard must be used inside <BoardProvider>');
  return ctx;
}

/** Enables dragging on the board while the calling component is mounted. */
export function usePieceDropHandler(handler: PieceDropHandler | null) {
  const { dropHandlerRef } = useBoard();
  useEffect(() => {
    dropHandlerRef.current = handler;
    return () => {
      dropHandlerRef.current = null;
    };
  }, [dropHandlerRef, handler]);
}
