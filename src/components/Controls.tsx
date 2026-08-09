import type { Difficulty, GameMode } from '../game/types'

interface ControlsProps {
  mode: GameMode
  difficulty: Difficulty
  onModeChange: (mode: GameMode) => void
  onDifficultyChange: (difficulty: Difficulty) => void
  onReset: () => void
}

export function Controls({
  mode,
  difficulty,
  onModeChange,
  onDifficultyChange,
  onReset,
}: ControlsProps) {
  return (
    <div className="controls">
      <div className="controls__group" role="group" aria-label="Game mode">
        <button
          type="button"
          className={`controls__chip${mode === 'pvp' ? ' is-active' : ''}`}
          aria-pressed={mode === 'pvp'}
          onClick={() => onModeChange('pvp')}
        >
          Player vs Player
        </button>
        <button
          type="button"
          className={`controls__chip${mode === 'ai' ? ' is-active' : ''}`}
          aria-pressed={mode === 'ai'}
          onClick={() => onModeChange('ai')}
        >
          Player vs AI
        </button>
      </div>

      {mode === 'ai' ? (
        <div className="controls__group" role="group" aria-label="AI difficulty">
          {(['easy', 'medium', 'hard'] as const).map((level) => (
            <button
              key={level}
              type="button"
              className={`controls__chip controls__chip--sm${difficulty === level ? ' is-active' : ''}`}
              aria-pressed={difficulty === level}
              onClick={() => onDifficultyChange(level)}
            >
              {labelDifficulty(level)}
            </button>
          ))}
        </div>
      ) : null}

      <button type="button" className="controls__reset" onClick={onReset}>
        New game
      </button>
    </div>
  )
}

function labelDifficulty(level: Difficulty): string {
  switch (level) {
    case 'easy':
      return 'Easy'
    case 'medium':
      return 'Medium'
    case 'hard':
      return 'Hard'
    default: {
      const _exhaustive: never = level
      return _exhaustive
    }
  }
}
