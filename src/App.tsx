import { useEffect, useRef, useState } from 'react'
import { BoardView } from './components/BoardView'
import { Controls } from './components/Controls'
import { StatusBar } from './components/StatusBar'
import {
  createInitialState,
  isHumanTurn,
  maybePlayAi,
  playMove,
  resetBoard,
  setDifficulty,
  setMode,
  type GameState,
} from './game/state'
import type { Difficulty, GameMode } from './game/types'
import './App.css'

const AI_MOVE_DELAY_MS = 380

export default function App() {
  const [state, setState] = useState<GameState>(() => createInitialState('ai', 'medium'))
  const aiTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (state.mode !== 'ai') return
    if (state.status.kind !== 'playing') return
    if (state.status.turn !== state.aiPlayer) return

    aiTimer.current = setTimeout(() => {
      setState((prev) => maybePlayAi(prev))
    }, AI_MOVE_DELAY_MS)

    return () => {
      if (aiTimer.current !== null) clearTimeout(aiTimer.current)
    }
  }, [state])

  function handleCellClick(index: number) {
    if (!isHumanTurn(state)) return
    setState((prev) => {
      if (!isHumanTurn(prev)) return prev
      return playMove(prev, index)
    })
  }

  function handleModeChange(mode: GameMode) {
    setState((prev) => setMode(prev, mode))
  }

  function handleDifficultyChange(difficulty: Difficulty) {
    setState((prev) => setDifficulty(prev, difficulty))
  }

  function handleReset() {
    setState((prev) => resetBoard(prev))
  }

  const winningLine = state.status.kind === 'won' ? state.status.line : null
  const boardDisabled = !isHumanTurn(state)

  return (
    <div className="app">
      <div className="app__atmosphere" aria-hidden="true" />
      <header className="app__header">
        <p className="app__brand">TACTOE</p>
        <h1 className="app__tagline">Think three ahead.</h1>
        <p className="app__lede">
          Local duels or a minimax mind — pick your fight on a classic 3×3 grid.
        </p>
      </header>

      <main className="app__main">
        <Controls
          mode={state.mode}
          difficulty={state.difficulty}
          onModeChange={handleModeChange}
          onDifficultyChange={handleDifficultyChange}
          onReset={handleReset}
        />

        <StatusBar status={state.status} mode={state.mode} />

        <BoardView
          board={state.board}
          winningLine={winningLine}
          disabled={boardDisabled}
          onCellClick={handleCellClick}
        />
      </main>

      <footer className="app__footer">
        <span>X always starts</span>
        <span aria-hidden="true">·</span>
        <span>{state.mode === 'ai' ? 'You are X · AI is O' : 'Pass & play'}</span>
      </footer>
    </div>
  )
}
