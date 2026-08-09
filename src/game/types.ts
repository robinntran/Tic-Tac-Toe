export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];

export type GameMode = 'classic' | 'ultimate';
export type PlayMode = 'pvp' | 'ai';
export type AiDifficulty = 'easy' | 'medium' | 'hard';

export interface GameResult {
  winner: Player | null;
  line: readonly [number, number, number] | null;
  isDraw: boolean;
}

export interface Scores {
  X: number;
  O: number;
  draws: number;
}

export const WINNING_LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
