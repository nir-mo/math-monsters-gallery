// Database abstraction layer types
// This allows swapping between different storage backends

export interface GameData {
  points: number;
  collectedCards: string[];
  settings: {
    operations: ('addition' | 'subtraction' | 'multiplication' | 'division')[];
    addSubRange: [number, number];
    multiplyRange: [number, number];
    divideRange: [number, number];
    timerSeconds: number | null; // null = no timer
  };
}

export interface DatabaseAdapter {
  // Initialize the adapter
  init(): Promise<void>;
  
  // Get all game data
  getData(): Promise<GameData | null>;
  
  // Save all game data
  saveData(data: GameData): Promise<void>;
  
  // Update partial game data
  updateData(partialData: Partial<GameData>): Promise<void>;
  
  // Reset to defaults
  reset(defaults: GameData): Promise<void>;
  
  // Check if adapter is ready
  isReady(): boolean;
}

export const defaultGameData: GameData = {
  points: 0,
  collectedCards: [],
  settings: {
    operations: ['addition'],
    addSubRange: [0, 10],
    multiplyRange: [0, 5],
    divideRange: [1, 5],
    timerSeconds: null,
  },
};
