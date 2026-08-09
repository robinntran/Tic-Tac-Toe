import type { GameMode, GameStatus } from '../game/types'

interface StatusBarProps {
  status: GameStatus
  mode: GameMode
}

export function StatusBar({ status, mode }: StatusBarProps) {
  const { title, detail, tone } = describeStatus(status, mode)

  return (
    <div className={`status status--${tone}`} role="status" aria-live="polite">
      <p className="status__title">{title}</p>
      <p className="status__detail">{detail}</p>
    </div>
  )
}

function describeStatus(
  status: GameStatus,
  mode: GameMode,
): { title: string; detail: string; tone: 'play' | 'win' | 'draw' } {
  switch (status.kind) {
    case 'playing': {
      if (mode === 'ai') {
        if (status.turn === 'X') {
          return { title: 'Your turn', detail: 'Place an X', tone: 'play' }
        }
        return { title: 'AI thinking…', detail: 'O is calculating', tone: 'play' }
      }
      return {
        title: `${status.turn}'s turn`,
        detail: 'Pass the device',
        tone: 'play',
      }
    }
    case 'won': {
      if (mode === 'ai') {
        if (status.winner === 'X') {
          return { title: 'You win!', detail: 'Nice three-in-a-row', tone: 'win' }
        }
        return { title: 'AI wins', detail: 'Harder difficulty next?', tone: 'win' }
      }
      return {
        title: `${status.winner} wins!`,
        detail: 'Line locked in',
        tone: 'win',
      }
    }
    case 'draw':
      return { title: 'Draw', detail: 'Board is full — rematch?', tone: 'draw' }
    default: {
      const _exhaustive: never = status
      return _exhaustive
    }
  }
}
