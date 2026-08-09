import { useMemo, useState } from 'react';
import { ClassicBoard } from './ClassicBoard';
import { UltimateBoard } from './UltimateBoard';
import { currentOutcome, replayMoves } from '../session';
import type { GameRecord } from '../types';

interface HistoryPanelProps {
  history: GameRecord[];
}

function outcomeLabel(record: GameRecord): string {
  switch (record.outcome.kind) {
    case 'win':
      return `${record.outcome.winner} won`;
    case 'draw':
      return 'Draw';
    case 'forfeit':
      return `${record.outcome.winner} won (forfeit)`;
    default: {
      const _exhaustive: never = record.outcome;
      return _exhaustive;
    }
  }
}

function formatWhen(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(ts);
}

export function HistoryPanel({ history }: HistoryPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [step, setStep] = useState(0);

  const selected = history.find((game) => game.id === selectedId) ?? null;

  const replay = useMemo(() => {
    if (!selected) return null;
    return replayMoves(selected.mode, selected.moves, step);
  }, [selected, step]);

  function openReplay(record: GameRecord) {
    setSelectedId(record.id);
    setStep(record.moves.length);
  }

  function closeReplay() {
    setSelectedId(null);
    setStep(0);
  }

  return (
    <section className="history" aria-label="Game history">
      <div className="history__header">
        <h2>Game history</h2>
        <p>Replay finished games move by move.</p>
      </div>

      {history.length === 0 ? (
        <p className="history__empty">No games yet — finish a round to log it here.</p>
      ) : (
        <ul className="history__list">
          {history.map((record) => (
            <li key={record.id}>
              <button
                type="button"
                className={`history__item ${selectedId === record.id ? 'is-selected' : ''}`}
                onClick={() => openReplay(record)}
              >
                <span className="history__mode">
                  {record.mode === 'classic' ? 'Classic' : 'Ultimate'}
                </span>
                <span className="history__result">{outcomeLabel(record)}</span>
                <span className="history__meta">
                  {record.moves.length} moves · {formatWhen(record.finishedAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && replay ? (
        <div className="replay" aria-label="Game replay">
          <div className="replay__toolbar">
            <strong>
              Replay · {selected.mode === 'classic' ? 'Classic' : 'Ultimate'} ·{' '}
              {outcomeLabel(selected)}
            </strong>
            <button type="button" className="btn btn--ghost btn--small" onClick={closeReplay}>
              Close
            </button>
          </div>

          <p className="replay__step" role="status">
            Move {step} / {selected.moves.length}
            {step === selected.moves.length ? ` · ${outcomeLabel(selected)}` : ''}
          </p>

          <div className="replay__board">
            {selected.mode === 'classic' ? (
              <ClassicBoard
                board={replay.classic.board}
                outcome={currentOutcome(replay)}
                disabled
                onPlay={() => undefined}
              />
            ) : (
              <UltimateBoard
                state={replay.ultimate}
                disabled
                onPlay={() => undefined}
              />
            )}
          </div>

          <div className="replay__controls">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setStep(0)}
              disabled={step === 0}
            >
              Start
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              Prev
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setStep((s) => Math.min(selected.moves.length, s + 1))}
              disabled={step === selected.moves.length}
            >
              Next
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setStep(selected.moves.length)}
              disabled={step === selected.moves.length}
            >
              End
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
