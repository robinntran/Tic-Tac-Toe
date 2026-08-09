import { describe, expect, it } from 'vitest'
import { applyMove, checkWinner, createEmptyBoard, getEmptyIndices } from './logic'
import { chooseAiMove } from './minimax'
import type { Board, Player } from './types'

function boardFrom(s: string): Board {
  return s.split('').map((c) => {
    if (c === 'X' || c === 'O') return c
    return null
  })
}

function playToTerminal(ai: Player, difficulty: 'hard' | 'medium' | 'easy', seed: number) {
  let board = createEmptyBoard()
  let turn: Player = 'X'
  let rng = seed
  const random = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0
    return rng / 0x100000000
  }

  while (!checkWinner(board) && getEmptyIndices(board).length > 0) {
    if (turn === ai) {
      const index = chooseAiMove(board, ai, { difficulty, random })
      board = applyMove(board, index, turn)
    } else {
      const empties = getEmptyIndices(board)
      const index = empties[Math.floor(random() * empties.length)]!
      board = applyMove(board, index, turn)
    }
    turn = turn === 'X' ? 'O' : 'X'
  }
  return board
}

describe('chooseAiMove', () => {
  it('easy picks only empty cells', () => {
    const board = boardFrom('XOX------')
    const empties = new Set(getEmptyIndices(board))
    for (let i = 0; i < 20; i++) {
      const move = chooseAiMove(board, 'O', {
        difficulty: 'easy',
        random: () => (i * 0.07) % 1,
      })
      expect(empties.has(move)).toBe(true)
    }
  })

  it('hard takes an immediate win', () => {
    const board = boardFrom('OO-XX----')
    const move = chooseAiMove(board, 'O', {
      difficulty: 'hard',
      random: () => 0,
    })
    expect(move).toBe(2)
  })

  it('hard blocks an opponent win', () => {
    const board = boardFrom('XX-------')
    const move = chooseAiMove(board, 'O', {
      difficulty: 'hard',
      random: () => 0,
    })
    expect(move).toBe(2)
  })

  it('hard never loses against random play', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const board = playToTerminal('O', 'hard', seed)
      const win = checkWinner(board)
      expect(win?.winner).not.toBe('X')
    }
  })

  it('hard as X never loses against random play', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const board = playToTerminal('X', 'hard', seed)
      const win = checkWinner(board)
      expect(win?.winner).not.toBe('O')
    }
  })
})
