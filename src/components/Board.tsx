import type { Board as BoardType, GameResult } from '../game';
import { Cell } from './Cell';

interface BoardProps {
  board: BoardType;
  result: GameResult;
  disabled: boolean;
  onCellSelect: (index: number) => void;
  className?: string;
}

export function Board({ board, result, disabled, onCellSelect, className }: BoardProps) {
  return (
    <div
      className={['board', className].filter(Boolean).join(' ')}
      role="grid"
      aria-label="Tic-Tac-Toe board"
    >
      {board.map((cell, index) => {
        const isWinning = result.line?.includes(index) ?? false;
        return (
          <Cell
            key={index}
            index={index}
            value={cell}
            isWinning={isWinning}
            disabled={disabled}
            onSelect={onCellSelect}
          />
        );
      })}
    </div>
  );
}
