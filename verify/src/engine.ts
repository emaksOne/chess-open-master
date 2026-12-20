/**
 * Stockfish adapter (npm `stockfish`, lite single-threaded WASM).
 *
 * The package allows only ONE in-process engine per Node process, so this is a
 * module-level singleton with a serial request queue. Scores come back from the
 * side to move's point of view and are converted to White's here.
 */
import { createRequire } from 'node:module';
import type { Score } from './judge';
import type { Evaluation, Evaluator } from './verify-tree';

type Engine = { processCommand(cmd: string): void; terminate(): void };
type InitEngine = (variant: string, onLine: (line: string) => void) => Engine;

let engine: Engine | null = null;
let onLine: (line: string) => void = () => {};
let queue: Promise<unknown> = Promise.resolve();

function getEngine(): Engine {
  if (!engine) {
    const require = createRequire(import.meta.url);
    const init = require('stockfish') as InitEngine;
    engine = init('lite-single', (line) => onLine(line));
    engine.processCommand('uci');
  }
  return engine;
}

const INFO = /^info .*\bscore (cp|mate) (-?\d+)\b.*?(?:\bpv (.+))?$/;

function search(fen: string, depth: number): Promise<Evaluation> {
  const sf = getEngine();
  return new Promise((resolve, reject) => {
    let last: { type: 'cp' | 'mate'; value: number; pv: string[] } | null = null;
    onLine = (line) => {
      const m = line.match(INFO);
      if (m) last = { type: m[1] as 'cp' | 'mate', value: Number(m[2]), pv: m[3] ? m[3].trim().split(/\s+/) : last?.pv ?? [] };
      if (line.startsWith('bestmove')) {
        onLine = () => {};
        if (!last) return reject(new Error(`Stockfish returned no score for ${fen}`));
        const whiteToMove = fen.split(' ')[1] === 'w';
        const value = whiteToMove ? last.value : -last.value;
        const score: Score = { type: last.type, value };
        resolve({ score, pv: last.pv });
      }
    };
    // Clear the hash so each position's eval is independent of search order (deterministic reports).
    sf.processCommand('ucinewgame');
    sf.processCommand(`position fen ${fen}`);
    sf.processCommand(`go depth ${depth}`);
  });
}

/** An Evaluator backed by the singleton engine; requests are serialised. */
export function stockfishEvaluator(depth: number): Evaluator {
  return {
    evaluate(fen) {
      const run = queue.then(() => search(fen, depth));
      queue = run.catch(() => {});
      return run;
    },
  };
}

export function shutdownEngine(): void {
  engine?.terminate();
  engine = null;
}
