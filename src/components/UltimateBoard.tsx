import { evaluateBoard, type UltimateState } from '../game';
import { Cell } from './Cell';

interface UltimateBoardProps {
  state: UltimateState;
  disabled: boolean;
  onCellSelect: (boardIndex: number, cellIndex: number) => void;
}

export function UltimateBoard({ state, disabled, onCellSelect }: UltimateBoardProps) {
  const meta = evaluateBoard(state.boardWinners);

  return (
    <div className="ultimate" role="grid" aria-label="Ultimate Tic-Tac-Toe board">
      {state.boards.map((board, boardIndex) => {
        const winner = state.boardWinners[boardIndex];
        const smallResult = evaluateBoard(board);
        const finished = winner !== null || smallResult.isDraw;
        const isActive =
          !disabled &&
          !finished &&
          (state.activeBoard === null || state.activeBoard === boardIndex);
        const isMetaWin = meta.line?.includes(boardIndex) ?? false;

        return (
          <div
            key={boardIndex}
            className={[
              'ultimate__board',
              isActive ? 'ultimate__board--active' : '',
              finished ? 'ultimate__board--done' : '',
              isMetaWin ? 'ultimate__board--meta-win' : '',
              winner ? `ultimate__board--won-${winner}` : '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="group"
            aria-label={`Board ${boardIndex + 1}${winner ? `, won by ${winner}` : ''}`}
          >
            {winner ? <span className="ultimate__winner-mark">{winner}</span> : null}
            <div className="ultimate__cells">
              {board.map((cell, cellIndex) => (
                <Cell
                  key={cellIndex}
                  index={cellIndex}
                  value={cell}
                  isWinning={smallResult.line?.includes(cellIndex) ?? false}
                  disabled={disabled || !isActive || finished}
                  onSelect={(i) => onCellSelect(boardIndex, i)}
                  labelPrefix={`Board ${boardIndex + 1} cell`}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
