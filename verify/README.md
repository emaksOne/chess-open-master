# Content verification (`npm run verify`)

Checks every tree registered in `client/src/logic/trees/index.ts` with chess.js and Stockfish 19
(npm `stockfish`, lite single-thread WASM, in-process singleton). Exit code 1 on any failure.
Takes ~10 s for the whole registry at depth 14; the hash is cleared before every search so results are
deterministic.

```
npm run verify                          # all trees
npm run verify -- --tree vienna:plays   # one tree (repeatable)
npm run verify -- --verbose             # every line's moves and goal evals, not only failures
npm run verify -- --depth 18 --max-loss 100 --mistake-gap 75 --better 50 --decisive 500 --plies 4
npm run probe -w verify -- "e4 e5 Nc3" --all   # authoring helper: eval + best line (+ every legal move)
```

All evals printed in failure messages are labelled with their point of view (mover / user).

## Checks and what the failures mean

| Message | Meaning / fix |
|---|---|
| `illegal move X in this position (subtree not checked)` | SAN is not legal after the preceding moves. |
| `good\|alternative\|punish move loses N for the mover (max M)` | Eval for the side making the move dropped by more than `--max-loss` vs Stockfish's best move. Not flagged if the mover still stands ≥ `--decisive` (e.g. a slower but still winning mate). |
| `mistake is not clearly worse than X: gap N < M` | A `mistake` must leave the mover at least `--mistake-gap` worse than the best non-mistake sibling at the same parent (the tree's recommended move), or than Stockfish's best move if there is no such sibling. Relabel it `neutral`, or pick a genuine mistake. |
| `leaf has no goal` | Every line must end in a Goal. |
| `mate goal: leaf is not checkmate` / `…the user is mated` | A `mate` leaf must be the mating move, delivered by the user's colour. |
| `win-queen\|win-rook\|win-material goal: no … swing` | See below. |
| `better-position goal: eval … is below +B` | Leaf eval for the user's colour must be ≥ `--better`. Use for lines where the opponent erred. |
| `good-position goal: eval … is below -G (user is worse)` | Sound main lines / sidelines: leaf eval for the user's colour must be ≥ `--good` (default −0.30, i.e. not worse). |
| `tree colour is …` | `colour` disagrees with `colourFor(opening, role)`. |

`neutral` moves are not label-checked.

### Material goals (leaf may be mid-exchange)

Stockfish's principal variation from the leaf is played out for `--plies` half-moves (default 4) and
material is then counted (P=1, N=B=3, R=5, Q=9) from the user's side. The goal holds if the user's material
lead is ≥ 5 (win-queen), ≥ 2 (win-rook — a fork that nets the exchange-plus), ≥ 2 (win-material), **or**, as a
fallback when the win lies beyond the continuation, the eval for the user is ≥ +6.00 / +3.00 / +2.00.
A forced mate for the user also satisfies it.

Code: pure judgements in `src/judge.ts` (unit-tested with fixed evals), the tree walk in
`src/verify-tree.ts` (tested with a fake engine), Stockfish I/O in `src/engine.ts`.
