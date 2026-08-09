import type { Board, Cell, Outcome, Player } from './types';

export type { Board, Cell, Outcome, Player };

export const WINNING_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): Board {
  return Array<Cell>(9).fill(null);
}

/** Evaluate a classic 3×3 board for a winner, draw, or in-progress game. */
export function evaluateBoard(board: Board): Outcome {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { kind: 'win', winner: board[a], line };
    }
  }

  if (board.every((cell) => cell !== null)) {
    return { kind: 'draw' };
  }

  return { kind: 'ongoing' };
}

/**
 * Return a new board with `player`'s mark at `index`.
 * Returns the same board reference when the move is illegal.
 */
export function playMove(board: Board, index: number, player: Player): Board {
  if (index < 0 || index >= board.length) return board;
  if (board[index] !== null) return board;
  if (evaluateBoard(board).kind !== 'ongoing') return board;

  const next = board.slice();
  next[index] = player;
  return next;
}

export function nextPlayer(current: Player): Player {
  return current === 'X' ? 'O' : 'X';
}

export function opponent(player: Player): Player {
  return nextPlayer(player);
}
