import type { CSSProperties } from 'react'
import type { Board } from '../game/types'
import { Cell } from './Cell'

interface BoardViewProps {
  board: Board
  winningLine: number[] | null
  disabled: boolean
  onCellClick: (index: number) => void
}

export function BoardView({ board, winningLine, disabled, onCellClick }: BoardViewProps) {
  const winSet = new Set(winningLine ?? [])

  return (
    <div
      className={`board${winningLine ? ' board--won' : ''}`}
      role="grid"
      aria-label="Tic-tac-toe board"
    >
      {board.map((value, index) => (
        <Cell
          key={index}
          index={index}
          value={value}
          isWinning={winSet.has(index)}
          disabled={disabled || value !== null}
          onClick={onCellClick}
        />
      ))}
      {winningLine ? <WinningLineOverlay line={winningLine} /> : null}
    </div>
  )
}

function WinningLineOverlay({ line }: { line: number[] }) {
  const sorted = [...line].sort((a, b) => a - b)
  const key = sorted.join('-')

  const geometry = LINE_GEOMETRY[key]
  if (!geometry) return null

  return (
    <div
      className="board__win-line"
      style={
        {
          '--line-x': geometry.x,
          '--line-y': geometry.y,
          '--line-rotate': geometry.rotate,
          '--line-length': geometry.length,
        } as CSSProperties
      }
      aria-hidden="true"
    />
  )
}

interface LineGeometry {
  x: string
  y: string
  rotate: string
  length: string
}

/** Positions relative to board center; length spans three cells. */
const LINE_GEOMETRY: Record<string, LineGeometry> = {
  '0-1-2': { x: '50%', y: '16.666%', rotate: '0deg', length: '88%' },
  '3-4-5': { x: '50%', y: '50%', rotate: '0deg', length: '88%' },
  '6-7-8': { x: '50%', y: '83.333%', rotate: '0deg', length: '88%' },
  '0-3-6': { x: '16.666%', y: '50%', rotate: '90deg', length: '88%' },
  '1-4-7': { x: '50%', y: '50%', rotate: '90deg', length: '88%' },
  '2-5-8': { x: '83.333%', y: '50%', rotate: '90deg', length: '88%' },
  '0-4-8': { x: '50%', y: '50%', rotate: '45deg', length: '120%' },
  '2-4-6': { x: '50%', y: '50%', rotate: '-45deg', length: '120%' },
}
