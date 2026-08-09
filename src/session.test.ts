import { describe, expect, it } from 'vitest';
import {
  applyClassicMove,
  applyForfeit,
  applyUltimateCell,
  createSession,
  currentOutcome,
  replayMoves,
} from './session';

describe('session', () => {
  it('plays a classic game through to a win', () => {
    let snap = createSession('classic');
    snap = applyClassicMove(snap, 0)!;
    snap = applyClassicMove(snap, 3)!;
    snap = applyClassicMove(snap, 1)!;
    snap = applyClassicMove(snap, 4)!;
    snap = applyClassicMove(snap, 2)!;

    expect(currentOutcome(snap)).toEqual({
      kind: 'win',
      winner: 'X',
      line: [0, 1, 2],
    });
    expect(snap.moves).toHaveLength(5);
  });

  it('forfeits the current player on timeout', () => {
    const snap = applyForfeit(createSession('classic'));
    expect(snap).not.toBeNull();
    expect(currentOutcome(snap!)).toEqual({
      kind: 'forfeit',
      winner: 'O',
      forfeitedBy: 'X',
    });
  });

  it('records ultimate moves and replays them', () => {
    let snap = createSession('ultimate');
    snap = applyUltimateCell(snap, 4, 4)!;
    snap = applyUltimateCell(snap, 4, 0)!;

    const replayed = replayMoves('ultimate', snap.moves);
    expect(replayed.ultimate.boards[4][4]).toBe('X');
    expect(replayed.ultimate.boards[4][0]).toBe('O');
    expect(replayed.ultimate.activeBoard).toBe(0);
  });

  it('replays a partial classic history', () => {
    const moves = [
      { mode: 'classic' as const, index: 0, player: 'X' as const },
      { mode: 'classic' as const, index: 4, player: 'O' as const },
      { mode: 'classic' as const, index: 1, player: 'X' as const },
    ];
    const mid = replayMoves('classic', moves, 2);
    expect(mid.classic.board[0]).toBe('X');
    expect(mid.classic.board[4]).toBe('O');
    expect(mid.classic.board[1]).toBeNull();
    expect(mid.classic.current).toBe('X');
  });
});
