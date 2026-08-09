import { describe, expect, it } from 'vitest';
import {
  createUltimateState,
  isUltimateMoveLegal,
  playUltimateMove,
  type UltimateState,
} from './ultimate';

/** Win the top row of a small board, assuming free choice and X to move. */
function claimBoardTopRow(state: UltimateState, boardIndex: number): UltimateState {
  let next: UltimateState = {
    ...state,
    activeBoard: null,
    current: 'X',
    outcome: { kind: 'ongoing' },
  };
  next = playUltimateMove(next, boardIndex, 0);
  next = {
    ...next,
    activeBoard: boardIndex,
    current: 'X',
    outcome: { kind: 'ongoing' },
  };
  next = playUltimateMove(next, boardIndex, 1);
  next = {
    ...next,
    activeBoard: boardIndex,
    current: 'X',
    outcome: { kind: 'ongoing' },
  };
  return playUltimateMove(next, boardIndex, 2);
}

describe('ultimate tic-tac-toe', () => {
  it('allows the first move on any board', () => {
    const state = createUltimateState();
    expect(isUltimateMoveLegal(state, 4, 0)).toBe(true);
    expect(isUltimateMoveLegal(state, 0, 8)).toBe(true);
  });

  it('sends the opponent to the board matching the played cell', () => {
    const after = playUltimateMove(createUltimateState(), 0, 4);
    expect(after.activeBoard).toBe(4);
    expect(after.boards[0][4]).toBe('X');
    expect(after.current).toBe('O');
  });

  it('rejects moves outside the active board', () => {
    const mid = playUltimateMove(createUltimateState(), 0, 1);
    expect(isUltimateMoveLegal(mid, 2, 0)).toBe(false);
    expect(isUltimateMoveLegal(mid, 1, 0)).toBe(true);
  });

  it('claims a small board when a local line is completed', () => {
    const state = claimBoardTopRow(createUltimateState(), 0);
    expect(state.boardWinners[0]).toBe('X');
  });

  it('opens free choice when the destination board is already claimed', () => {
    let state = createUltimateState();
    state = playUltimateMove(state, 8, 0); // -> 0
    state = playUltimateMove(state, 0, 8); // -> 8
    state = playUltimateMove(state, 8, 1); // -> 1
    state = playUltimateMove(state, 1, 8); // -> 8
    state = playUltimateMove(state, 8, 2); // X wins board 8, -> 2
    expect(state.boardWinners[8]).toBe('X');

    state = playUltimateMove(state, 2, 8); // O plays cell 8 -> claimed board 8
    expect(state.activeBoard).toBeNull();
    expect(state.current).toBe('X');
    expect(isUltimateMoveLegal(state, 3, 3)).toBe(true);
  });

  it('detects a meta-board win', () => {
    let state = createUltimateState();
    state = claimBoardTopRow(state, 0);
    state = claimBoardTopRow(state, 1);
    state = claimBoardTopRow(state, 2);

    expect(state.outcome.kind).toBe('win');
    if (state.outcome.kind === 'win') {
      expect(state.outcome.winner).toBe('X');
      expect(state.outcome.line).toEqual([0, 1, 2]);
    }
  });
});
