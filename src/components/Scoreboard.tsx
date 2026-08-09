import type { Stats } from '../types';

interface ScoreboardProps {
  stats: Stats;
  pulse: 'X' | 'O' | 'draw' | null;
  active: 'X' | 'O' | null;
}

export function Scoreboard({ stats, pulse, active }: ScoreboardProps) {
  return (
    <section className="scoreboard" aria-label="Scoreboard">
      <article
        className={`score-card ${active === 'X' ? 'is-active' : ''} ${pulse === 'X' ? 'is-pulse' : ''}`}
      >
        <span className="score-card__label">Player X</span>
        <span className="score-card__value" data-testid="score-x-wins">
          {stats.X.wins}
        </span>
        <span className="score-card__meta">
          {stats.X.losses}L · {stats.X.draws}D
        </span>
      </article>

      <article className={`score-card score-card--draw ${pulse === 'draw' ? 'is-pulse' : ''}`}>
        <span className="score-card__label">Draws</span>
        <span className="score-card__value" data-testid="score-draws">
          {stats.X.draws}
        </span>
        <span className="score-card__meta">shared</span>
      </article>

      <article
        className={`score-card ${active === 'O' ? 'is-active' : ''} ${pulse === 'O' ? 'is-pulse' : ''}`}
      >
        <span className="score-card__label">Player O</span>
        <span className="score-card__value" data-testid="score-o-wins">
          {stats.O.wins}
        </span>
        <span className="score-card__meta">
          {stats.O.losses}L · {stats.O.draws}D
        </span>
      </article>
    </section>
  );
}
