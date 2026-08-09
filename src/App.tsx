import { useEffect, useMemo, useRef, useState } from 'react';
import { Board } from './components/Board';
import { Confetti } from './components/Confetti';
import { GameControls } from './components/GameControls';
import { Scoreboard } from './components/Scoreboard';
import { UltimateBoard } from './components/UltimateBoard';
import {
  chooseAiMove,
  createEmptyBoard,
  createUltimateState,
  evaluateBoard,
  evaluateMetaBoard,
  isUltimateDraw,
  nextPlayer,
  playMove,
  playUltimateMove,
  type AiDifficulty,
  type GameMode,
  type PlayMode,
  type Player,
  type Scores,
} from './game';
import { useSound } from './hooks/useSound';
import { useTheme } from './hooks/useTheme';
import './App.css';

const HUMAN: Player = 'X';
const AI: Player = 'O';

export default function App() {
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [playMode, setPlayMode] = useState<PlayMode>('pvp');
  const [difficulty, setDifficulty] = useState<AiDifficulty>('hard');

  const [board, setBoard] = useState(createEmptyBoard);
  const [current, setCurrent] = useState<Player>('X');
  const [ultimate, setUltimate] = useState(createUltimateState);
  const [scores, setScores] = useState<Scores>({ X: 0, O: 0, draws: 0 });
  const [celebrate, setCelebrate] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const { enabled: soundEnabled, toggleSound, play } = useSound();
  const aiTimer = useRef<number | null>(null);
  const scoredRound = useRef(false);
  const boardRef = useRef(board);
  const ultimateRef = useRef(ultimate);
  boardRef.current = board;
  ultimateRef.current = ultimate;

  const classicResult = useMemo(() => evaluateBoard(board), [board]);
  const ultimateMeta = useMemo(
    () => evaluateMetaBoard(ultimate.boardWinners),
    [ultimate.boardWinners],
  );
  const ultimateDraw = gameMode === 'ultimate' && isUltimateDraw(ultimate);

  const gameOver =
    gameMode === 'classic'
      ? classicResult.winner !== null || classicResult.isDraw
      : ultimateMeta.winner !== null || ultimateDraw;

  const activePlayer = gameMode === 'classic' ? current : ultimate.current;

  useEffect(() => {
    return () => {
      if (aiTimer.current !== null) window.clearTimeout(aiTimer.current);
    };
  }, []);

  useEffect(() => {
    if (gameMode !== 'classic' || playMode !== 'ai' || gameOver) return;
    if (current !== AI) return;

    const snapshot = boardRef.current;
    aiTimer.current = window.setTimeout(() => {
      const move = chooseAiMove(snapshot, AI, difficulty);
      applyClassicMove(move, AI);
    }, 380);

    return () => {
      if (aiTimer.current !== null) window.clearTimeout(aiTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, current, playMode, gameMode, gameOver, difficulty]);

  function bumpScore(winner: Player | null, isDraw: boolean) {
    if (scoredRound.current) return;
    scoredRound.current = true;
    if (winner) {
      setScores((s) => ({ ...s, [winner]: s[winner] + 1 }));
      setCelebrate(true);
      void play('win');
    } else if (isDraw) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
      void play('draw');
    }
  }

  function applyClassicMove(index: number, player: Player) {
    const prev = boardRef.current;
    const next = playMove(prev, index, player);
    if (next === prev) return;

    setBoard(next);
    boardRef.current = next;
    void play('move');

    const outcome = evaluateBoard(next);
    if (outcome.winner || outcome.isDraw) {
      bumpScore(outcome.winner, outcome.isDraw);
    } else {
      setCurrent(nextPlayer(player));
    }
  }

  function handleClassicCell(index: number) {
    if (gameOver) return;
    if (playMode === 'ai' && current === AI) return;
    applyClassicMove(index, current);
  }

  function handleUltimateCell(boardIndex: number, cellIndex: number) {
    if (gameOver) return;

    const result = playUltimateMove(ultimateRef.current, boardIndex, cellIndex);
    if (!result.ok) return;

    ultimateRef.current = result.state;
    setUltimate(result.state);
    void play('move');

    const isDraw = result.metaResult.winner === null && isUltimateDraw(result.state);
    if (result.metaResult.winner || isDraw) {
      bumpScore(result.metaResult.winner, isDraw);
    }
  }

  function newRound() {
    scoredRound.current = false;
    setCelebrate(false);
    const empty = createEmptyBoard();
    setBoard(empty);
    boardRef.current = empty;
    setCurrent('X');
    const nextUltimate = createUltimateState();
    setUltimate(nextUltimate);
    ultimateRef.current = nextUltimate;
  }

  function resetAll() {
    newRound();
    setScores({ X: 0, O: 0, draws: 0 });
  }

  function handleGameModeChange(mode: GameMode) {
    setGameMode(mode);
    newRound();
  }

  function handlePlayModeChange(mode: PlayMode) {
    setPlayMode(mode);
    newRound();
  }

  const status = (() => {
    if (gameMode === 'classic') {
      if (classicResult.winner) {
        if (playMode === 'ai') {
          return classicResult.winner === HUMAN ? 'You win!' : 'AI wins!';
        }
        return `Player ${classicResult.winner} wins!`;
      }
      if (classicResult.isDraw) return "It's a draw!";
      if (playMode === 'ai') {
        return current === HUMAN ? 'Your turn' : 'AI is thinking…';
      }
      return `Player ${current}'s turn`;
    }

    if (ultimateMeta.winner) return `Player ${ultimateMeta.winner} wins Ultimate!`;
    if (ultimateDraw) return "It's a draw!";
    if (ultimate.activeBoard === null) {
      return `Player ${ultimate.current}'s turn · any board`;
    }
    return `Player ${ultimate.current}'s turn · board ${ultimate.activeBoard + 1}`;
  })();

  const xLabel = playMode === 'ai' && gameMode === 'classic' ? 'You (X)' : 'Player X';
  const oLabel = playMode === 'ai' && gameMode === 'classic' ? 'AI (O)' : 'Player O';

  return (
    <main className="app">
      <Confetti active={celebrate} />
      <div className={`shell ${gameMode === 'ultimate' ? 'shell--wide' : ''}`}>
        <header className="header">
          <p className="brand">Gridlock</p>
          <h1>Tic-Tac-Toe</h1>
          <p className="subtitle">
            {gameMode === 'ultimate'
              ? 'Nine boards · win the grid to win the game'
              : playMode === 'ai'
                ? 'Challenge the minimax AI'
                : 'Two-player · first to three in a row'}
          </p>
        </header>

        <Scoreboard
          scores={scores}
          current={activePlayer}
          gameOver={gameOver}
          xLabel={xLabel}
          oLabel={oLabel}
        />

        <p
          className={`status ${
            classicResult.winner || ultimateMeta.winner
              ? `status--win-${classicResult.winner ?? ultimateMeta.winner}`
              : ''
          }`}
          role="status"
          aria-live="polite"
        >
          {status}
        </p>

        {gameMode === 'classic' ? (
          <Board
            board={board}
            result={classicResult}
            disabled={gameOver || (playMode === 'ai' && current === AI)}
            onCellSelect={handleClassicCell}
          />
        ) : (
          <UltimateBoard
            state={ultimate}
            disabled={gameOver}
            onCellSelect={handleUltimateCell}
          />
        )}

        <GameControls
          gameMode={gameMode}
          playMode={playMode}
          difficulty={difficulty}
          soundEnabled={soundEnabled}
          theme={theme}
          onGameModeChange={handleGameModeChange}
          onPlayModeChange={handlePlayModeChange}
          onDifficultyChange={setDifficulty}
          onNewRound={newRound}
          onResetScores={resetAll}
          onToggleSound={toggleSound}
          onToggleTheme={toggleTheme}
        />
      </div>
      <footer className="footer">Classic · AI · Ultimate</footer>
    </main>
  );
}
