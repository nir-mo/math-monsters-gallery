import { DatabaseAdapter, GameData, defaultGameData } from './types';

const STORAGE_KEY = 'math-creatures-game-state';

export class LocalStorageAdapter implements DatabaseAdapter {
  private ready = false;
  private data: GameData | null = null;

  async init(): Promise<void> {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrate old data structure to new one
        this.data = {
          points: parsed.points ?? defaultGameData.points,
          collectedCards: parsed.collectedCards ?? defaultGameData.collectedCards,
          settings: {
            operations: parsed.settings?.operations ?? defaultGameData.settings.operations,
            addSubRange: parsed.settings?.addSubRange ?? defaultGameData.settings.addSubRange,
            multiplyRange: parsed.settings?.multiplyRange ?? defaultGameData.settings.multiplyRange,
            divideRange: parsed.settings?.divideRange ?? defaultGameData.settings.divideRange,
            timerSeconds: parsed.settings?.timerSeconds ?? defaultGameData.settings.timerSeconds,
          },
        };
      } else {
        this.data = { ...defaultGameData };
      }
      this.ready = true;
    } catch {
      this.data = { ...defaultGameData };
      this.ready = true;
    }
  }

  async getData(): Promise<GameData | null> {
    return this.data;
  }

  async saveData(data: GameData): Promise<void> {
    this.data = data;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  async updateData(partialData: Partial<GameData>): Promise<void> {
    if (this.data) {
      this.data = {
        ...this.data,
        ...partialData,
        settings: partialData.settings 
          ? { ...this.data.settings, ...partialData.settings }
          : this.data.settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    }
  }

  async reset(defaults: GameData): Promise<void> {
    // Keep settings, reset progress
    this.data = {
      ...defaults,
      settings: this.data?.settings ?? defaults.settings,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  isReady(): boolean {
    return this.ready;
  }
}
