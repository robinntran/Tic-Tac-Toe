import { applyMove, checkWinner, createEmptyBoard, currentPlayer, isBoardFull } from './logic'
import { chooseAiMove } from './minimax'
import type { Board, Difficulty, GameMode, GameStatus, Player } from './types'

export interface GameState {
  board: Board
  status: GameStatus
  mode: GameMode
  difficulty: Difficulty
  /** Human plays as X; AI is always O in AI mode. */
  humanPlayer: Player
  aiPlayer: Player
  /** Chronological move indices for undo / history. */
  history: number[]
}

export function createInitialState(
  mode: GameMode = 'ai',
  difficulty: Difficulty = 'medium',
): GameState {
  return {
    board: createEmptyBoard(),
    status: { kind: 'playing', turn: 'X' },
    mode,
    difficulty,
    humanPlayer: 'X',
    aiPlayer: 'O',
    history: [],
  }
}

function deriveStatus(board: Board): GameStatus {
  const win = checkWinner(board)
  if (win) return { kind: 'won', winner: win.winner, line: win.line }
  if (isBoardFull(board)) return { kind: 'draw' }
  return { kind: 'playing', turn: currentPlayer(board) }
}

export function playMove(state: GameState, index: number): GameState {
  if (state.status.kind !== 'playing') return state
  if (state.board[index] !== null) return state

  const board = applyMove(state.board, index, state.status.turn)
  return {
    ...state,
    board,
    status: deriveStatus(board),
    history: [...state.history, index],
  }
}

export function isHumanTurn(state: GameState): boolean {
  if (state.status.kind !== 'playing') return false
  if (state.mode === 'pvp') return true
  return state.status.turn === state.humanPlayer
}

export function maybePlayAi(state: GameState, random?: () => number): GameState {
  if (state.mode !== 'ai') return state
  if (state.status.kind !== 'playing') return state
  if (state.status.turn !== state.aiPlayer) return state

  const index = chooseAiMove(state.board, state.aiPlayer, {
    difficulty: state.difficulty,
    random,
  })
  return playMove(state, index)
}

export function resetBoard(state: GameState): GameState {
  return {
    ...state,
    board: createEmptyBoard(),
    status: { kind: 'playing', turn: 'X' },
    history: [],
  }
}

export function setMode(state: GameState, mode: GameMode): GameState {
  return resetBoard({ ...state, mode })
}

export function setDifficulty(state: GameState, difficulty: Difficulty): GameState {
  return resetBoard({ ...state, difficulty })
}
