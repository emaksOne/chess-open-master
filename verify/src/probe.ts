/**
 * Authoring helper: `npm run probe -w verify -- "e4 e5 Nf3" ["e4 c5" ...] [--all] [--depth N]`
 * Prints the Stockfish eval (White POV, centipawns) and best line for each SAN sequence;
 * with --all, also the eval after every legal move in that position (worst-for-mover first).
 */
import { parseArgs } from 'node:util';
import { Chess } from 'chess.js';
import { shutdownEngine, stockfishEvaluator } from './engine';
import { formatScore, toCp } from './judge';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { all: { type: 'boolean', default: false }, depth: { type: 'string', default: '14' } },
});
const engine = stockfishEvaluator(Number(values.depth));
try {
  for (const seq of positionals) {
    const game = new Chess();
    for (const san of seq.split(/\s+/).filter(Boolean)) game.move(san);
    const { score, pv } = await engine.evaluate(game.fen());
    const line = new Chess(game.fen());
    const sans = pv.slice(0, 8).map((u) => line.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san);
    console.log(`${seq || '(start)'}  =>  ${formatScore(score)}  ${sans.join(' ')}`);
    if (values.all) {
      const rows: [string, number][] = [];
      for (const mv of game.moves()) {
        const next = new Chess(game.fen());
        next.move(mv);
        rows.push([mv, next.isCheckmate() ? (game.turn() === 'w' ? 99999 : -99999) : toCp((await engine.evaluate(next.fen())).score)]);
      }
      rows.sort((a, b) => (game.turn() === 'w' ? a[1] - b[1] : b[1] - a[1]));
      console.log('   ' + rows.map(([mv, cp]) => `${mv}:${cp}`).join(' '));
    }
  }
} finally {
  shutdownEngine();
}
