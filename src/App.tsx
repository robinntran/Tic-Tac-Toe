import { ClassicBoard } from './components/ClassicBoard';
import { HistoryPanel } from './components/HistoryPanel';
import { MoveTimer } from './components/MoveTimer';
import { Scoreboard } from './components/Scoreboard';
import { UltimateBoard } from './components/UltimateBoard';
import { statusMessage } from './status';
import { TIMER_OPTIONS } from './types';
import { useGameController } from './useGameController';
import './App.css';

export default function App() {
  const game = useGameController();
  const activeBoard =
    game.mode === 'ultimate' ? game.snapshot.ultimate.activeBoard : null;
  const status = statusMessage(game.mode, game.player, game.outcome, activeBoard);

  return (
    <div className="shell">
      <div className="atmosphere" aria-hidden="true" />

      <main className="app">
        <header className="brand">
          <p className="brand__eyebrow">Local duel</p>
          <h1 className="brand__title">Tic Tac Toe</h1>
          <p className="brand__tag">
            Classic grids, ultimate boards, undoable turns, and a living scoreboard.
          </p>
        </header>

        <Scoreboard
          stats={game.stats}
          pulse={game.scorePulse}
          active={game.gameOver ? null : game.player}
        />

        <div className="mode-switch" role="group" aria-label="Game mode">
          <button
            type="button"
            className={`mode-switch__btn ${game.mode === 'classic' ? 'is-active' : ''}`}
            onClick={() => game.changeMode('classic')}
          >
            Classic
          </button>
          <button
            type="button"
            className={`mode-switch__btn ${game.mode === 'ultimate' ? 'is-active' : ''}`}
            onClick={() => game.changeMode('ultimate')}
          >
            Ultimate
          </button>
        </div>

        <p className="status" role="status" aria-live="polite">
          {status}
        </p>

        <section className="timer-panel" aria-label="Move timer">
          <label className="timer-toggle">
            <input
              type="checkbox"
              checked={game.timer.enabled}
              onChange={(event) => game.updateTimer({ enabled: event.target.checked })}
            />
            <span>Move timer</span>
          </label>

          <div className="timer-options">
            {TIMER_OPTIONS.map((seconds) => (
              <button
                key={seconds}
                type="button"
                className={`chip ${game.timer.seconds === seconds ? 'is-active' : ''}`}
                onClick={() => game.updateTimer({ seconds })}
                disabled={!game.timer.enabled}
              >
                {seconds}s
              </button>
            ))}
          </div>

          {game.timer.enabled && !game.gameOver ? (
            <MoveTimer
              key={game.turnKey}
              seconds={game.timer.seconds}
              onExpire={game.expireTurn}
            />
          ) : null}
        </section>

        <div className={`board-stage board-stage--${game.mode}`}>
          {game.mode === 'classic' ? (
            <ClassicBoard
              board={game.snapshot.classic.board}
              outcome={game.outcome}
              onPlay={game.playClassicCell}
            />
          ) : (
            <UltimateBoard
              state={game.snapshot.ultimate}
              onPlay={game.playUltimateCell}
            />
          )}
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={game.undo}
            disabled={!game.canUndo}
          >
            Undo
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={game.redo}
            disabled={!game.canRedo}
          >
            Redo
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => game.startNewGame()}
          >
            New game
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={game.resetStatsAndHistory}
          >
            Reset stats
          </button>
        </div>

        <HistoryPanel history={game.history} />
      </main>
    </div>
  );
}
