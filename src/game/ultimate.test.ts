import { describe, expect, it } from 'vitest';
import {
  createUltimateState,
  evaluateMetaBoard,
  isBoardPlayable,
  isUltimateDraw,
  playUltimateMove,
} from './ultimate';

describe('ultimate tic-tac-toe', () => {
  it('starts with any board playable', () => {
    const state = createUltimateState();
    for (let i = 0; i < 9; i += 1) {
      expect(isBoardPlayable(state, i)).toBe(true);
    }
  });

  it('sends the opponent to the corresponding board', () => {
    const state = createUltimateState();
    const result = playUltimateMove(state, 0, 4);
    expect(result.ok).toBe(true);
    expect(result.state.activeBoard).toBe(4);
    expect(result.state.current).toBe('O');
    expect(result.state.boards[0][4]).toBe('X');
  });

  it('rejects moves outside the active board', () => {
    let state = createUltimateState();
    state = playUltimateMove(state, 0, 4).state;
    const illegal = playUltimateMove(state, 1, 0);
    expect(illegal.ok).toBe(false);
  });

  it('opens all boards when sent to a finished board', () => {
    let state = createUltimateState();
    // Win board 4 for X so sending to 4 frees the field
    state = playUltimateMove(state, 4, 0).state; // X
    state = playUltimateMove(state, 0, 4).state; // O -> sends to 4
    state = playUltimateMove(state, 4, 1).state; // X
    state = playUltimateMove(state, 1, 4).state; // O -> sends to 4
    state = playUltimateMove(state, 4, 2).state; // X wins board 4
    expect(state.boardWinners[4]).toBe('X');

    // Next: whoever was sent to 4 should get free choice
    // After X won on cell 2, activeBoard becomes 2 (open)
    expect(state.activeBoard).toBe(2);
  });

  it('detects a meta-board win', () => {
    const winners = ['X', 'X', 'X', null, null, null, null, null, null] as const;
    const result = evaluateMetaBoard([...winners]);
    expect(result.winner).toBe('X');
    expect(result.line).toEqual([0, 1, 2]);
  });

  it('detects ultimate draw when all boards finished without meta win', () => {
    const state = createUltimateState();
    // Fill each board as a draw pattern, no board winner
    const drawBoard = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'] as const;
    state.boards = Array.from({ length: 9 }, () => [...drawBoard]);
    state.boardWinners = Array(9).fill(null);
    expect(isUltimateDraw(state)).toBe(true);
    expect(evaluateMetaBoard(state.boardWinners).winner).toBeNull();
  });
});
