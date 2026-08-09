import {
  createEmptyBoard,
  evaluateBoard,
  nextPlayer,
  opponent,
  playMove,
} from './game';
import {
  createUltimateState,
  forfeitUltimate,
  playUltimateMove,
  type UltimateState,
} from './ultimate';
import type {
  Board,
  ClassicMove,
  GameMode,
  Move,
  Outcome,
  Player,
  UltimateMove,
} from './types';

export interface ClassicState {
  board: Board;
  current: Player;
  outcome: Outcome;
}

export interface SessionSnapshot {
  mode: GameMode;
  classic: ClassicState;
  ultimate: UltimateState;
  moves: Move[];
  startedAt: number;
}

export function createClassicState(starting: Player = 'X'): ClassicState {
  return {
    board: createEmptyBoard(),
    current: starting,
    outcome: { kind: 'ongoing' },
  };
}

export function createSession(mode: GameMode, starting: Player = 'X'): SessionSnapshot {
  return {
    mode,
    classic: createClassicState(starting),
    ultimate: createUltimateState(starting),
    moves: [],
    startedAt: Date.now(),
  };
}

export function currentPlayer(snapshot: SessionSnapshot): Player {
  return snapshot.mode === 'classic' ? snapshot.classic.current : snapshot.ultimate.current;
}

export function currentOutcome(snapshot: SessionSnapshot): Outcome {
  return snapshot.mode === 'classic' ? snapshot.classic.outcome : snapshot.ultimate.outcome;
}

export function playClassic(
  state: ClassicState,
  index: number,
): ClassicState {
  if (state.outcome.kind !== 'ongoing') return state;
  const board = playMove(state.board, index, state.current);
  if (board === state.board) return state;
  const outcome = evaluateBoard(board);
  return {
    board,
    current: outcome.kind === 'ongoing' ? nextPlayer(state.current) : state.current,
    outcome,
  };
}

export function forfeitClassic(state: ClassicState, forfeitedBy: Player): ClassicState {
  if (state.outcome.kind !== 'ongoing') return state;
  return {
    ...state,
    outcome: { kind: 'forfeit', winner: opponent(forfeitedBy), forfeitedBy },
  };
}

export function applyClassicMove(snapshot: SessionSnapshot, index: number): SessionSnapshot | null {
  if (snapshot.mode !== 'classic') return null;
  const classic = playClassic(snapshot.classic, index);
  if (classic === snapshot.classic) return null;
  const move: ClassicMove = {
    mode: 'classic',
    index,
    player: snapshot.classic.current,
  };
  return {
    ...snapshot,
    classic,
    moves: [...snapshot.moves, move],
  };
}

export function applyUltimateCell(
  snapshot: SessionSnapshot,
  boardIndex: number,
  cellIndex: number,
): SessionSnapshot | null {
  if (snapshot.mode !== 'ultimate') return null;
  const ultimate = playUltimateMove(snapshot.ultimate, boardIndex, cellIndex);
  if (ultimate === snapshot.ultimate) return null;
  const move: UltimateMove = {
    mode: 'ultimate',
    boardIndex,
    cellIndex,
    player: snapshot.ultimate.current,
  };
  return {
    ...snapshot,
    ultimate,
    moves: [...snapshot.moves, move],
  };
}

export function applyForfeit(snapshot: SessionSnapshot): SessionSnapshot | null {
  const player = currentPlayer(snapshot);
  if (currentOutcome(snapshot).kind !== 'ongoing') return null;

  if (snapshot.mode === 'classic') {
    return {
      ...snapshot,
      classic: forfeitClassic(snapshot.classic, player),
    };
  }

  return {
    ...snapshot,
    ultimate: forfeitUltimate(snapshot.ultimate, player),
  };
}

/** Rebuild a session by replaying moves (used for history replay). */
export function replayMoves(mode: GameMode, moves: Move[], upTo = moves.length): SessionSnapshot {
  let snapshot = createSession(mode);
  const slice = moves.slice(0, upTo);

  for (const move of slice) {
    switch (move.mode) {
      case 'classic': {
        const next = applyClassicMove(snapshot, move.index);
        if (next) snapshot = next;
        break;
      }
      case 'ultimate': {
        const next = applyUltimateCell(snapshot, move.boardIndex, move.cellIndex);
        if (next) snapshot = next;
        break;
      }
      default: {
        const _exhaustive: never = move;
        return _exhaustive;
      }
    }
  }

  return snapshot;
}
