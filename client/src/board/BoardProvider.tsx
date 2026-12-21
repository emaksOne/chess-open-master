/**
 * Shared board store. Tabs push position + tree annotation in (`setPosition`),
 * the chat pushes assistant annotations in and reads fen/moveHistory out.
 * A tab that accepts moves registers a drop handler with `usePieceDropHandler`;
 * that also turns on click-to-move, whose selection lives here too.
 * Text that names pieces and moves of the board position shows hover hints
 * through `useHoverHints`.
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
import { hintPosition, type HintPosition, type HoverHint } from '../logic/hoverHints';
import type { Selection } from '../logic/moveSelection';
import { boardReducer, initialBoardState, type BoardState } from './boardState';

/** Return true to accept the move, false to snap the piece back. */
export type PieceDropHandler = (move: { from: Square; to: Square; piece: string }) => boolean;

type BoardApi = {
  state: BoardState;
  setPosition: (fen: string, moveHistory: string[], treeAnnotation?: Annotation) => void;
  setAssistantAnnotation: (annotation: Annotation) => void;
  clearAssistantAnnotation: () => void;
  /** Draws a temporary hint on top of the tree and assistant layers (see `useHoverHints`). */
  setHoverAnnotation: (hint: HoverHint) => void;
  clearHoverAnnotation: () => void;
  /** The board position with the position before it and the move that led to it. */
  hintPosition: HintPosition;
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
  const position = useMemo(() => boardHintPosition(state.fen, state.moveHistory), [state.fen, state.moveHistory]);

  const api = useMemo<BoardApi>(
    () => ({
      state,
      setPosition: (fen, moveHistory, treeAnnotation) =>
        dispatch({ type: 'setPosition', fen, moveHistory, treeAnnotation }),
      setAssistantAnnotation: (annotation) => dispatch({ type: 'setAssistantAnnotation', annotation }),
      clearAssistantAnnotation: () => dispatch({ type: 'clearAssistantAnnotation' }),
      setHoverAnnotation: (hint) => dispatch({ type: 'setHoverHint', hint }),
      clearHoverAnnotation: () => dispatch({ type: 'clearHoverHint' }),
      hintPosition: position,
      reset: () => dispatch({ type: 'reset' }),
      setSelection: (selection) => dispatch({ type: 'setSelection', selection }),
      dropHandlerRef,
    }),
    [state, position],
  );

  return <BoardContext.Provider value={api}>{children}</BoardContext.Provider>;
}

/**
 * The board's position as hover hints need it. Falls back to the bare FEN when
 * the move history does not replay to it.
 */
function boardHintPosition(fen: string, moveHistory: string[]): HintPosition {
  try {
    const replayed = hintPosition(moveHistory);
    const placementAndTurn = (f: string) => f.split(' ').slice(0, 2).join(' ');
    if (placementAndTurn(replayed.fen) === placementAndTurn(fen)) return { ...replayed, fen };
  } catch {
    // An illegal history: no previous position to compare with.
  }
  return { fen };
}

/** What hover-interactive text needs from the board; `null` outside a <BoardProvider>. */
export type HoverHintApi = Pick<BoardApi, 'hintPosition' | 'setHoverAnnotation' | 'clearHoverAnnotation'>;

export function useHoverHints(): HoverHintApi | null {
  return useContext(BoardContext);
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
