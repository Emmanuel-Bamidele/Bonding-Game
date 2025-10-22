export interface Player {
  name: string;
}

export interface GameSettings {
  players: [Player, Player];
  timerDuration: number; // in seconds
  category: string;
  genre?: string;
  sport?: string;
  guessDifficulty?: 'Easy' | 'Medium' | 'Hard';
  playMusic: boolean;
  musicType: string;
  endCondition: 'none' | 'turns' | 'time';
  maxTurns?: number;
  maxTime?: number; // in seconds
}

// Fix: Add SerializableState interface to be used for saving and loading game state.
export interface SerializableState {
  settings: GameSettings;
  drawnNumbers: number[];
  currentPlayerIndex: number;
  totalTimeLeft: number | null;
}
