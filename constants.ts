import React from 'react';
import { BondingIcon, FunnyMemoriesIcon, FutureDreamsIcon, DeepThoughtsIcon, SillyDebatesIcon, TruthOrDareIcon, DoSomethingIcon, SingASongIcon, SportIcon, GuessTheWordIcon } from './components/CategoryIcons';

export const CATEGORIES = [
    { name: 'Bonding', Icon: BondingIcon },
    { name: 'Funny Memories', Icon: FunnyMemoriesIcon },
    { name: 'Future Dreams', Icon: FutureDreamsIcon },
    { name: 'Deep Thoughts', Icon: DeepThoughtsIcon },
    { name: 'Silly Debates', Icon: SillyDebatesIcon },
    { name: 'Truth or Dare', Icon: TruthOrDareIcon },
    { name: 'Do Something', Icon: DoSomethingIcon },
    { name: 'Sing a Song', Icon: SingASongIcon },
    { name: 'Sport', Icon: SportIcon },
    { name: 'Guess the Word', Icon: GuessTheWordIcon },
];

export const GENRES = ['Afrobeat', 'Amapiano', 'Country', 'Electronic', 'Hip Hop', 'Jazz', 'Pop', 'R&B', 'Rock', 'Show Tune'];
export const SPORTS = ['Soccer', 'Basketball', 'American Football', 'Baseball', 'Tennis', 'Formula 1', 'MMA/Boxing', 'Golf', 'Cricket'];
export const MUSIC_TYPES = ['None', 'Calm', 'Upbeat', 'Romantic'];
export const END_CONDITIONS = ['None', 'Max Turns', 'Max Time'];
export const GUESS_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const MIN_NUMBER = 1;
export const MAX_NUMBER = 3000;