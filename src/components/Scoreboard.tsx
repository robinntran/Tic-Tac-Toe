import type { Player, Scores } from '../game';

interface ScoreboardProps {
  scores: Scores;
  current: Player;
  gameOver: boolean;
  xLabel?: string;
  oLabel?: string;
}

export function Scoreboard({
  scores,
  current,
  gameOver,
  xLabel = 'Player X',
  oLabel = 'Player O',
}: ScoreboardProps) {
  return (
    <section className="scoreboard" aria-label="Scoreboard">
      <div className={`score score--x ${current === 'X' && !gameOver ? 'active' : ''}`}>
        <span className="score__label">{xLabel}</span>
        <span className="score__value">{scores.X}</span>
      </div>
      <div className="score score--draw">
        <span className="score__label">Draws</span>
        <span className="score__value">{scores.draws}</span>
      </div>
      <div className={`score score--o ${current === 'O' && !gameOver ? 'active' : ''}`}>
        <span className="score__label">{oLabel}</span>
        <span className="score__value">{scores.O}</span>
      </div>
    </section>
  );
}
