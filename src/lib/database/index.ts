// Database abstraction layer exports
export * from './types';
export { LocalStorageAdapter } from './localStorageAdapter';
export { GoogleSheetsAdapter } from './googleSheetsAdapter';

// Factory function to create the appropriate adapter
import { DatabaseAdapter } from './types';
import { LocalStorageAdapter } from './localStorageAdapter';
// import { GoogleSheetsAdapter } from './googleSheetsAdapter';

export type AdapterType = 'localStorage' | 'googleSheets';

interface AdapterConfig {
  type: AdapterType;
  googleSheets?: {
    sheetId: string;
    apiKey?: string;
    userId: string;
  };
}

export function createDatabaseAdapter(config: AdapterConfig): DatabaseAdapter {
  switch (config.type) {
    case 'googleSheets':
      // Uncomment when ready to use Google Sheets
      // if (!config.googleSheets) {
      //   throw new Error('Google Sheets config required');
      // }
      // return new GoogleSheetsAdapter(config.googleSheets);
      console.log('Google Sheets adapter requested, falling back to localStorage');
      return new LocalStorageAdapter();
      
    case 'localStorage':
    default:
      return new LocalStorageAdapter();
  }
}
