import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Board } from '../board/Board';
import { useBoard, usePieceDropHandler, type PieceDropHandler } from '../board/BoardProvider';
import type { Annotation, Square } from '../logic/annotations';
import {
  drillableLines,
  revealMove,
  startDrill,
  submitMove,
  type DrillSession,
  type PlayedMove,
} from '../logic/drill';
import {
  LIVE,
  canStepBack,
  canStepForward,
  jumpTo,
  shownIndex,
  stepBack,
  stepForward,
  type ReviewView,
} from '../logic/moveReview';
import { createStatsStore, type StatsStore } from '../logic/statsStore';
import type { MentionContext } from '../logic/notation';
import { resolvePath, type Goal } from '../logic/tree';
import { getTree } from '../logic/trees';
import { PlyMove, RichText } from '../notation/Notation';
import { useKeyActions } from './keys';
import { GOAL_TEXT, LABEL_TEXT } from './labels';
import type { TabProps } from './types';

const REPLY_DELAY_MS = 400;

let statsStore: StatsStore | null = null;
function getStatsStore(): StatsStore {
  statsStore ??= createStatsStore(window.localStorage);
  return statsStore;
}

type Result = { lineId: string; lineName: string; goal?: Goal; summary: string; mistakes: number; fen: string };
type Feedback = { kind: 'error' | 'info'; text: string } | null;

/** Training (Gym) tab: drill one Line at a time against the computer. */
export function TrainingTab({ opening, role, colour, openInLearning }: TabProps) {
  const tree = getTree(opening, role);
  const lines = useMemo(() => drillableLines(tree), [tree]);
  const [lineChoice, setLineChoice] = useState('');
  const [session, setSession] = useState<DrillSession | null>(null);
  const [played, setPlayed] = useState<PlayedMove[]>([]);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [hint, setHint] = useState<{ level: number; square?: Square }>({ level: 0 });
  const [revealed, setRevealed] = useState<{ ply: number; san: string; from: Square; to: Square } | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  // Which played move the board shows (◀ / ▶). A view only: the drill is never touched.
  const [view, setView] = useState<ReviewView>(LIVE);

  const { setPosition } = useBoard();
  const setPositionRef = useRef(setPosition);
  setPositionRef.current = setPosition;

  const timers = useRef<number[]>([]);
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  /** Adds a played move; the board follows it (see the board effect below). */
  const show = (move: PlayedMove) => setPlayed((p) => [...p, move]);

  /** Shows `moves` one by one, ~400 ms apart, then runs `done`. */
  const animate = (moves: PlayedMove[], done?: () => void) => {
    if (moves.length === 0) {
      done?.();
      return;
    }
    setPending(true);
    moves.forEach((m, i) => {
      timers.current.push(
        window.setTimeout(() => {
          show(m);
          if (i === moves.length - 1) {
            setPending(false);
            done?.();
          }
        }, REPLY_DELAY_MS * (i + 1)),
      );
    });
  };

  const begin = (lineId?: string) => {
    clearTimers();
    const next = startDrill({
      tree,
      stats: getStatsStore().forTree(opening, role),
      rng: Math.random,
      lineId: lineId || undefined,
    });
    setSession(next);
    setPlayed([]);
    setFeedback(null);
    setHint({ level: 0 });
    setRevealed(null);
    setResult(null);
    setPending(false);
    setView(LIVE); // a view left from the last drill could fit the new move list
    animate(next.openingMoves);
  };

  // Start the first drill on mount (re-run safely under StrictMode: begin() resets everything).
  useEffect(() => {
    begin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDrop: PieceDropHandler = ({ from, to }) => {
    if (!session || session.finished || pending) return false;
    const outcome = submitMove(session, { from, to, promotion: 'q' });
    setSession(outcome.session);

    if (outcome.kind === 'illegal') return false;
    if (outcome.kind === 'rejected') {
      setFeedback({ kind: 'error', text: outcome.reason });
      setHint({ level: outcome.hintLevel, square: outcome.hintSquare });
      return false;
    }

    setFeedback(null);
    setHint({ level: 0 });
    setRevealed(null);
    show(outcome.move);
    const replies = outcome.reply ? [outcome.reply] : [];
    if (outcome.kind === 'goalReached') {
      const { line } = outcome.session;
      getStatsStore().record(opening, role, line.id, outcome.mistakes);
      const finish: Result = {
        lineId: line.id,
        lineName: line.name,
        goal: outcome.goal,
        summary: outcome.summary,
        mistakes: outcome.mistakes,
        fen: outcome.session.fen,
      };
      animate(replies, () => setResult(finish));
    } else {
      animate(replies);
    }
    return true;
  };

  // Stable handler that always sees the latest state.
  const dropRef = useRef(handleDrop);
  dropRef.current = handleDrop;
  const stableDrop = useCallback<PieceDropHandler>((m) => dropRef.current(m), []);
  const shown = shownIndex(view, played.length);
  const viewed = shown === null ? undefined : played[shown];
  // Looking at an earlier move rather than the live position.
  const reviewing = shown !== null && shown < played.length - 1;

  // The board takes moves only on the user's turn: not while the opening moves or the
  // computer's reply animate, not while reviewing earlier moves, and not once the drill has ended.
  const yourTurn = session !== null && !session.finished && !pending;
  usePieceDropHandler(yourTurn && !reviewing ? stableDrop : null);

  // The board shows the viewed move. Live, it also shows the hint highlight and the revealed
  // move, which belong to the live position only.
  useEffect(() => {
    if (reviewing && viewed) {
      setPositionRef.current(viewed.fen, viewed.moveHistory, viewed.annotation);
      return;
    }
    const live: Annotation = {
      highlights: hint.square && !revealed ? [{ square: hint.square, color: 'blue' }] : [],
      arrows: revealed ? [{ from: revealed.from, to: revealed.to, color: 'green' }] : [],
    };
    if (viewed) setPositionRef.current(viewed.fen, viewed.moveHistory, mergeAnnotations(viewed.annotation, live));
    else setPositionRef.current(startFen(), [], live);
  }, [reviewing, viewed, hint, revealed]);

  // Stepping is disabled while moves animate, so the animation and the review never fight over the board.
  const review = (update: (v: ReviewView, count: number) => ReviewView) => {
    if (!pending) setView((v) => update(v, played.length));
  };
  const backDisabled = pending || !canStepBack(view, played.length);
  const forwardDisabled = pending || !canStepForward(view, played.length);
  useKeyActions({
    ArrowLeft: () => review(stepBack),
    ArrowRight: () => review(stepForward),
    Home: () => review((_, n) => jumpTo(0, n)),
    End: () => review(() => LIVE),
  });

  // Keep the viewed row of the move log in sight (scrolls the log only, not the page).
  const movesRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = movesRef.current;
    const row = shown === null ? null : (list?.children[shown] as HTMLElement | undefined);
    if (!list || !row) return;
    const top = row.offsetTop; // the list is the rows' offset parent
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + row.offsetHeight - list.clientHeight;
  }, [shown, played.length]);

  const onShowMove = () => {
    if (!session) return;
    const move = revealMove(session);
    setRevealed({ ...move, ply: session.moveHistory.length });
  };

  // Piece mentions take their colour from the position the text belongs to, then from the line's end.
  const lineFinalFen = useMemo(
    () => (session ? resolvePath(tree, session.line.path).fen : undefined),
    [tree, session?.line],
  );
  const contextAt = (fen: string | undefined): MentionContext => ({ fen, finalFen: lineFinalFen, student: colour });
  const resultContext: MentionContext | undefined = result ? { fen: result.fen, finalFen: result.fen, student: colour } : undefined;

  return (
    <div className="tab-layout">
      <div className="learning-main">
        <Board orientation={colour} />
        <div className="nav-controls">
          <button type="button" title="First move (Home)" disabled={backDisabled} onClick={() => review((_, n) => jumpTo(0, n))}>
            ⏮
          </button>
          <button type="button" title="Previous move (←)" disabled={backDisabled} onClick={() => review(stepBack)}>
            ◀
          </button>
          <button type="button" title="Next move (→)" disabled={forwardDisabled} onClick={() => review(stepForward)}>
            ▶
          </button>
          <button type="button" title="Back to the game (End)" disabled={forwardDisabled} onClick={() => review(() => LIVE)}>
            ⏭
          </button>
        </div>

        {reviewing && viewed && (
          <div className="drill-status reviewing">
            <span>
              Reviewing move <PlyMove ply={viewed.moveHistory.length - 1} san={viewed.san} label={viewed.label} /> —
              press ▶ or → to step forward, ⏭ or End to return to the game.
            </span>
          </div>
        )}

        {result ? (
          <section className="result-card">
            <h3>
              {result.goal ? GOAL_TEXT[result.goal.kind] : 'Line complete'}
              <span className="result-line">
                {' · '}
                <RichText text={result.lineName} context={resultContext} />
              </span>
            </h3>
            <p>
              <RichText text={result.summary} context={resultContext} />
            </p>
            <p className={result.mistakes === 0 ? 'result-clean' : 'result-mistakes'}>
              {result.mistakes === 0
                ? 'Clean run — no mistakes.'
                : `${result.mistakes} mistake${result.mistakes === 1 ? '' : 's'}.`}
            </p>
            <div className="result-actions">
              <button type="button" className="primary" onClick={() => begin(lineChoice)}>
                Next drill
              </button>
              <button type="button" onClick={() => begin(result.lineId)}>
                Retry this line
              </button>
              <button type="button" onClick={() => openInLearning(result.lineId)}>
                Open in Learning
              </button>
            </div>
          </section>
        ) : reviewing ? null : (
          <div className="drill-status">
            {pending ? (
              <span className="placeholder">Computer is moving…</span>
            ) : yourTurn ? (
              <span>
                Your move ({colour}). {hint.level >= 1 && hint.square && <>Hint: move the piece on {hint.square}.</>}
              </span>
            ) : null}
            {hint.level >= 2 && !revealed && (
              <button type="button" onClick={onShowMove}>
                Show move
              </button>
            )}
            {revealed && (
              <span className="revealed">
                The move is <PlyMove ply={revealed.ply} san={revealed.san} />.
              </span>
            )}
          </div>
        )}

        {feedback && !reviewing && (
          <div className={`drill-feedback ${feedback.kind}`}>
            ✗ <RichText text={feedback.text} context={contextAt(session?.fen)} interactive />
          </div>
        )}

        {viewed && (
          <section className="explanation">
            <h3 className={`label-${viewed.label}`}>
              <PlyMove ply={viewed.moveHistory.length - 1} san={viewed.san} label={viewed.label} />
              {LABEL_TEXT[viewed.label] && <span className="label-text"> · {LABEL_TEXT[viewed.label]}</span>}
            </h3>
            <p>
              <RichText text={viewed.explanation} context={contextAt(viewed.fen)} interactive />
            </p>
          </section>
        )}
      </div>

      <aside className="tab-side training-side">
        <label className="line-select">
          Line{' '}
          <select
            value={lineChoice}
            onChange={(e) => {
              setLineChoice(e.target.value);
              begin(e.target.value);
            }}
          >
            <option value="">Any (focus on weak lines)</option>
            {lines.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        {session && (
          <p className="drill-line">
            Drilling:{' '}
            <strong>
              <RichText text={session.line.name} context={contextAt(lineFinalFen)} />
            </strong>
            {session.mistakes > 0 && <span className="result-mistakes"> · mistakes: {session.mistakes}</span>}
          </p>
        )}
        <ol className="drill-moves" ref={movesRef}>
          {played.map((m, i) => (
            <li key={i} className={`label-${m.label}${i === shown ? ' current' : ''}`}>
              <button
                type="button"
                className="line-move"
                title="Show this move on the board"
                onClick={() => review((_, n) => jumpTo(i, n))}
              >
                <PlyMove ply={m.moveHistory.length - 1} san={m.san} label={m.label} />
              </button>{' '}
              <RichText text={m.explanation} context={contextAt(m.fen)} interactive />
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => begin(lineChoice)}>
          Restart drill
        </button>
      </aside>
    </div>
  );
}

function startFen(): string {
  return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
}

function mergeAnnotations(a: Annotation, b: Annotation): Annotation {
  return {
    arrows: [...(a.arrows ?? []), ...(b.arrows ?? [])],
    highlights: [...(a.highlights ?? []), ...(b.highlights ?? [])],
  };
}
