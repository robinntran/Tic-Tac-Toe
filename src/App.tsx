import { useMemo, useState } from 'react';
import {
  createEmptyBoard,
  evaluateBoard,
  nextPlayer,
  playMove,
  type Player,
} from './game';
import './App.css';

export default function App() {
  const [board, setBoard] = useState(createEmptyBoard);
  const [current, setCurrent] = useState<Player>('X');
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });

  const result = useMemo(() => evaluateBoard(board), [board]);
  const gameOver = result.winner !== null || result.isDraw;

  function handleCellClick(index: number) {
    if (gameOver) return;

    const next = playMove(board, index, current);
    if (next === board) return;

    setBoard(next);

    const outcome = evaluateBoard(next);
    if (outcome.winner) {
      setScores((s) => ({ ...s, [outcome.winner as Player]: s[outcome.winner as Player] + 1 }));
    } else if (outcome.isDraw) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
    } else {
      setCurrent(nextPlayer(current));
    }
  }

  function newRound() {
    setBoard(createEmptyBoard());
    setCurrent('X');
  }

  function resetAll() {
    newRound();
    setScores({ X: 0, O: 0, draws: 0 });
  }

  const status = result.winner
    ? `Player ${result.winner} wins!`
    : result.isDraw
      ? "It's a draw!"
      : `Player ${current}'s turn`;

  return (
    <main className="app">
      <div className="card">
        <header className="header">
          <h1>Tic-Tac-Toe</h1>
          <p className="subtitle">Two-player · first to three in a row</p>
        </header>

        <section className="scoreboard" aria-label="Scoreboard">
          <div className={`score score--x ${current === 'X' && !gameOver ? 'active' : ''}`}>
            <span className="score__label">Player X</span>
            <span className="score__value">{scores.X}</span>
          </div>
          <div className="score score--draw">
            <span className="score__label">Draws</span>
            <span className="score__value">{scores.draws}</span>
          </div>
          <div className={`score score--o ${current === 'O' && !gameOver ? 'active' : ''}`}>
            <span className="score__label">Player O</span>
            <span className="score__value">{scores.O}</span>
          </div>
        </section>

        <p
          className={`status ${result.winner ? `status--win-${result.winner}` : ''}`}
          role="status"
          aria-live="polite"
        >
          {status}
        </p>

        <div className="board" role="grid" aria-label="Tic-Tac-Toe board">
          {board.map((cell, index) => {
            const isWinning = result.line?.includes(index) ?? false;
            return (
              <button
                key={index}
                type="button"
                className={`cell ${cell ? `cell--${cell}` : ''} ${isWinning ? 'cell--win' : ''}`}
                onClick={() => handleCellClick(index)}
                disabled={cell !== null || gameOver}
                aria-label={`Cell ${index + 1}${cell ? `, ${cell}` : ', empty'}`}
              >
                {cell}
              </button>
            );
          })}
        </div>

        <div className="actions">
          <button type="button" className="btn btn--primary" onClick={newRound}>
            New round
          </button>
          <button type="button" className="btn btn--ghost" onClick={resetAll}>
            Reset scores
          </button>
        </div>
      </div>
      <footer className="footer">Built with React + Vite</footer>
    </main>
  );
}
