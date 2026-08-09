import { describe, expect, it } from 'vitest'
import {
  createInitialState,
  isHumanTurn,
  maybePlayAi,
  playMove,
  resetBoard,
  setMode,
} from './state'

describe('game state', () => {
  it('plays a pvp game to a win', () => {
    let state = createInitialState('pvp', 'easy')
    state = playMove(state, 0) // X
    state = playMove(state, 3) // O
    state = playMove(state, 1) // X
    state = playMove(state, 4) // O
    state = playMove(state, 2) // X wins
    expect(state.status).toEqual({ kind: 'won', winner: 'X', line: [0, 1, 2] })
    expect(isHumanTurn(state)).toBe(false)
  })

  it('ignores moves after game over', () => {
    let state = createInitialState('pvp')
    for (const i of [0, 3, 1, 4, 2]) state = playMove(state, i)
    const frozen = state
    state = playMove(state, 5)
    expect(state).toEqual(frozen)
  })

  it('lets AI move on its turn', () => {
    let state = createInitialState('ai', 'easy')
    state = playMove(state, 0)
    expect(isHumanTurn(state)).toBe(false)
    state = maybePlayAi(state, () => 0)
    expect(state.board.filter(Boolean)).toHaveLength(2)
    expect(state.status.kind === 'playing' ? state.status.turn : null).toBe('X')
  })

  it('resets board but keeps mode', () => {
    let state = setMode(createInitialState(), 'pvp')
    state = playMove(state, 4)
    state = resetBoard(state)
    expect(state.mode).toBe('pvp')
    expect(state.board.every((c) => c === null)).toBe(true)
    expect(state.status).toEqual({ kind: 'playing', turn: 'X' })
  })
})
