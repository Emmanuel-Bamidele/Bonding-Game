import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { GameSettings } from '../types';
import { MIN_NUMBER, MAX_NUMBER } from '../constants';
import { generateQuestion } from '../services/geminiService';
import Timer from './Timer';
import MusicPlayer from './MusicPlayer';

interface GameScreenProps {
  settings: GameSettings;
  onExitGame: () => void;
}

const LoadingSpinner: React.FC = () => (
  <div className="flex justify-center items-center p-8">
    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500"></div>
  </div>
);

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const GameOverScreen: React.FC<{ message: string; onReset: () => void; }> = ({ message, onReset }) => (
    <div className="absolute inset-0 bg-gray-900 bg-opacity-80 flex flex-col items-center justify-center text-center p-8 z-20 animate-fade-in">
        <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-4">Game Over</h2>
        <p className="text-xl text-gray-300 mb-8">{message}</p>
        <button 
            onClick={onReset} 
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300"
        >
            Play Again
        </button>
    </div>
);

const GameScreen: React.FC<GameScreenProps> = ({ settings, onExitGame }) => {
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [drawnNumbers, setDrawnNumbers] = useState<Set<number>>(new Set());
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [turnInProgress, setTurnInProgress] = useState(false);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const [gameOver, setGameOver] = useState({ isOver: false, message: '' });
  const [totalTimeLeft, setTotalTimeLeft] = useState(settings.endCondition === 'time' ? settings.maxTime : null);
  
  const [wordToGuess, setWordToGuess] = useState('');
  const [isWordRevealed, setIsWordRevealed] = useState(false);

  useEffect(() => {
    if (settings.endCondition !== 'time' || totalTimeLeft === null) return;

    const interval = setInterval(() => {
        setTotalTimeLeft(prev => {
            if (prev !== null && prev <= 1) {
                clearInterval(interval);
                setGameOver({ isOver: true, message: "Time's up! The game is over." });
                return 0;
            }
            return (prev ?? 0) - 1;
        });
    }, 1000);

    return () => clearInterval(interval);
  }, [settings.endCondition]);

  const currentPlayer = useMemo(() => settings.players[currentPlayerIndex], [settings.players, currentPlayerIndex]);

  const handleGetNumber = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    setCurrentQuestion(null);
    setCurrentNumber(null);
    
    let randomNumber;
    do {
      randomNumber = Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1)) + MIN_NUMBER;
    } while (drawnNumbers.has(randomNumber));

    const question = await generateQuestion(settings.category, randomNumber, settings.genre, settings.sport);
    
    setDrawnNumbers(prev => new Set(prev).add(randomNumber));
    setCurrentNumber(randomNumber);
    setCurrentQuestion(question);
    setIsLoading(false);
    setTurnInProgress(true);
    setIsTimerRunning(true);
  }, [isLoading, drawnNumbers, settings.category, settings.genre, settings.sport]);
  
  const handleGenerateHint = useCallback(async () => {
    if (isLoading || !wordToGuess.trim()) return;
    setIsLoading(true);
    setCurrentQuestion(null);
    
    const hint = await generateQuestion(settings.category, 0, undefined, undefined, wordToGuess, settings.guessDifficulty);
    
    setCurrentQuestion(hint);
    setIsLoading(false);
  }, [isLoading, wordToGuess, settings.category, settings.guessDifficulty]);

  const handleStartGuessTurn = useCallback(() => {
    handleGenerateHint();
    setDrawnNumbers(prev => new Set(prev).add(drawnNumbers.size + 1));
    setTurnInProgress(true);
    setIsTimerRunning(true);
  }, [handleGenerateHint, drawnNumbers.size]);

  const handleEndTurn = useCallback(() => {
    setIsTimerRunning(false);
    setTurnInProgress(false);
     if (settings.endCondition === 'turns' && drawnNumbers.size >= (settings.maxTurns ?? Infinity)) {
        setGameOver({ isOver: true, message: 'You have completed all the turns!' });
        return;
    }
    setCurrentPlayerIndex(prev => (prev + 1) % 2);
    setCurrentNumber(null);
    setCurrentQuestion(null);
    setTimerResetKey(prev => prev + 1);
    setWordToGuess('');
    setIsWordRevealed(false);
  }, [settings.endCondition, settings.maxTurns, drawnNumbers.size]);
  
  const handleTimeUp = useCallback(() => {
      handleEndTurn();
  }, [handleEndTurn]);

  const getPromptTitle = (category: string) => {
    switch (category) {
      case 'Truth or Dare': return 'Truth or Dare';
      case 'Do Something': return 'Your Challenge';
      case 'Sing a Song': return 'Your Song Prompt';
      case 'Sport': return 'Your Sporting Challenge';
      case 'Guess the Word': return "Here's your hint:";
      default: return 'Your Question';
    }
  };

  return (
    <div className="relative bg-gray-800 bg-opacity-50 backdrop-blur-md p-4 sm:p-8 rounded-2xl shadow-2xl border border-gray-700 flex flex-col">
      {gameOver.isOver && <GameOverScreen message={gameOver.message} onReset={onExitGame} />}
      <MusicPlayer musicType={settings.musicType} isPlaying={settings.playMusic} />
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 text-center sm:text-left">
          {currentPlayer.name}'s Turn
        </h2>
        <div className="flex items-center gap-4">
          {settings.endCondition === 'time' && totalTimeLeft !== null && (
            <div className="text-base sm:text-lg font-mono font-semibold text-gray-300 bg-gray-900 px-3 py-1 rounded-md">
              Game Time: {formatTime(totalTimeLeft)}
            </div>
          )}
          <button onClick={onExitGame} className="bg-gray-700 text-white py-2 px-3 rounded-lg hover:bg-red-600 transition-colors text-sm">
            Exit
          </button>
        </div>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center text-center">
        <Timer 
          duration={settings.timerDuration}
          onTimeUp={handleTimeUp}
          isRunning={isTimerRunning}
          resetKey={timerResetKey}
        />

        <div className="my-8 w-full min-h-[180px] sm:min-h-[200px] flex flex-col justify-center items-center p-4 sm:p-6 bg-gray-900 rounded-lg border border-gray-600">
          {isLoading ? <LoadingSpinner /> : (
            <>
              {!currentQuestion && !turnInProgress ? (
                settings.category === 'Guess the Word' 
                  ? <p className="text-gray-400 text-lg">Type a secret word for your partner to guess!</p>
                  : <p className="text-gray-400 text-lg">Click the button below to get your challenge!</p>
              ) : (
                <div className="text-center w-full">
                  {settings.category !== 'Guess the Word' && currentNumber && (
                    <p className="text-xl text-indigo-300 font-semibold mb-4">Number: <span className="text-4xl sm:text-5xl font-bold text-white">{currentNumber}</span></p>
                  )}
                  <h3 className="text-base sm:text-lg font-semibold text-gray-400 mb-2">{getPromptTitle(settings.category)}</h3>
                  <p className="text-xl sm:text-2xl text-gray-200 leading-relaxed">{currentQuestion}</p>
                  {settings.category === 'Guess the Word' && isWordRevealed && (
                    <p className="mt-4 text-xl text-yellow-400 font-bold animate-fade-in">The word was: {wordToGuess}</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {settings.category === 'Guess the Word' ? (
          !turnInProgress ? (
            <div className="w-full flex flex-col sm:flex-row gap-4 items-center">
              <input type="text" value={wordToGuess} onChange={(e) => setWordToGuess(e.target.value)} placeholder="Type your secret word here..." className="w-full bg-gray-700 text-white placeholder-gray-400 p-3 rounded-lg border-2 border-transparent focus:border-purple-500 focus:ring-0 transition" />
              <button onClick={handleStartGuessTurn} disabled={isLoading || !wordToGuess.trim()} className="w-full sm:w-auto flex-shrink-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100">
                Generate Hint
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-4">
              <button onClick={handleGenerateHint} disabled={isLoading} className="w-full sm:w-auto bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-indigo-500 transform transition-colors duration-300 disabled:opacity-50">
                New Hint
              </button>
              <button onClick={() => setIsWordRevealed(!isWordRevealed)} className="w-full sm:w-auto bg-gray-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-gray-500 transform transition-colors duration-300">
                {isWordRevealed ? 'Hide Word' : 'Reveal Word'}
              </button>
              <button onClick={handleEndTurn} className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300">
                End Turn
              </button>
            </div>
          )
        ) : (
          !turnInProgress ? (
            <button onClick={handleGetNumber} disabled={isLoading} className="w-full md:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100">
              Get Your Prompt
            </button>
          ) : (
            <button onClick={handleEndTurn} className="w-full md:w-auto bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300">
              End Turn
            </button>
          )
        )}
      </div>

      <div className="mt-8 pt-4 border-t border-gray-700">
        <h3 className="text-sm text-gray-400 mb-2">
            Turns Completed: {drawnNumbers.size}
            {settings.endCondition === 'turns' && ` / ${settings.maxTurns}`}
        </h3>
        <div className="h-20 overflow-y-auto bg-gray-900 p-2 rounded-md">
          <p className="text-gray-500 text-xs break-words">
            {[...drawnNumbers].sort((a, b) => a - b).join(', ')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default GameScreen;