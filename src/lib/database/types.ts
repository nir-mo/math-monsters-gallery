// Database abstraction layer types
// This allows swapping between different storage backends

export interface DefeatedRocketMembers {
  jessie: boolean;
  james: boolean;
  cassidy: boolean;
  meowth: boolean;
  giovanni: boolean;
}

export interface GameData {
  points: number;
  teamRocketPoints?: number; // Separate currency for TR Pokemon
  collectedCards: string[];
  settings: {
    operations: ('addition' | 'subtraction' | 'multiplication' | 'division' | 'powerOfTwo')[];
    addSubRange: [number, number];
    multiplyRange: [number, number];
    divideRange: [number, number];
    timerSeconds: number | null; // null = no timer
    // Power of Two settings (optional for backwards compatibility)
    powerOfTwoEnabled?: boolean;
    powerOfTwoMaxExponent?: number;
    // Team Rocket Battle settings (optional for backwards compatibility)
    teamRocketOperations?: ('addition' | 'subtraction' | 'multiplication' | 'division' | 'powerOfTwo')[];
    teamRocketEquationLength?: 2 | 3 | 4;
    teamRocketNumberRange?: [number, number];
  };
  // Optional for backwards compatibility with existing saves
  defeatedRocketMembers?: DefeatedRocketMembers;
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

export const defaultDefeatedRocketMembers: DefeatedRocketMembers = {
  jessie: false,
  james: false,
  cassidy: false,
  meowth: false,
  giovanni: false,
};

export const defaultGameData: GameData = {
  points: 0,
  teamRocketPoints: 0,
  collectedCards: [],
  settings: {
    operations: ['addition'],
    addSubRange: [0, 10],
    multiplyRange: [0, 5],
    divideRange: [1, 5],
    timerSeconds: null,
    powerOfTwoEnabled: false,
    powerOfTwoMaxExponent: 5,
    teamRocketOperations: ['addition'],
    teamRocketEquationLength: 2,
    teamRocketNumberRange: [0, 10],
  },
  defeatedRocketMembers: defaultDefeatedRocketMembers,
};
