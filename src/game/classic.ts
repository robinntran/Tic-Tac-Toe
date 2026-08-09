import { WINNING_LINES, type Board, type Cell, type GameResult, type Player } from './types';

export type { Board, Cell, GameResult, Player };

export function createEmptyBoard(): Board {
  return Array<Cell>(9).fill(null);
}

/** Evaluate the board for a winner, a draw, or an in-progress game. */
export function evaluateBoard(board: Board): GameResult {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line, isDraw: false };
    }
  }

  const isDraw = board.every((cell) => cell !== null);
  return { winner: null, line: null, isDraw };
}

/**
 * Return a new board with `player`'s mark placed at `index`.
 * Returns the same board reference when the move is illegal.
 */
export function playMove(board: Board, index: number, player: Player): Board {
  if (index < 0 || index >= board.length) return board;
  if (board[index] !== null) return board;
  if (evaluateBoard(board).winner !== null) return board;

  const next = board.slice();
  next[index] = player;
  return next;
}

export function nextPlayer(current: Player): Player {
  return current === 'X' ? 'O' : 'X';
}

export function emptyCells(board: Board): number[] {
  const indices: number[] = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) indices.push(i);
  }
  return indices;
}
