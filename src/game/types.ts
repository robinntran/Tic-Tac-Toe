export type Player = 'X' | 'O'
export type CellValue = Player | null
export type Board = CellValue[]

export type GameMode = 'pvp' | 'ai'
export type Difficulty = 'easy' | 'medium' | 'hard'

export type GameStatus =
  | { kind: 'playing'; turn: Player }
  | { kind: 'won'; winner: Player; line: number[] }
  | { kind: 'draw' }

export interface WinResult {
  winner: Player
  line: number[]
}
