import { createEmptyBoard, evaluateBoard, playMove } from './classic';
import type { Board, Cell, GameResult, Player } from './types';

/** Nine classic boards; index is the meta-cell (0–8). */
export type UltimateBoards = Board[];

export interface UltimateState {
  boards: UltimateBoards;
  /** Which small board must be played next; null means any open board. */
  activeBoard: number | null;
  current: Player;
  /** Winner of each small board (null = unfinished / drawn small board). */
  boardWinners: Cell[];
}

export function createUltimateState(): UltimateState {
  return {
    boards: Array.from({ length: 9 }, () => createEmptyBoard()),
    activeBoard: null,
    current: 'X',
    boardWinners: Array<Cell>(9).fill(null),
  };
}

export function evaluateMetaBoard(boardWinners: Cell[]): GameResult {
  return evaluateBoard(boardWinners);
}

export function isBoardPlayable(state: UltimateState, boardIndex: number): boolean {
  if (boardIndex < 0 || boardIndex > 8) return false;
  if (state.boardWinners[boardIndex] !== null) return false;
  if (evaluateBoard(state.boards[boardIndex]).isDraw) return false;
  if (state.activeBoard === null) return true;
  return state.activeBoard === boardIndex;
}

export interface UltimateMoveResult {
  state: UltimateState;
  /** True when the move was applied. */
  ok: boolean;
  smallWin: Player | null;
  metaResult: GameResult;
}

/**
 * Place `player` in `boardIndex`/`cellIndex`.
 * Illegal moves return `{ ok: false }` with the original state.
 */
export function playUltimateMove(
  state: UltimateState,
  boardIndex: number,
  cellIndex: number,
  player: Player = state.current,
): UltimateMoveResult {
  const metaBefore = evaluateMetaBoard(state.boardWinners);
  if (metaBefore.winner || metaBefore.isDraw) {
    return { state, ok: false, smallWin: null, metaResult: metaBefore };
  }
  if (player !== state.current) {
    return { state, ok: false, smallWin: null, metaResult: metaBefore };
  }
  if (!isBoardPlayable(state, boardIndex)) {
    return { state, ok: false, smallWin: null, metaResult: metaBefore };
  }

  const board = state.boards[boardIndex];
  const nextBoard = playMove(board, cellIndex, player);
  if (nextBoard === board) {
    return { state, ok: false, smallWin: null, metaResult: metaBefore };
  }

  const boards = state.boards.slice();
  boards[boardIndex] = nextBoard;

  const boardWinners = state.boardWinners.slice();
  const smallResult = evaluateBoard(nextBoard);
  let smallWin: Player | null = null;
  if (smallResult.winner) {
    boardWinners[boardIndex] = smallResult.winner;
    smallWin = smallResult.winner;
  }

  const metaResult = evaluateMetaBoard(boardWinners);
  const nextActive =
    metaResult.winner || metaResult.isDraw
      ? null
      : isBoardOpen(boards, boardWinners, cellIndex)
        ? cellIndex
        : null;

  return {
    ok: true,
    smallWin,
    metaResult,
    state: {
      boards,
      boardWinners,
      activeBoard: nextActive,
      current: metaResult.winner || metaResult.isDraw ? player : player === 'X' ? 'O' : 'X',
    },
  };
}

function isBoardOpen(boards: UltimateBoards, boardWinners: Cell[], index: number): boolean {
  if (boardWinners[index] !== null) return false;
  return !evaluateBoard(boards[index]).isDraw;
}

/** Meta-board is a draw when no winner and every small board is finished. */
export function isUltimateDraw(state: UltimateState): boolean {
  const meta = evaluateMetaBoard(state.boardWinners);
  if (meta.winner) return false;
  return state.boards.every((board, i) => {
    if (state.boardWinners[i] !== null) return true;
    return evaluateBoard(board).isDraw;
  });
}
