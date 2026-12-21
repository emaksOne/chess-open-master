import { useRef } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Square } from '../logic/annotations';
import {
  clickSquare,
  endDrag,
  isOwnPiece,
  pieceTypeAt,
  startDrag,
  type Press,
  type Selection,
  type SettledPress,
  type Turn,
} from '../logic/moveSelection';
import type { Colour } from '../logic/openings';
import { useBoard } from './BoardProvider';
import { toBoardDecorations } from './decorations';

const LIGHT = { backgroundColor: '#eeeed2' };
const DARK = { backgroundColor: '#769656' };

/**
 * The chessboard, oriented with the user's colour at the bottom. Reads the shared board store.
 * While a tab registers a drop handler, the user can drag or click-to-move their pieces on
 * their turn; both submit through that handler. The rules live in `moveSelection`.
 */
export function Board({ orientation }: { orientation: Colour }) {
  const { state, dropHandlerRef, setSelection } = useBoard();
  const { arrows, squareStyles } = toBoardDecorations(
    state.treeAnnotation,
    state.assistantAnnotation,
    state.selection,
    state.hoverHint,
  );
  // Read at event time: the tab may register or drop its handler without re-rendering the board.
  const turn = (): Turn => ({ fen: state.fen, userColour: orientation, inputAllowed: dropHandlerRef.current !== null });

  // Drag start, drop and click arrive before React re-renders, so keep the pointer state in refs.
  const selectionRef = useRef(state.selection);
  selectionRef.current = state.selection;
  const pressRef = useRef<Press | null>(null);
  const settledRef = useRef<SettledPress | null>(null);
  const select = (selection: Selection | null) => {
    selectionRef.current = selection;
    setSelection(selection);
  };

  const submit = (from: Square, to: Square, piece: string): boolean => {
    select(null);
    const handler = dropHandlerRef.current;
    return handler ? handler({ from, to, piece }) : false;
  };

  return (
    <div className="board">
      <Chessboard
        options={{
          position: state.fen,
          boardOrientation: orientation,
          lightSquareStyle: LIGHT,
          darkSquareStyle: DARK,
          arrows,
          squareStyles,
          allowDrawingArrows: false,
          // Only the user's pieces drag, so a press on any other square is a plain click.
          canDragPiece: ({ square }) => {
            const t = turn();
            return square !== null && t.inputAllowed && isOwnPiece(t.fen, t.userColour, square as Square);
          },
          onSquareClick: ({ square }) => {
            const result = clickSquare({
              ...turn(),
              selection: selectionRef.current,
              clicked: square as Square,
              settled: settledRef.current,
              now: performance.now(),
            });
            settledRef.current = null;
            if (result.move) submit(result.move.from, result.move.to, pieceTypeAt(state.fen, result.move.from));
            else select(result.selection);
          },
          onPieceDrag: ({ square }) => {
            if (!square) return;
            const result = startDrag({ ...turn(), selection: selectionRef.current, square: square as Square });
            pressRef.current = result.press;
            settledRef.current = null;
            select(result.selection);
          },
          onPieceDragCancel: () => {
            pressRef.current = null;
            select(null);
          },
          onPieceDrop: ({ piece, targetSquare }) => {
            const result = endDrag({
              ...turn(),
              press: pressRef.current,
              selection: selectionRef.current,
              target: targetSquare as Square | null,
              now: performance.now(),
            });
            pressRef.current = null;
            settledRef.current = result.settled ?? null;
            if (result.move) return submit(result.move.from, result.move.to, piece.pieceType);
            select(result.selection);
            return false;
          },
        }}
      />
    </div>
  );
}
