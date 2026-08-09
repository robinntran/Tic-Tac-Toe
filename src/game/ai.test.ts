import { describe, expect, it } from 'vitest';
import {
  chooseAiMove,
  findWinningMove,
  minimaxBestMove,
  perfectPlayDraws,
} from './ai';
import { createEmptyBoard, evaluateBoard, playMove, type Board } from './classic';

describe('minimax AI correctness', () => {
  it('takes an immediate winning move', () => {
    const board: Board = ['X', 'X', null, 'O', 'O', null, null, null, null];
    expect(minimaxBestMove(board, 'X')).toBe(2);
  });

  it('blocks an opponent win when it cannot win itself', () => {
    const board: Board = ['O', 'O', null, 'X', null, null, null, null, 'X'];
    expect(minimaxBestMove(board, 'X')).toBe(2);
  });

  it('prefers center on an empty board', () => {
    expect(minimaxBestMove(createEmptyBoard(), 'X')).toBe(4);
  });

  it('never loses against itself (perfect play draws)', () => {
    expect(perfectPlayDraws()).toBe(true);
  });

  it('hard AI as O never loses against a weak deterministic X', () => {
    for (let game = 0; game < 20; game += 1) {
      let board = createEmptyBoard();
      let current: 'X' | 'O' = 'X';

      while (true) {
        const open = board
          .map((cell, i) => (cell === null ? i : -1))
          .filter((i) => i >= 0);
        if (open.length === 0) break;

        const move =
          current === 'O'
            ? minimaxBestMove(board, 'O')
            : open[game % open.length];
        board = playMove(board, move, current);
        const result = evaluateBoard(board);
        if (result.winner || result.isDraw) break;
        current = current === 'X' ? 'O' : 'X';
      }

      expect(evaluateBoard(board).winner).not.toBe('X');
    }
  });

  it('findWinningMove returns the winning cell', () => {
    const board: Board = ['X', 'X', null, 'O', null, null, null, null, 'O'];
    expect(findWinningMove(board, 'X')).toBe(2);
    expect(findWinningMove(board, 'O')).toBeNull();
  });
});

describe('chooseAiMove difficulties', () => {
  it('easy returns a legal move', () => {
    const board = playMove(createEmptyBoard(), 0, 'X');
    const move = chooseAiMove(board, 'O', 'easy');
    expect(board[move]).toBeNull();
  });

  it('medium takes a winning move when available', () => {
    const board: Board = ['O', 'O', null, 'X', 'X', null, null, null, null];
    expect(chooseAiMove(board, 'O', 'medium')).toBe(2);
  });

  it('medium blocks when it cannot win', () => {
    const board: Board = ['X', 'X', null, 'O', null, null, null, null, null];
    expect(chooseAiMove(board, 'O', 'medium')).toBe(2);
  });

  it('hard matches minimax', () => {
    const board: Board = ['X', null, null, null, 'O', null, null, null, 'X'];
    expect(chooseAiMove(board, 'O', 'hard')).toBe(minimaxBestMove(board, 'O'));
  });
});
