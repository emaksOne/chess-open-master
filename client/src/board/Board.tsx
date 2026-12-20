import { Chessboard } from 'react-chessboard';
import type { Square } from '../logic/annotations';
import type { Colour } from '../logic/openings';
import { useBoard } from './BoardProvider';
import { toBoardDecorations } from './decorations';

const LIGHT = { backgroundColor: '#eeeed2' };
const DARK = { backgroundColor: '#769656' };

/** The chessboard, oriented with the user's colour at the bottom. Reads the shared board store. */
export function Board({ orientation }: { orientation: Colour }) {
  const { state, dropHandlerRef } = useBoard();
  const { arrows, squareStyles } = toBoardDecorations(state.treeAnnotation, state.assistantAnnotation);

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
          onPieceDrop: ({ piece, sourceSquare, targetSquare }) => {
            const handler = dropHandlerRef.current;
            if (!handler || !targetSquare) return false;
            return handler({
              from: sourceSquare as Square,
              to: targetSquare as Square,
              piece: piece.pieceType,
            });
          },
        }}
      />
    </div>
  );
}
