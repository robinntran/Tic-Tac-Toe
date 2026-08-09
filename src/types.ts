export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];
export type GameMode = 'classic' | 'ultimate';
export type SmallBoardWinner = Player | 'draw' | null;

export type ClassicMove = {
  mode: 'classic';
  index: number;
  player: Player;
};

export type UltimateMove = {
  mode: 'ultimate';
  boardIndex: number;
  cellIndex: number;
  player: Player;
};

export type Move = ClassicMove | UltimateMove;

export type Outcome =
  | { kind: 'win'; winner: Player; line: readonly [number, number, number] }
  | { kind: 'draw' }
  | { kind: 'forfeit'; winner: Player; forfeitedBy: Player }
  | { kind: 'ongoing' };

export interface PlayerRecord {
  wins: number;
  losses: number;
  draws: number;
}

export interface Stats {
  X: PlayerRecord;
  O: PlayerRecord;
}

export interface GameRecord {
  id: string;
  mode: GameMode;
  startedAt: number;
  finishedAt: number;
  outcome: Exclude<Outcome, { kind: 'ongoing' }>;
  moves: Move[];
}

export const EMPTY_STATS: Stats = {
  X: { wins: 0, losses: 0, draws: 0 },
  O: { wins: 0, losses: 0, draws: 0 },
};

export const TIMER_OPTIONS = [10, 15, 30] as const;
export type TimerSeconds = (typeof TIMER_OPTIONS)[number];
