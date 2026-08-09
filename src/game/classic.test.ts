import { describe, expect, it } from 'vitest';
import {
  createEmptyBoard,
  evaluateBoard,
  nextPlayer,
  playMove,
  type Board,
} from './classic';

describe('createEmptyBoard', () => {
  it('creates a 9-cell board of nulls', () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(9);
    expect(board.every((cell) => cell === null)).toBe(true);
  });
});

describe('playMove', () => {
  it('places a mark on an empty cell', () => {
    const board = playMove(createEmptyBoard(), 4, 'X');
    expect(board[4]).toBe('X');
  });

  it('does not mutate the original board', () => {
    const board = createEmptyBoard();
    const next = playMove(board, 0, 'X');
    expect(board[0]).toBeNull();
    expect(next).not.toBe(board);
  });

  it('rejects moves on an occupied cell', () => {
    const board = playMove(createEmptyBoard(), 0, 'X');
    const same = playMove(board, 0, 'O');
    expect(same).toBe(board);
  });

  it('rejects out-of-range indices', () => {
    const board = createEmptyBoard();
    expect(playMove(board, -1, 'X')).toBe(board);
    expect(playMove(board, 9, 'X')).toBe(board);
  });

  it('rejects moves after the game is won', () => {
    const board: Board = ['X', 'X', 'X', null, null, null, null, null, null];
    const after = playMove(board, 4, 'O');
    expect(after).toBe(board);
  });
});

describe('evaluateBoard — win detection', () => {
  it('detects a row win', () => {
    const board: Board = ['O', 'O', 'O', 'X', 'X', null, null, null, null];
    const result = evaluateBoard(board);
    expect(result.winner).toBe('O');
    expect(result.line).toEqual([0, 1, 2]);
    expect(result.isDraw).toBe(false);
  });

  it('detects a column win', () => {
    const board: Board = ['X', 'O', null, 'X', 'O', null, 'X', null, null];
    const result = evaluateBoard(board);
    expect(result.winner).toBe('X');
    expect(result.line).toEqual([0, 3, 6]);
  });

  it('detects a diagonal win', () => {
    const board: Board = ['X', 'O', 'O', null, 'X', null, null, null, 'X'];
    const result = evaluateBoard(board);
    expect(result.winner).toBe('X');
    expect(result.line).toEqual([0, 4, 8]);
  });

  it('reports in-progress games', () => {
    const result = evaluateBoard(createEmptyBoard());
    expect(result.winner).toBeNull();
    expect(result.isDraw).toBe(false);
  });
});

describe('evaluateBoard — draw detection', () => {
  it('detects a draw when the board is full with no winner', () => {
    const board: Board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    const result = evaluateBoard(board);
    expect(result.winner).toBeNull();
    expect(result.isDraw).toBe(true);
  });

  it('does not report a draw when empty cells remain', () => {
    const board: Board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', null];
    expect(evaluateBoard(board).isDraw).toBe(false);
  });
});

describe('nextPlayer', () => {
  it('alternates between X and O', () => {
    expect(nextPlayer('X')).toBe('O');
    expect(nextPlayer('O')).toBe('X');
  });
});
