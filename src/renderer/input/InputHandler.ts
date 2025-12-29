import { KeyMappings, DASConfig, DEFAULT_KEY_MAPPINGS, DEFAULT_DAS_CONFIG } from '@shared/types';

export type InputAction =
  | 'left'
  | 'right'
  | 'down'
  | 'rotateCW'
  | 'rotateCCW'
  | 'hardDrop'
  | 'pause'
  | 'restart';

interface KeyState {
  pressed: boolean;
  timestamp: number;
  dasTriggered: boolean;
}

export class InputHandler {
  private keyMappings: KeyMappings;
  private dasConfig: DASConfig;
  private keyStates: Map<string, KeyState>;
  private actionQueue: InputAction[];

  constructor(
    keyMappings: KeyMappings = DEFAULT_KEY_MAPPINGS,
    dasConfig: DASConfig = DEFAULT_DAS_CONFIG
  ) {
    this.keyMappings = keyMappings;
    this.dasConfig = dasConfig;
    this.keyStates = new Map();
    this.actionQueue = [];

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const code = event.code;

    // Prevent default for game keys
    if (this.isGameKey(code)) {
      event.preventDefault();
    }

    // Check if key was already pressed
    if (this.keyStates.has(code) && this.keyStates.get(code)!.pressed) {
      return; // Key repeat from OS, ignore
    }

    this.keyStates.set(code, {
      pressed: true,
      timestamp: performance.now(),
      dasTriggered: false,
    });

    // Immediately queue the action for single-press actions
    const action = this.getActionForKey(code);
    if (action) {
      this.actionQueue.push(action);
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const code = event.code;

    if (this.keyStates.has(code)) {
      this.keyStates.set(code, {
        pressed: false,
        timestamp: 0,
        dasTriggered: false,
      });
    }
  }

  private isGameKey(code: string): boolean {
    return Object.values(this.keyMappings).includes(code);
  }

  private getActionForKey(code: string): InputAction | null {
    for (const [action, keyCode] of Object.entries(this.keyMappings)) {
      if (keyCode === code) {
        return action as InputAction;
      }
    }
    return null;
  }

  // Call this each frame to process DAS (auto-repeat)
  update(currentTime: number): void {
    // Process DAS for left/right movement
    this.processDAS('left', currentTime);
    this.processDAS('right', currentTime);
    this.processDAS('down', currentTime);
  }

  private processDAS(action: 'left' | 'right' | 'down', currentTime: number): void {
    const keyCode = this.keyMappings[action];
    const state = this.keyStates.get(keyCode);

    if (!state || !state.pressed) {
      return;
    }

    const elapsed = currentTime - state.timestamp;

    if (!state.dasTriggered) {
      // Initial delay
      if (elapsed >= this.dasConfig.initialDelay) {
        state.dasTriggered = true;
        state.timestamp = currentTime;
        this.actionQueue.push(action);
      }
    } else {
      // Auto-repeat
      if (elapsed >= this.dasConfig.repeatDelay) {
        state.timestamp = currentTime;
        this.actionQueue.push(action);
      }
    }
  }

  // Get and clear all queued actions
  getActions(): InputAction[] {
    const actions = [...this.actionQueue];
    this.actionQueue = [];
    return actions;
  }

  // Check if a specific key is currently pressed
  isKeyPressed(action: InputAction): boolean {
    const keyCode = this.keyMappings[action];
    const state = this.keyStates.get(keyCode);
    return state?.pressed ?? false;
  }

  // Clean up event listeners
  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
    window.removeEventListener('keyup', this.handleKeyUp.bind(this));
  }

  // Update key mappings
  setKeyMappings(mappings: Partial<KeyMappings>): void {
    this.keyMappings = { ...this.keyMappings, ...mappings };
  }

  // Update DAS configuration
  setDASConfig(config: Partial<DASConfig>): void {
    this.dasConfig = { ...this.dasConfig, ...config };
  }
}
