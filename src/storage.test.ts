import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyOutcomeToStats,
  clearPersistedData,
  loadHistory,
  loadStats,
  prependHistory,
  saveHistory,
  saveStats,
} from './storage';
import { EMPTY_STATS, type GameRecord } from './types';

describe('storage', () => {
  beforeEach(() => {
    clearPersistedData();
  });

  it('starts with empty stats and history', () => {
    expect(loadStats()).toEqual(EMPTY_STATS);
    expect(loadHistory()).toEqual([]);
  });

  it('persists stats updates for wins and draws', () => {
    const afterWin = applyOutcomeToStats(EMPTY_STATS, {
      kind: 'win',
      winner: 'X',
      line: [0, 1, 2],
    });
    expect(afterWin.X.wins).toBe(1);
    expect(afterWin.O.losses).toBe(1);

    const afterDraw = applyOutcomeToStats(afterWin, { kind: 'draw' });
    saveStats(afterDraw);
    expect(loadStats()).toEqual(afterDraw);
  });

  it('prepends game history and caps length', () => {
    const make = (id: string): GameRecord => ({
      id,
      mode: 'classic',
      startedAt: 1,
      finishedAt: 2,
      outcome: { kind: 'draw' },
      moves: [],
    });

    let history = prependHistory([], make('a'));
    history = prependHistory(history, make('b'));
    expect(history.map((g) => g.id)).toEqual(['b', 'a']);

    saveHistory(history);
    expect(loadHistory().map((g) => g.id)).toEqual(['b', 'a']);
  });
});
