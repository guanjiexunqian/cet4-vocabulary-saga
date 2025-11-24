import React, { useState } from 'react';
import { GameState, GameMode } from './types';
import { Menu } from './components/Menu';
import { GameScreen } from './components/GameScreen';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.STORY);
  const [finalScore, setFinalScore] = useState(0);

  const startGame = (mode: GameMode) => {
    setGameMode(mode);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (score: number, win: boolean) => {
    setFinalScore(score);
    setGameState(win ? GameState.VICTORY : GameState.DEFEAT);
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 font-sans text-slate-100 overflow-hidden select-none">
      {gameState === GameState.MENU || gameState === GameState.DEFEAT || gameState === GameState.VICTORY || gameState === GameState.API_KEY_ERROR ? (
        <Menu onStart={startGame} gameState={gameState} score={finalScore} />
      ) : (
        <GameScreen onGameOver={handleGameOver} mode={gameMode} />
      )}
    </div>
  );
};

export default App;
