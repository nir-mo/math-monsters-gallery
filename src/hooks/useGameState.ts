import { useState, useEffect, useCallback } from 'react';
import {
  DatabaseAdapter,
  GameData,
  defaultGameData,
  defaultDefeatedRocketMembers,
  createDatabaseAdapter,
  AdapterType
} from '@/lib/database';

export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division' | 'powerOfTwo';

export type TeamRocketMemberId = 'jessie' | 'james' | 'cassidy' | 'meowth' | 'giovanni';

export interface DefeatedRocketMembers {
  jessie: boolean;
  james: boolean;
  cassidy: boolean;
  meowth: boolean;
  giovanni: boolean;
}

export interface GameSettings {
  operations: Operation[];
  addSubRange: [number, number];
  multiplyRange: [number, number];
  divideRange: [number, number];
  timerSeconds: number | null; // null = no timer, otherwise seconds per question
  // Power of Two settings
  powerOfTwoEnabled: boolean;
  powerOfTwoMaxExponent: number; // 1-10
  // Team Rocket Battle settings
  teamRocketOperations: Operation[];
  teamRocketEquationLength: 2 | 3 | 4;
  teamRocketNumberRange: [number, number];
}

export interface GameState {
  points: number;
  teamRocketPoints: number;
  collectedCards: string[];
  settings: GameSettings;
  defeatedRocketMembers: DefeatedRocketMembers;
}

// Configure which adapter to use
const ADAPTER_TYPE: AdapterType = 'localStorage'; // Change to 'googleSheets' when ready

// Helper to merge loaded settings with defaults for backwards compatibility
const mergeWithDefaults = (data: GameData | null): GameState => {
  if (!data) {
    return {
      points: defaultGameData.points,
      teamRocketPoints: 0,
      collectedCards: defaultGameData.collectedCards,
      settings: defaultGameData.settings as GameSettings,
      defeatedRocketMembers: defaultDefeatedRocketMembers,
    };
  }

  // Merge settings with defaults to handle missing new fields
  const mergedSettings: GameSettings = {
    operations: data.settings.operations,
    addSubRange: data.settings.addSubRange,
    multiplyRange: data.settings.multiplyRange,
    divideRange: data.settings.divideRange,
    timerSeconds: data.settings.timerSeconds,
    powerOfTwoEnabled: data.settings.powerOfTwoEnabled ?? false,
    powerOfTwoMaxExponent: data.settings.powerOfTwoMaxExponent ?? 5,
    teamRocketOperations: data.settings.teamRocketOperations ?? ['addition'],
    teamRocketEquationLength: data.settings.teamRocketEquationLength ?? 2,
    teamRocketNumberRange: data.settings.teamRocketNumberRange ?? [0, 10],
  };

  return {
    points: data.points,
    teamRocketPoints: data.teamRocketPoints ?? 0,
    collectedCards: data.collectedCards,
    settings: mergedSettings,
    defeatedRocketMembers: {
      ...defaultDefeatedRocketMembers,
      ...(data.defeatedRocketMembers ?? {}),
    },
  };
};

export const useGameState = () => {
  const [adapter] = useState<DatabaseAdapter>(() =>
    createDatabaseAdapter({ type: ADAPTER_TYPE })
  );
  const [isLoading, setIsLoading] = useState(true);
  const [state, setState] = useState<GameState>(() => mergeWithDefaults(null));

  // Initialize adapter and load data
  useEffect(() => {
    const initAdapter = async () => {
      await adapter.init();
      const data = await adapter.getData();
      setState(mergeWithDefaults(data));
      setIsLoading(false);
    };
    initAdapter();
  }, [adapter]);

  // Helper to save state to adapter
  const saveToAdapter = useCallback((newState: GameState) => {
    adapter.saveData({
      points: newState.points,
      teamRocketPoints: newState.teamRocketPoints,
      collectedCards: newState.collectedCards,
      settings: newState.settings,
      defeatedRocketMembers: newState.defeatedRocketMembers,
    });
  }, [adapter]);

  // Save state changes
  const saveState = useCallback(async (newState: GameState) => {
    setState(newState);
    saveToAdapter(newState);
  }, [saveToAdapter]);

  const addPoints = useCallback((amount: number) => {
    setState(prev => {
      const newState = { ...prev, points: prev.points + amount };
      saveToAdapter(newState);
      return newState;
    });
  }, [saveToAdapter]);

  const spendPoints = useCallback((amount: number): boolean => {
    if (state.points >= amount) {
      setState(prev => {
        const newState = { ...prev, points: prev.points - amount };
        saveToAdapter(newState);
        return newState;
      });
      return true;
    }
    return false;
  }, [state.points, saveToAdapter]);

  const addTRPoints = useCallback((amount: number) => {
    setState(prev => {
      const newState = { ...prev, teamRocketPoints: prev.teamRocketPoints + amount };
      saveToAdapter(newState);
      return newState;
    });
  }, [saveToAdapter]);

  const spendTRPoints = useCallback((amount: number): boolean => {
    if (state.teamRocketPoints >= amount) {
      setState(prev => {
        const newState = { ...prev, teamRocketPoints: prev.teamRocketPoints - amount };
        saveToAdapter(newState);
        return newState;
      });
      return true;
    }
    return false;
  }, [state.teamRocketPoints, saveToAdapter]);

  const collectCard = useCallback((cardId: string) => {
    if (!state.collectedCards.includes(cardId)) {
      setState(prev => {
        const newState = {
          ...prev,
          collectedCards: [...prev.collectedCards, cardId],
        };
        saveToAdapter(newState);
        return newState;
      });
    }
  }, [state.collectedCards, saveToAdapter]);

  const hasCard = useCallback((cardId: string): boolean => {
    return state.collectedCards.includes(cardId);
  }, [state.collectedCards]);

  const updateSettings = useCallback((newSettings: Partial<GameSettings>) => {
    setState(prev => {
      const newState = {
        ...prev,
        settings: { ...prev.settings, ...newSettings },
      };
      saveToAdapter(newState);
      return newState;
    });
  }, [saveToAdapter]);

  const defeatRocketMember = useCallback((memberId: TeamRocketMemberId) => {
    setState(prev => {
      const newState = {
        ...prev,
        defeatedRocketMembers: {
          ...prev.defeatedRocketMembers,
          [memberId]: true,
        },
      };
      saveToAdapter(newState);
      return newState;
    });
  }, [saveToAdapter]);

  const isRocketMemberDefeated = useCallback((memberId: TeamRocketMemberId): boolean => {
    return state.defeatedRocketMembers[memberId];
  }, [state.defeatedRocketMembers]);

  const resetProgress = useCallback(async () => {
    const newState: GameState = {
      points: 0,
      teamRocketPoints: 0,
      collectedCards: [],
      settings: state.settings,
      defeatedRocketMembers: defaultDefeatedRocketMembers,
    };
    setState(newState);
    await adapter.reset({
      points: 0,
      teamRocketPoints: 0,
      collectedCards: [],
      settings: state.settings,
      defeatedRocketMembers: defaultDefeatedRocketMembers,
    });
  }, [state.settings, adapter]);

  return {
    points: state.points,
    teamRocketPoints: state.teamRocketPoints,
    collectedCards: state.collectedCards,
    settings: state.settings,
    defeatedRocketMembers: state.defeatedRocketMembers,
    isLoading,
    addPoints,
    spendPoints,
    addTRPoints,
    spendTRPoints,
    collectCard,
    hasCard,
    updateSettings,
    defeatRocketMember,
    isRocketMemberDefeated,
    resetProgress,
  };
};
