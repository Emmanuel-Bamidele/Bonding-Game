import React, { useState, useCallback } from 'react';
import { CATEGORIES, GENRES, SPORTS, MUSIC_TYPES, END_CONDITIONS, GUESS_DIFFICULTIES } from '../constants';
import type { GameSettings } from '../types';

interface SetupScreenProps {
  onStartGame: (settings: GameSettings) => void;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStartGame }) => {
  const [player1, setPlayer1] = useState('');
  const [player2, setPlayer2] = useState('');
  const [duration, setDuration] = useState('60');
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [genre, setGenre] = useState(GENRES[0]);
  const [sport, setSport] = useState(SPORTS[0]);
  const [guessDifficulty, setGuessDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [playMusic, setPlayMusic] = useState(true);
  const [musicType, setMusicType] = useState(MUSIC_TYPES[1]);
  const [endCondition, setEndCondition] = useState<'none' | 'turns' | 'time'>('none');
  const [maxTurns, setMaxTurns] = useState('10');
  const [maxTime, setMaxTime] = useState('15');


  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (player1 && player2 && parseInt(duration, 10) > 0) {
      onStartGame({
        players: [{ name: player1 }, { name: player2 }],
        timerDuration: parseInt(duration, 10),
        category,
        genre: category === 'Sing a Song' ? genre : undefined,
        sport: category === 'Sport' ? sport : undefined,
        guessDifficulty: category === 'Guess the Word' ? guessDifficulty : undefined,
        playMusic: musicType !== 'None' && playMusic,
        musicType,
        endCondition: endCondition,
        maxTurns: endCondition === 'turns' ? parseInt(maxTurns, 10) : undefined,
        maxTime: endCondition === 'time' ? parseInt(maxTime, 10) * 60 : undefined, // convert minutes to seconds
      });
    }
  }, [player1, player2, duration, category, genre, sport, guessDifficulty, playMusic, musicType, onStartGame, endCondition, maxTurns, maxTime]);

  const isFormValid = player1.trim() !== '' && player2.trim() !== '' && parseInt(duration, 10) > 0;

  return (
    <div className="bg-gray-800 bg-opacity-50 backdrop-blur-md p-4 sm:p-8 rounded-2xl shadow-2xl border border-gray-700 text-center animate-fade-in">
      <h1 className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-2">Partner Turn Time</h1>
      <p className="text-gray-300 mb-6">Set up your game for a memorable time together.</p>
      
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <input
            type="text"
            value={player1}
            onChange={(e) => setPlayer1(e.target.value)}
            placeholder="Partner 1 Name"
            className="w-full bg-gray-700 text-white placeholder-gray-400 p-3 rounded-lg border-2 border-transparent focus:border-purple-500 focus:ring-0 transition"
          />
          <input
            type="text"
            value={player2}
            onChange={(e) => setPlayer2(e.target.value)}
            placeholder="Partner 2 Name"
            className="w-full bg-gray-700 text-white placeholder-gray-400 p-3 rounded-lg border-2 border-transparent focus:border-pink-500 focus:ring-0 transition"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Category</label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {CATEGORIES.map(({ name, Icon }) => (
              <button
                type="button"
                key={name}
                onClick={() => setCategory(name)}
                className={`group flex flex-col items-center justify-center p-2 sm:p-3 rounded-lg border-2 transition-all duration-200 ${category === name ? 'border-purple-500 bg-purple-500 bg-opacity-20' : 'border-gray-600 bg-gray-700 hover:border-purple-400 hover:bg-gray-600'}`}
              >
                <Icon />
                <span className="text-xs text-center text-white mt-1">{name}</span>
              </button>
            ))}
          </div>
        </div>

        {category === 'Sing a Song' && (
          <div className="animate-fade-in">
            <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Music Genre</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition appearance-none"
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        )}
        
        {category === 'Sport' && (
          <div className="animate-fade-in">
            <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Type of Sport</label>
            <select
              value={sport}
              onChange={(e) => setSport(e.target.value)}
              className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition appearance-none"
            >
              {SPORTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
        
        {category === 'Guess the Word' && (
          <div className="animate-fade-in">
            <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Hint Difficulty</label>
            <select
              value={guessDifficulty}
              onChange={(e) => setGuessDifficulty(e.target.value as any)}
              className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition appearance-none"
            >
              {GUESS_DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-end">
           <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Turn Duration (seconds)</label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              min="10"
              className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Background Music</label>
            <select
              value={musicType}
              onChange={(e) => setMusicType(e.target.value)}
              className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition appearance-none"
            >
              {MUSIC_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 text-left">End Game Condition</label>
            <select
              value={endCondition}
              onChange={(e) => setEndCondition(e.target.value as any)}
              className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition appearance-none"
            >
              <option value="none">Play Indefinitely</option>
              <option value="turns">After a Number of Turns</option>
              <option value="time">After a Set Time</option>
            </select>
        </div>

        {endCondition === 'turns' && (
             <div className="animate-fade-in">
                <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Max Number of Turns</label>
                <input
                  type="number"
                  value={maxTurns}
                  onChange={(e) => setMaxTurns(e.target.value)}
                  min="2"
                  step="2"
                  className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition"
                />
            </div>
        )}

        {endCondition === 'time' && (
            <div className="animate-fade-in">
                <label className="block text-sm font-medium text-gray-300 mb-2 text-left">Total Game Time (minutes)</label>
                <input
                  type="number"
                  value={maxTime}
                  onChange={(e) => setMaxTime(e.target.value)}
                  min="1"
                  className="w-full bg-gray-700 text-white p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition"
                />
            </div>
        )}

        <button
          type="submit"
          disabled={!isFormValid}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
        >
          Start Game
        </button>
      </form>
    </div>
  );
};

export default SetupScreen;