import type { Board, Outcome } from '../types';

interface ClassicBoardProps {
  board: Board;
  outcome: Outcome;
  disabled?: boolean;
  onPlay: (index: number) => void;
}

export function ClassicBoard({ board, outcome, disabled = false, onPlay }: ClassicBoardProps) {
  const winningLine = outcome.kind === 'win' ? outcome.line : null;

  return (
    <div className="board classic-board" role="grid" aria-label="Tic-Tac-Toe board">
      {board.map((cell, index) => {
        const isWinning = winningLine?.includes(index) ?? false;
        return (
          <button
            key={index}
            type="button"
            className={`cell ${cell ? `cell--${cell}` : ''} ${isWinning ? 'cell--win' : ''}`}
            onClick={() => onPlay(index)}
            disabled={disabled || cell !== null || outcome.kind !== 'ongoing'}
            aria-label={`Cell ${index + 1}${cell ? `, ${cell}` : ', empty'}`}
          >
            {cell ? <span className="mark">{cell}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
