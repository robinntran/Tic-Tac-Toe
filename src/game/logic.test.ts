import { describe, expect, it } from 'vitest'
import {
  applyMove,
  checkWinner,
  createEmptyBoard,
  currentPlayer,
  getEmptyIndices,
  isBoardFull,
} from './logic'
import type { Board } from './types'

function boardFrom(s: string): Board {
  return s.split('').map((c) => {
    if (c === 'X' || c === 'O') return c
    return null
  })
}

describe('checkWinner', () => {
  it('detects row wins', () => {
    expect(checkWinner(boardFrom('XXX------'))).toEqual({
      winner: 'X',
      line: [0, 1, 2],
    })
  })

  it('detects column wins', () => {
    expect(checkWinner(boardFrom('O--O--O--'))).toEqual({
      winner: 'O',
      line: [0, 3, 6],
    })
  })

  it('detects diagonal wins', () => {
    expect(checkWinner(boardFrom('X---X---X'))).toEqual({
      winner: 'X',
      line: [0, 4, 8],
    })
    expect(checkWinner(boardFrom('--O-O-O--'))).toEqual({
      winner: 'O',
      line: [2, 4, 6],
    })
  })

  it('returns null when no winner', () => {
    expect(checkWinner(boardFrom('XOXOX----'))).toBeNull()
    expect(checkWinner(createEmptyBoard())).toBeNull()
  })
})

describe('board helpers', () => {
  it('tracks empty indices and fullness', () => {
    const board = boardFrom('XOXOXOXO-')
    expect(getEmptyIndices(board)).toEqual([8])
    expect(isBoardFull(board)).toBe(false)
    expect(isBoardFull(boardFrom('XOXOXOXOX'))).toBe(true)
  })

  it('applies moves and tracks turn', () => {
    let board = createEmptyBoard()
    expect(currentPlayer(board)).toBe('X')
    board = applyMove(board, 4, 'X')
    expect(currentPlayer(board)).toBe('O')
    board = applyMove(board, 0, 'O')
    expect(currentPlayer(board)).toBe('X')
  })

  it('rejects moves on occupied cells', () => {
    const board = applyMove(createEmptyBoard(), 0, 'X')
    expect(() => applyMove(board, 0, 'O')).toThrow()
  })
})
