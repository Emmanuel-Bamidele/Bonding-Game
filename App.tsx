import React, { useState, useCallback } from 'react';
import type { GameSettings } from './types';
import SetupScreen from './components/SetupScreen';
import GameScreen from './components/GameScreen';

type GameStatus = 'setup' | 'playing';

function App() {
  const [gameStatus, setGameStatus] = useState<GameStatus>('setup');
  const [gameSettings, setGameSettings] = useState<GameSettings | null>(null);

  const handleStartGame = useCallback((settings: GameSettings) => {
    setGameSettings(settings);
    setGameStatus('playing');
  }, []);

  const handleExitGame = useCallback(() => {
    setGameSettings(null);
    setGameStatus('setup');
  }, []);

  const renderContent = () => {
    switch (gameStatus) {
      case 'playing':
        return gameSettings && <GameScreen settings={gameSettings} onExitGame={handleExitGame} />;
      case 'setup':
      default:
        return <SetupScreen onStartGame={handleStartGame} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-indigo-900 font-sans p-2 sm:p-4 flex justify-center">
      <div className="w-full max-w-2xl mx-auto">
        {renderContent()}
      </div>
    </div>
  );
}

export default App;