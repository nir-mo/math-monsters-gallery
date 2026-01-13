import { useState, useEffect } from 'react';

export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';

export interface GameSettings {
  operations: Operation[];
  addSubRange: [number, number]; // min and max for addition/subtraction
  multiplyRange: [number, number]; // min and max for multiplication
  divideRange: [number, number]; // min and max for division divisor
}

export interface GameState {
  points: number;
  collectedCards: string[];
  settings: GameSettings;
}

const defaultSettings: GameSettings = {
  operations: ['addition'],
  addSubRange: [0, 10],
  multiplyRange: [0, 5],
  divideRange: [1, 5],
};

const STORAGE_KEY = 'math-creatures-game-state';

export const useGameState = () => {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {
          points: 0,
          collectedCards: [],
          settings: defaultSettings,
        };
      }
    }
    return {
      points: 0,
      collectedCards: [],
      settings: defaultSettings,
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addPoints = (amount: number) => {
    setState(prev => ({ ...prev, points: prev.points + amount }));
  };

  const spendPoints = (amount: number): boolean => {
    if (state.points >= amount) {
      setState(prev => ({ ...prev, points: prev.points - amount }));
      return true;
    }
    return false;
  };

  const collectCard = (cardId: string) => {
    if (!state.collectedCards.includes(cardId)) {
      setState(prev => ({
        ...prev,
        collectedCards: [...prev.collectedCards, cardId],
      }));
    }
  };

  const hasCard = (cardId: string): boolean => {
    return state.collectedCards.includes(cardId);
  };

  const updateSettings = (newSettings: Partial<GameSettings>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings },
    }));
  };

  const resetProgress = () => {
    setState({
      points: 0,
      collectedCards: [],
      settings: state.settings,
    });
  };

  return {
    points: state.points,
    collectedCards: state.collectedCards,
    settings: state.settings,
    addPoints,
    spendPoints,
    collectCard,
    hasCard,
    updateSettings,
    resetProgress,
  };
};
