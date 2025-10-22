import React, { useState, useCallback } from 'react';
import type { SerializableState } from '../types';
import { deserializeState } from '../utils/stateSerializer';

interface MenuScreenProps {
  onHost: () => void;
  onLoad: (state: SerializableState) => void;
}

const MenuScreen: React.FC<MenuScreenProps> = ({ onHost, onLoad }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleLoadGame = useCallback(() => {
    if (!code.trim()) {
      setError('Please paste a game code.');
      return;
    }
    const state = deserializeState(code);
    if (state) {
      setError('');
      onLoad(state);
    } else {
      setError('Invalid game code. Please check and try again.');
    }
  }, [code, onLoad]);

  return (
    <div className="bg-gray-800 bg-opacity-50 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-gray-700 text-center animate-fade-in flex flex-col items-center">
      <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-2">Partner Turn Time</h1>
      <p className="text-gray-300 mb-8">Play together, whether you're in the same room or miles apart.</p>

      <div className="w-full max-w-sm space-y-6">
        <button
          onClick={onHost}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:scale-105 transform transition-transform duration-300"
        >
          Host a New Game
        </button>
        
        <div className="w-full">
            <div className="relative flex items-center justify-center my-4">
                <div className="w-full h-px bg-gray-600"></div>
                <span className="absolute px-2 bg-gray-800 text-gray-400">OR</span>
            </div>

            <h2 className="text-xl font-semibold text-white mb-3">Join / Continue Game</h2>
            <p className="text-sm text-gray-400 mb-4">Paste the code from your partner below.</p>
            <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste game code here..."
                className="w-full h-28 bg-gray-700 text-white placeholder-gray-400 p-3 rounded-lg border-2 border-transparent focus:border-indigo-500 focus:ring-0 transition resize-none"
            />
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
             <button
              onClick={handleLoadGame}
              className="w-full mt-4 bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:bg-indigo-500 transform transition-colors duration-300 disabled:opacity-50"
              disabled={!code.trim()}
            >
              Load Game
            </button>
        </div>
      </div>
    </div>
  );
};

export default MenuScreen;
