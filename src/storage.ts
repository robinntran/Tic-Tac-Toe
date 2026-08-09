import { EMPTY_STATS, type GameRecord, type Outcome, type Player, type Stats } from './types';

const STATS_KEY = 'ttt.stats.v1';
const HISTORY_KEY = 'ttt.history.v1';
const MAX_HISTORY = 40;

function canUseStorage(): boolean {
  return typeof localStorage !== 'undefined';
}

export function loadStats(): Stats {
  if (!canUseStorage()) return structuredClone(EMPTY_STATS);
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return structuredClone(EMPTY_STATS);
    const parsed = JSON.parse(raw) as Stats;
    if (!parsed?.X || !parsed?.O) return structuredClone(EMPTY_STATS);
    return parsed;
  } catch {
    return structuredClone(EMPTY_STATS);
  }
}

export function saveStats(stats: Stats): void {
  if (!canUseStorage()) return;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function applyOutcomeToStats(
  stats: Stats,
  outcome: Exclude<Outcome, { kind: 'ongoing' }>,
): Stats {
  const next: Stats = {
    X: { ...stats.X },
    O: { ...stats.O },
  };

  switch (outcome.kind) {
    case 'win':
    case 'forfeit': {
      const winner: Player = outcome.winner;
      const loser: Player = winner === 'X' ? 'O' : 'X';
      next[winner].wins += 1;
      next[loser].losses += 1;
      break;
    }
    case 'draw':
      next.X.draws += 1;
      next.O.draws += 1;
      break;
    default: {
      const _exhaustive: never = outcome;
      return _exhaustive;
    }
  }

  return next;
}

export function loadHistory(): GameRecord[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GameRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: GameRecord[]): void {
  if (!canUseStorage()) return;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
}

export function prependHistory(history: GameRecord[], record: GameRecord): GameRecord[] {
  return [record, ...history].slice(0, MAX_HISTORY);
}

export function clearPersistedData(): void {
  if (!canUseStorage()) return;
  localStorage.removeItem(STATS_KEY);
  localStorage.removeItem(HISTORY_KEY);
}

export function createGameId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `game-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
