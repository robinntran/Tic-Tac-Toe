import { createEmptyBoard, emptyCells, evaluateBoard, playMove } from './classic';
import type { AiDifficulty, Board, Player } from './types';

interface MinimaxResult {
  score: number;
  index: number | null;
}

function opponent(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

/**
 * Perfect-play minimax. Returns the best cell index for `aiPlayer`.
 * Score is from the AI's perspective: +10 win, -10 loss, 0 draw,
 * with depth penalties so faster wins / slower losses are preferred.
 */
export function minimaxBestMove(board: Board, aiPlayer: Player): number {
  const result = minimax(board, aiPlayer, aiPlayer, 0);
  if (result.index === null) {
    const open = emptyCells(board);
    if (open.length === 0) {
      throw new Error('No legal moves available');
    }
    return open[0];
  }
  return result.index;
}

function minimax(
  board: Board,
  aiPlayer: Player,
  current: Player,
  depth: number,
): MinimaxResult {
  const outcome = evaluateBoard(board);
  if (outcome.winner === aiPlayer) return { score: 10 - depth, index: null };
  if (outcome.winner === opponent(aiPlayer)) return { score: depth - 10, index: null };
  if (outcome.isDraw) return { score: 0, index: null };

  // Prefer center, then corners, then edges when scores tie — nicer play
  // without changing minimax optimality.
  const moves = emptyCells(board).sort((a, b) => movePriority(a) - movePriority(b));
  let best: MinimaxResult =
    current === aiPlayer
      ? { score: -Infinity, index: null }
      : { score: Infinity, index: null };

  for (const index of moves) {
    const next = playMove(board, index, current);
    const evaluation = minimax(next, aiPlayer, opponent(current), depth + 1);
    if (current === aiPlayer) {
      if (evaluation.score > best.score) {
        best = { score: evaluation.score, index };
      }
    } else if (evaluation.score < best.score) {
      best = { score: evaluation.score, index };
    }
  }

  return best;
}

function movePriority(index: number): number {
  if (index === 4) return 0;
  if ([0, 2, 6, 8].includes(index)) return 1;
  return 2;
}

/** Immediate winning move for `player`, or null if none. */
export function findWinningMove(board: Board, player: Player): number | null {
  for (const index of emptyCells(board)) {
    const next = playMove(board, index, player);
    if (evaluateBoard(next).winner === player) return index;
  }
  return null;
}

function randomChoice(indices: number[]): number {
  return indices[Math.floor(Math.random() * indices.length)];
}

/**
 * Choose an AI move for the given difficulty.
 * - easy: random legal move
 * - medium: win if possible, block if needed, else random
 * - hard: perfect minimax
 */
export function chooseAiMove(
  board: Board,
  aiPlayer: Player,
  difficulty: AiDifficulty,
): number {
  const open = emptyCells(board);
  if (open.length === 0) {
    throw new Error('No legal moves available');
  }

  switch (difficulty) {
    case 'easy':
      return randomChoice(open);
    case 'medium': {
      const win = findWinningMove(board, aiPlayer);
      if (win !== null) return win;
      const block = findWinningMove(board, opponent(aiPlayer));
      if (block !== null) return block;
      return randomChoice(open);
    }
    case 'hard':
      return minimaxBestMove(board, aiPlayer);
    default: {
      const _exhaustive: never = difficulty;
      return _exhaustive;
    }
  }
}

/** Helper used by tests: play a perfect AI game against itself from empty. */
export function perfectPlayDraws(): boolean {
  let board = createEmptyBoard();
  let current: Player = 'X';
  for (let i = 0; i < 9; i += 1) {
    const move = minimaxBestMove(board, current);
    board = playMove(board, move, current);
    const result = evaluateBoard(board);
    if (result.winner) return false;
    if (result.isDraw) return true;
    current = opponent(current);
  }
  return evaluateBoard(board).isDraw;
}
