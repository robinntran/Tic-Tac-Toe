import { useRef, useState } from 'react';
import {
  applyClassicMove,
  applyForfeit,
  applyUltimateCell,
  createSession,
  currentOutcome,
  currentPlayer,
  type SessionSnapshot,
} from './session';
import {
  applyOutcomeToStats,
  createGameId,
  loadHistory,
  loadStats,
  prependHistory,
  saveHistory,
  saveStats,
} from './storage';
import type {
  GameMode,
  GameRecord,
  Outcome,
  Player,
  PlayerRecord,
  Stats,
  TimerSeconds,
} from './types';

export interface TimerConfig {
  enabled: boolean;
  seconds: TimerSeconds;
}

interface HistoryStacks {
  past: SessionSnapshot[];
  present: SessionSnapshot;
  future: SessionSnapshot[];
}

function pushSnapshot(stacks: HistoryStacks, next: SessionSnapshot): HistoryStacks {
  return {
    past: [...stacks.past, stacks.present],
    present: next,
    future: [],
  };
}

function outcomeFinished(outcome: Outcome): outcome is Exclude<Outcome, { kind: 'ongoing' }> {
  return outcome.kind !== 'ongoing';
}

function reverseOutcome(stats: Stats, outcome: Exclude<Outcome, { kind: 'ongoing' }>): Stats {
  const next: Stats = {
    X: { ...stats.X },
    O: { ...stats.O },
  };

  const dec = (record: PlayerRecord, key: keyof PlayerRecord) => {
    record[key] = Math.max(0, record[key] - 1);
  };

  switch (outcome.kind) {
    case 'win':
    case 'forfeit': {
      const winner: Player = outcome.winner;
      const loser: Player = winner === 'X' ? 'O' : 'X';
      dec(next[winner], 'wins');
      dec(next[loser], 'losses');
      break;
    }
    case 'draw':
      dec(next.X, 'draws');
      dec(next.O, 'draws');
      break;
    default: {
      const _exhaustive: never = outcome;
      return _exhaustive;
    }
  }

  return next;
}

function pulseFromOutcome(outcome: Exclude<Outcome, { kind: 'ongoing' }>): 'X' | 'O' | 'draw' {
  switch (outcome.kind) {
    case 'win':
    case 'forfeit':
      return outcome.winner;
    case 'draw':
      return 'draw';
    default: {
      const _exhaustive: never = outcome;
      return _exhaustive;
    }
  }
}

export function useGameController() {
  const [mode, setMode] = useState<GameMode>('classic');
  const [stacks, setStacks] = useState<HistoryStacks>(() => ({
    past: [],
    present: createSession('classic'),
    future: [],
  }));
  const stacksRef = useRef(stacks);

  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [history, setHistory] = useState<GameRecord[]>(() => loadHistory());
  const [timer, setTimer] = useState<TimerConfig>({ enabled: false, seconds: 15 });
  const [scorePulse, setScorePulse] = useState<'X' | 'O' | 'draw' | null>(null);
  const recordedRef = useRef<string | null>(null);

  const snapshot = stacks.present;
  const outcome = currentOutcome(snapshot);
  const player = currentPlayer(snapshot);
  const gameOver = outcome.kind !== 'ongoing';
  const turnKey = `${mode}:${player}:${snapshot.moves.length}:${timer.seconds}`;

  const persistIfFinished = (next: SessionSnapshot) => {
    const nextOutcome = currentOutcome(next);
    if (!outcomeFinished(nextOutcome)) return;
    if (recordedRef.current) return;

    const id = createGameId();
    recordedRef.current = id;
    const record: GameRecord = {
      id,
      mode: next.mode,
      startedAt: next.startedAt,
      finishedAt: Date.now(),
      outcome: nextOutcome,
      moves: next.moves,
    };

    setStats((prev) => {
      const updated = applyOutcomeToStats(prev, nextOutcome);
      saveStats(updated);
      return updated;
    });
    setHistory((prev) => {
      const updated = prependHistory(prev, record);
      saveHistory(updated);
      return updated;
    });
    setScorePulse(pulseFromOutcome(nextOutcome));
    window.setTimeout(() => setScorePulse(null), 700);
  };

  const unpersistIfNeeded = (previous: SessionSnapshot, next: SessionSnapshot) => {
    const prevOutcome = currentOutcome(previous);
    const nextOutcome = currentOutcome(next);
    if (!outcomeFinished(prevOutcome) || outcomeFinished(nextOutcome)) return;
    if (!recordedRef.current) return;

    const id = recordedRef.current;
    recordedRef.current = null;

    setStats((prev) => {
      const updated = reverseOutcome(prev, prevOutcome);
      saveStats(updated);
      return updated;
    });
    setHistory((prev) => {
      const updated = prev.filter((game) => game.id !== id);
      saveHistory(updated);
      return updated;
    });
  };

  const replaceStacks = (next: HistoryStacks) => {
    stacksRef.current = next;
    setStacks(next);
  };

  function expireTurn() {
    const prev = stacksRef.current;
    const forfeited = applyForfeit(prev.present);
    if (!forfeited) return;
    replaceStacks(pushSnapshot(prev, forfeited));
    persistIfFinished(forfeited);
  }

  function startNewGame(nextMode: GameMode = mode) {
    setMode(nextMode);
    recordedRef.current = null;
    replaceStacks({
      past: [],
      present: createSession(nextMode),
      future: [],
    });
    setScorePulse(null);
  }

  function changeMode(nextMode: GameMode) {
    if (nextMode === mode) return;
    startNewGame(nextMode);
  }

  function playClassicCell(index: number) {
    const prev = stacksRef.current;
    if (currentOutcome(prev.present).kind !== 'ongoing') return;
    const next = applyClassicMove(prev.present, index);
    if (!next) return;
    replaceStacks(pushSnapshot(prev, next));
    persistIfFinished(next);
  }

  function playUltimateCell(boardIndex: number, cellIndex: number) {
    const prev = stacksRef.current;
    if (currentOutcome(prev.present).kind !== 'ongoing') return;
    const next = applyUltimateCell(prev.present, boardIndex, cellIndex);
    if (!next) return;
    replaceStacks(pushSnapshot(prev, next));
    persistIfFinished(next);
  }

  function undo() {
    const prev = stacksRef.current;
    if (prev.past.length === 0) return;
    const past = prev.past.slice();
    const present = past.pop()!;
    unpersistIfNeeded(prev.present, present);
    replaceStacks({
      past,
      present,
      future: [prev.present, ...prev.future],
    });
  }

  function redo() {
    const prev = stacksRef.current;
    if (prev.future.length === 0) return;
    const [present, ...future] = prev.future;
    replaceStacks({
      past: [...prev.past, prev.present],
      present,
      future,
    });
    persistIfFinished(present);
  }

  function updateTimer(partial: Partial<TimerConfig>) {
    setTimer((prev) => ({ ...prev, ...partial }));
  }

  function resetStatsAndHistory() {
    const empty: Stats = {
      X: { wins: 0, losses: 0, draws: 0 },
      O: { wins: 0, losses: 0, draws: 0 },
    };
    setStats(empty);
    setHistory([]);
    saveStats(empty);
    saveHistory([]);
    startNewGame(mode);
  }

  return {
    mode,
    snapshot,
    outcome,
    player,
    gameOver,
    stats,
    history,
    timer,
    turnKey,
    scorePulse,
    canUndo: stacks.past.length > 0,
    canRedo: stacks.future.length > 0,
    changeMode,
    startNewGame,
    playClassicCell,
    playUltimateCell,
    undo,
    redo,
    updateTimer,
    resetStatsAndHistory,
    expireTurn,
  };
}
