import { isBoardPlayable } from '../ultimate';
import type { UltimateState } from '../ultimate';

interface UltimateBoardProps {
  state: UltimateState;
  disabled?: boolean;
  onPlay: (boardIndex: number, cellIndex: number) => void;
}

export function UltimateBoard({ state, disabled = false, onPlay }: UltimateBoardProps) {
  const metaLine = state.outcome.kind === 'win' ? state.outcome.line : null;

  return (
    <div className="ultimate" role="grid" aria-label="Ultimate Tic-Tac-Toe board">
      {state.boards.map((board, boardIndex) => {
        const winner = state.boardWinners[boardIndex];
        const playable =
          state.outcome.kind === 'ongoing' &&
          isBoardPlayable(state.boardWinners, boardIndex) &&
          (state.activeBoard === null || state.activeBoard === boardIndex);
        const isTarget = state.activeBoard === boardIndex;
        const isMetaWin = metaLine?.includes(boardIndex) ?? false;

        return (
          <div
            key={boardIndex}
            className={[
              'mini-board',
              playable ? 'mini-board--playable' : '',
              isTarget ? 'mini-board--target' : '',
              winner === 'X' || winner === 'O' ? `mini-board--won-${winner}` : '',
              winner === 'draw' ? 'mini-board--drawn' : '',
              isMetaWin ? 'mini-board--meta-win' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            role="group"
            aria-label={`Board ${boardIndex + 1}${winner ? `, claimed by ${winner}` : ''}`}
          >
            {winner === 'X' || winner === 'O' ? (
              <span className={`mini-board__claim claim--${winner}`} aria-hidden="true">
                {winner}
              </span>
            ) : null}

            <div className="mini-board__grid">
              {board.map((cell, cellIndex) => (
                <button
                  key={cellIndex}
                  type="button"
                  className={`mini-cell ${cell ? `mini-cell--${cell}` : ''}`}
                  onClick={() => onPlay(boardIndex, cellIndex)}
                  disabled={disabled || !playable || cell !== null}
                  aria-label={`Board ${boardIndex + 1}, cell ${cellIndex + 1}${
                    cell ? `, ${cell}` : ', empty'
                  }`}
                >
                  {cell ? <span className="mark">{cell}</span> : null}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
