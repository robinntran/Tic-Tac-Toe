import type { AiDifficulty, GameMode, PlayMode } from '../game';

interface GameControlsProps {
  gameMode: GameMode;
  playMode: PlayMode;
  difficulty: AiDifficulty;
  soundEnabled: boolean;
  theme: 'light' | 'dark';
  onGameModeChange: (mode: GameMode) => void;
  onPlayModeChange: (mode: PlayMode) => void;
  onDifficultyChange: (difficulty: AiDifficulty) => void;
  onNewRound: () => void;
  onResetScores: () => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
}

export function GameControls({
  gameMode,
  playMode,
  difficulty,
  soundEnabled,
  theme,
  onGameModeChange,
  onPlayModeChange,
  onDifficultyChange,
  onNewRound,
  onResetScores,
  onToggleSound,
  onToggleTheme,
}: GameControlsProps) {
  return (
    <div className="controls">
      <div className="controls__row" role="group" aria-label="Game mode">
        <button
          type="button"
          className={`chip ${gameMode === 'classic' ? 'chip--active' : ''}`}
          onClick={() => onGameModeChange('classic')}
        >
          Classic
        </button>
        <button
          type="button"
          className={`chip ${gameMode === 'ultimate' ? 'chip--active' : ''}`}
          onClick={() => onGameModeChange('ultimate')}
        >
          Ultimate
        </button>
      </div>

      {gameMode === 'classic' ? (
        <div className="controls__row" role="group" aria-label="Play mode">
          <button
            type="button"
            className={`chip ${playMode === 'pvp' ? 'chip--active' : ''}`}
            onClick={() => onPlayModeChange('pvp')}
          >
            2 Players
          </button>
          <button
            type="button"
            className={`chip ${playMode === 'ai' ? 'chip--active' : ''}`}
            onClick={() => onPlayModeChange('ai')}
          >
            vs AI
          </button>
          {playMode === 'ai' ? (
            <label className="select-label">
              <span className="visually-hidden">AI difficulty</span>
              <select
                className="select"
                value={difficulty}
                onChange={(e) => onDifficultyChange(e.target.value as AiDifficulty)}
                aria-label="AI difficulty"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
          ) : null}
        </div>
      ) : null}

      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={onNewRound}>
          New round
        </button>
        <button type="button" className="btn btn--ghost" onClick={onResetScores}>
          Reset scores
        </button>
      </div>

      <div className="controls__toggles">
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound on' : 'Sound off'}
        >
          {soundEnabled ? 'Sound on' : 'Sound off'}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Dark mode' : 'Light mode'}
        >
          {theme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </div>
    </div>
  );
}
