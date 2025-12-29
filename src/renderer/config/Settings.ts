import {
  KeyMappings,
  DASConfig,
  DEFAULT_KEY_MAPPINGS,
  DEFAULT_DAS_CONFIG,
} from '@shared/types';

export class Settings {
  private keyMappings: KeyMappings;
  private dasConfig: DASConfig;
  private ghostPieceEnabled: boolean;

  constructor() {
    this.keyMappings = { ...DEFAULT_KEY_MAPPINGS };
    this.dasConfig = { ...DEFAULT_DAS_CONFIG };
    this.ghostPieceEnabled = true;
  }

  getKeyMappings(): KeyMappings {
    return { ...this.keyMappings };
  }

  setKeyMapping(action: keyof KeyMappings, key: string): void {
    this.keyMappings[action] = key;
  }

  getDASConfig(): DASConfig {
    return { ...this.dasConfig };
  }

  setDASConfig(config: Partial<DASConfig>): void {
    this.dasConfig = { ...this.dasConfig, ...config };
  }

  isGhostPieceEnabled(): boolean {
    return this.ghostPieceEnabled;
  }

  setGhostPieceEnabled(enabled: boolean): void {
    this.ghostPieceEnabled = enabled;
  }

  // Check if a key code matches an action
  isAction(keyCode: string, action: keyof KeyMappings): boolean {
    return this.keyMappings[action] === keyCode;
  }
}

// Singleton instance
export const settings = new Settings();
