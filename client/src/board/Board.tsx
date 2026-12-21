import { Chess } from 'chess.js';
import { useRef } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Square } from '../logic/annotations';
import { canMove, clickSquare, targetsFrom, type Selection } from '../logic/moveSelection';
import type { Colour } from '../logic/openings';
import { useBoard } from './BoardProvider';
import { toBoardDecorations } from './decorations';

const LIGHT = { backgroundColor: '#eeeed2' };
const DARK = { backgroundColor: '#769656' };

/**
 * The chessboard, oriented with the user's colour at the bottom. Reads the shared board store.
 * When a tab registers a drop handler, the user can drag or click-to-move their pieces on
 * their turn; both submit through that handler.
 */
export function Board({ orientation }: { orientation: Colour }) {
  const { state, dropHandlerRef, setSelection } = useBoard();
  const { arrows, squareStyles } = toBoardDecorations(state.treeAnnotation, state.assistantAnnotation, state.selection);
  const turn = { fen: state.fen, userColour: orientation };
  // A click can follow a drag's drop before React re-renders, so read the selection from a ref.
  const selectionRef = useRef(state.selection);
  selectionRef.current = state.selection;
  const select = (selection: Selection | null) => {
    selectionRef.current = selection;
    setSelection(selection);
  };

  const submit = (from: Square, to: Square, piece: string): boolean => {
    select(null);
    const handler = dropHandlerRef.current;
    if (!handler) return false;
    return handler({ from, to, piece });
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
          canDragPiece: () => dropHandlerRef.current !== null,
          onSquareClick: ({ square }) => {
            const result = clickSquare({
              ...turn,
              selection: selectionRef.current,
              inputAllowed: dropHandlerRef.current !== null,
              clicked: square as Square,
            });
            if (result.move) {
              submit(result.move.from, result.move.to, pieceTypeAt(state.fen, result.move.from));
            } else {
              select(result.selection);
            }
          },
          onPieceDrag: ({ piece, square }) => {
            if (!square || !canMove({ ...turn, inputAllowed: dropHandlerRef.current !== null })) return;
            if (piece.pieceType[0] !== orientation[0]) return;
            const from = square as Square;
            select({ square: from, targets: targetsFrom(state.fen, from) });
          },
          onPieceDragCancel: () => select(null),
          onPieceDrop: ({ piece, sourceSquare, targetSquare }) => {
            // Dropped off the board or back on its square (a jittery click): no move;
            // the click that follows decides the selection.
            if (!targetSquare || targetSquare === sourceSquare) {
              select(null);
              return false;
            }
            return submit(sourceSquare as Square, targetSquare as Square, piece.pieceType);
          },
        }}
      />
    </div>
  );
}

/** react-chessboard's piece code (e.g. `wN`) for the piece on `square`. */
function pieceTypeAt(fen: string, square: Square): string {
  const p = new Chess(fen).get(square);
  return p ? `${p.color}${p.type.toUpperCase()}` : '';
}
