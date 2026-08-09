import { createEmptyBoard, evaluateBoard, nextPlayer, WINNING_LINES } from './game';
import type { Board, Outcome, Player, SmallBoardWinner, UltimateMove } from './types';

export interface UltimateState {
  boards: Board[];
  boardWinners: SmallBoardWinner[];
  activeBoard: number | null;
  current: Player;
  outcome: Outcome;
}

export function createUltimateState(starting: Player = 'X'): UltimateState {
  return {
    boards: Array.from({ length: 9 }, () => createEmptyBoard()),
    boardWinners: Array<SmallBoardWinner>(9).fill(null),
    activeBoard: null,
    current: starting,
    outcome: { kind: 'ongoing' },
  };
}

function metaBoardFromWinners(winners: SmallBoardWinner[]): Board {
  return winners.map((w) => (w === 'X' || w === 'O' ? w : null));
}

function evaluateMeta(winners: SmallBoardWinner[]): Outcome {
  const meta = metaBoardFromWinners(winners);
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (meta[a] && meta[a] === meta[b] && meta[a] === meta[c]) {
      return { kind: 'win', winner: meta[a], line };
    }
  }

  // Meta draw when every small board is claimed (won or drawn).
  if (winners.every((w) => w !== null)) {
    return { kind: 'draw' };
  }

  return { kind: 'ongoing' };
}

export function isBoardPlayable(winners: SmallBoardWinner[], boardIndex: number): boolean {
  return winners[boardIndex] === null;
}

export function isUltimateMoveLegal(
  state: UltimateState,
  boardIndex: number,
  cellIndex: number,
): boolean {
  if (state.outcome.kind !== 'ongoing') return false;
  if (boardIndex < 0 || boardIndex > 8 || cellIndex < 0 || cellIndex > 8) return false;
  if (!isBoardPlayable(state.boardWinners, boardIndex)) return false;
  if (state.activeBoard !== null && state.activeBoard !== boardIndex) return false;
  if (state.boards[boardIndex][cellIndex] !== null) return false;
  return true;
}

/**
 * Apply a move on the ultimate board. Returns the same state reference
 * when the move is illegal.
 */
export function playUltimateMove(
  state: UltimateState,
  boardIndex: number,
  cellIndex: number,
): UltimateState {
  if (!isUltimateMoveLegal(state, boardIndex, cellIndex)) return state;

  const boards = state.boards.map((board, i) =>
    i === boardIndex ? board.slice() : board,
  );
  boards[boardIndex][cellIndex] = state.current;

  const boardWinners = state.boardWinners.slice();
  if (boardWinners[boardIndex] === null) {
    const local = evaluateBoard(boards[boardIndex]);
    switch (local.kind) {
      case 'win':
        boardWinners[boardIndex] = local.winner;
        break;
      case 'draw':
        boardWinners[boardIndex] = 'draw';
        break;
      case 'ongoing':
      case 'forfeit':
        break;
      default: {
        const _exhaustive: never = local;
        return _exhaustive;
      }
    }
  }

  const outcome = evaluateMeta(boardWinners);
  const nextActive = isBoardPlayable(boardWinners, cellIndex) ? cellIndex : null;

  return {
    boards,
    boardWinners,
    activeBoard: outcome.kind === 'ongoing' ? nextActive : null,
    current: outcome.kind === 'ongoing' ? nextPlayer(state.current) : state.current,
    outcome,
  };
}

export function applyUltimateMoves(moves: UltimateMove[]): UltimateState {
  return moves.reduce<UltimateState>((state, move) => {
    const next = playUltimateMove(state, move.boardIndex, move.cellIndex);
    return next;
  }, createUltimateState());
}

export function forfeitUltimate(state: UltimateState, forfeitedBy: Player): UltimateState {
  if (state.outcome.kind !== 'ongoing') return state;
  const winner = nextPlayer(forfeitedBy);
  return {
    ...state,
    outcome: { kind: 'forfeit', winner, forfeitedBy },
  };
}
