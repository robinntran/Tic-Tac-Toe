import type { Board, CellValue, Player, WinResult } from './types'

/** All winning combinations as board indices (row-major 0–8). */
export const WIN_LINES: readonly number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const

export const EMPTY_BOARD: Board = Array.from({ length: 9 }, () => null)

export function createEmptyBoard(): Board {
  return [...EMPTY_BOARD]
}

export function getOpponent(player: Player): Player {
  return player === 'X' ? 'O' : 'X'
}

export function getEmptyIndices(board: Board): number[] {
  const indices: number[] = []
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) indices.push(i)
  }
  return indices
}

export function checkWinner(board: Board): WinResult | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line
    const cell = board[a]
    if (cell !== null && cell === board[b] && cell === board[c]) {
      return { winner: cell, line: [...line] }
    }
  }
  return null
}

export function isBoardFull(board: Board): boolean {
  return board.every((cell) => cell !== null)
}

export function applyMove(board: Board, index: number, player: Player): Board {
  if (board[index] !== null) {
    throw new Error(`Cell ${index} is already occupied`)
  }
  const next = [...board]
  next[index] = player
  return next
}

export function countMarks(board: Board): { x: number; o: number; empty: number } {
  let x = 0
  let o = 0
  let empty = 0
  for (const cell of board) {
    if (cell === 'X') x++
    else if (cell === 'O') o++
    else empty++
  }
  return { x, o, empty }
}

/** Whose turn it is based on mark counts (X always starts). */
export function currentPlayer(board: Board): Player {
  const { x, o } = countMarks(board)
  return x === o ? 'X' : 'O'
}

export function cellLabel(value: CellValue): string {
  if (value === null) return ''
  return value
}
