export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];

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

export interface GameResult {
  winner: Player | null;
  line: readonly [number, number, number] | null;
  isDraw: boolean;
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
 * Returns the same board reference when the move is illegal (occupied cell,
 * out-of-range index, or a game that is already over).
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
