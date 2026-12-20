/**
 * `npm run verify` — checks every registered repertoire tree against chess.js and Stockfish.
 * Exit code 1 if anything fails. Run with --help for options.
 */
import { parseArgs } from 'node:util';
import { colourFor, selectionKey } from '../../client/src/logic/openings';
import { allTrees } from '../../client/src/logic/trees/index';
import { DEFAULT_CONFIG, type VerifyConfig } from './judge';
import { shutdownEngine, stockfishEvaluator } from './engine';
import { formatTreeReport } from './report';
import { verifyTree } from './verify-tree';

const HELP = `Usage: npm run verify -- [options]

  --depth N          Stockfish depth per position            (default ${DEFAULT_CONFIG.depth})
  --max-loss CP      good/alternative/punish may lose ≤ CP    (default ${DEFAULT_CONFIG.maxLossCp})
  --mistake-gap CP   mistake must be ≥ CP worse than reference (default ${DEFAULT_CONFIG.minMistakeGapCp})
  --decisive CP      a good move leaving the mover ≥ CP ahead is never flagged (default ${DEFAULT_CONFIG.decisiveCp})
  --better CP        better-position goal needs user eval ≥ CP (default ${DEFAULT_CONFIG.minPositionCp['better-position']})
  --good CP          good-position goal needs user eval ≥ CP (default ${DEFAULT_CONFIG.minPositionCp['good-position']})
  --plies N          engine continuation played before counting material (default ${DEFAULT_CONFIG.continuationPlies})
  --tree KEY         only verify this tree, e.g. vienna:plays (repeatable)
  --verbose          print every line's moves and goal evaluation
  --help`;

const { values } = parseArgs({
  options: {
    depth: { type: 'string' },
    'max-loss': { type: 'string' },
    'mistake-gap': { type: 'string' },
    decisive: { type: 'string' },
    better: { type: 'string' },
    good: { type: 'string' },
    plies: { type: 'string' },
    tree: { type: 'string', multiple: true },
    verbose: { type: 'boolean', default: false },
    help: { type: 'boolean', default: false },
  },
});

if (values.help) {
  console.log(HELP);
  process.exit(0);
}

const num = (v: string | undefined, fallback: number) => {
  if (v === undefined) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`Not a number: ${v}`);
  return n;
};

const config: VerifyConfig = {
  ...DEFAULT_CONFIG,
  depth: num(values.depth, DEFAULT_CONFIG.depth),
  maxLossCp: num(values['max-loss'], DEFAULT_CONFIG.maxLossCp),
  minMistakeGapCp: num(values['mistake-gap'], DEFAULT_CONFIG.minMistakeGapCp),
  decisiveCp: num(values.decisive, DEFAULT_CONFIG.decisiveCp),
  minPositionCp: {
    'better-position': num(values.better, DEFAULT_CONFIG.minPositionCp['better-position']),
    'good-position': num(values.good, DEFAULT_CONFIG.minPositionCp['good-position']),
  },
  continuationPlies: num(values.plies, DEFAULT_CONFIG.continuationPlies),
};

const trees = allTrees().filter((t) => !values.tree || values.tree.includes(selectionKey(t.opening, t.role)));
if (trees.length === 0) {
  console.error(`No trees match ${values.tree?.join(', ')}`);
  process.exit(2);
}

const started = Date.now();
console.log(
  `Verifying ${trees.length} tree(s) at depth ${config.depth} ` +
    `(max loss ${config.maxLossCp}cp, mistake gap ${config.minMistakeGapCp}cp, better ${config.minPositionCp['better-position']}cp, good ${config.minPositionCp['good-position']}cp)\n`,
);
const engine = stockfishEvaluator(config.depth);
let failures = 0;
let lines = 0;
try {
  for (const tree of trees) {
    const report = await verifyTree(tree, engine, config);
    console.log(formatTreeReport(report, colourFor(tree.opening, tree.role), values.verbose) + '\n');
    lines += report.lines.length;
    failures += report.lines.reduce((n, l) => n + l.failures.length, 0);
  }
} finally {
  shutdownEngine();
}

const secs = ((Date.now() - started) / 1000).toFixed(1);
console.log(`${failures === 0 ? '✓ OK' : `✗ ${failures} failure(s)`} — ${trees.length} trees, ${lines} lines, ${secs}s`);
process.exit(failures === 0 ? 0 : 1);
