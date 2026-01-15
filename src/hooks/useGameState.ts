import { useState, useEffect, useCallback } from 'react';
import { 
  DatabaseAdapter, 
  GameData, 
  defaultGameData,
  createDatabaseAdapter,
  AdapterType 
} from '@/lib/database';

export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';

export interface GameSettings {
  operations: Operation[];
  addSubRange: [number, number];
  multiplyRange: [number, number];
  divideRange: [number, number];
  timerSeconds: number | null; // null = no timer, otherwise seconds per question
}

export interface GameState {
  points: number;
  collectedCards: string[];
  settings: GameSettings;
}

// Configure which adapter to use
const ADAPTER_TYPE: AdapterType = 'localStorage'; // Change to 'googleSheets' when ready

export const useGameState = () => {
  const [adapter] = useState<DatabaseAdapter>(() => 
    createDatabaseAdapter({ type: ADAPTER_TYPE })
  );
  const [isLoading, setIsLoading] = useState(true);
  const [state, setState] = useState<GameState>({
    points: defaultGameData.points,
    collectedCards: defaultGameData.collectedCards,
    settings: defaultGameData.settings,
  });

  // Initialize adapter and load data
  useEffect(() => {
    const initAdapter = async () => {
      await adapter.init();
      const data = await adapter.getData();
      if (data) {
        setState({
          points: data.points,
          collectedCards: data.collectedCards,
          settings: data.settings,
        });
      }
      setIsLoading(false);
    };
    initAdapter();
  }, [adapter]);

  // Save state changes
  const saveState = useCallback(async (newState: GameState) => {
    setState(newState);
    await adapter.saveData({
      points: newState.points,
      collectedCards: newState.collectedCards,
      settings: newState.settings,
    });
  }, [adapter]);

  const addPoints = useCallback((amount: number) => {
    setState(prev => {
      const newState = { ...prev, points: prev.points + amount };
      adapter.saveData({
        points: newState.points,
        collectedCards: newState.collectedCards,
        settings: newState.settings,
      });
      return newState;
    });
  }, [adapter]);

  const spendPoints = useCallback((amount: number): boolean => {
    if (state.points >= amount) {
      setState(prev => {
        const newState = { ...prev, points: prev.points - amount };
        adapter.saveData({
          points: newState.points,
          collectedCards: newState.collectedCards,
          settings: newState.settings,
        });
        return newState;
      });
      return true;
    }
    return false;
  }, [state.points, adapter]);

  const collectCard = useCallback((cardId: string) => {
    if (!state.collectedCards.includes(cardId)) {
      setState(prev => {
        const newState = {
          ...prev,
          collectedCards: [...prev.collectedCards, cardId],
        };
        adapter.saveData({
          points: newState.points,
          collectedCards: newState.collectedCards,
          settings: newState.settings,
        });
        return newState;
      });
    }
  }, [state.collectedCards, adapter]);

  const hasCard = useCallback((cardId: string): boolean => {
    return state.collectedCards.includes(cardId);
  }, [state.collectedCards]);

  const updateSettings = useCallback((newSettings: Partial<GameSettings>) => {
    setState(prev => {
      const newState = {
        ...prev,
        settings: { ...prev.settings, ...newSettings },
      };
      adapter.saveData({
        points: newState.points,
        collectedCards: newState.collectedCards,
        settings: newState.settings,
      });
      return newState;
    });
  }, [adapter]);

  const resetProgress = useCallback(async () => {
    const newState = {
      points: 0,
      collectedCards: [],
      settings: state.settings,
    };
    setState(newState);
    await adapter.reset({
      points: 0,
      collectedCards: [],
      settings: state.settings,
    });
  }, [state.settings, adapter]);

  return {
    points: state.points,
    collectedCards: state.collectedCards,
    settings: state.settings,
    isLoading,
    addPoints,
    spendPoints,
    collectCard,
    hasCard,
    updateSettings,
    resetProgress,
  };
};
