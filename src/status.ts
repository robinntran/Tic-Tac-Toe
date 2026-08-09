import type { GameMode, Outcome, Player } from './types';

export function statusMessage(
  mode: GameMode,
  player: Player,
  outcome: Outcome,
  activeBoard: number | null,
): string {
  switch (outcome.kind) {
    case 'win':
      return `Player ${outcome.winner} wins!`;
    case 'draw':
      return "It's a draw!";
    case 'forfeit':
      return `Player ${outcome.forfeitedBy} ran out of time — ${outcome.winner} wins!`;
    case 'ongoing':
      if (mode === 'ultimate') {
        if (activeBoard === null) {
          return `Player ${player}'s turn — play on any open board`;
        }
        return `Player ${player}'s turn — board ${activeBoard + 1}`;
      }
      return `Player ${player}'s turn`;
    default: {
      const _exhaustive: never = outcome;
      return _exhaustive;
    }
  }
}
