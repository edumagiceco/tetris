// Tetromino shape types
export type TetrominoShape = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

// Color definitions for each tetromino
export const TETROMINO_COLORS: Record<TetrominoShape, string> = {
  I: '#00f0f0', // Cyan
  O: '#f0f000', // Yellow
  T: '#a000f0', // Purple
  S: '#00f000', // Green
  Z: '#f00000', // Red
  J: '#0000f0', // Blue
  L: '#f0a000', // Orange
};

// Game status
export type GameStatus = 'MENU' | 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY';

// Game mode (like classic NES Tetris)
export type GameMode = 'A-TYPE' | 'B-TYPE';

// Menu state for navigation
export interface MenuState {
  mode: GameMode;
  startLevel: number;    // 0-9 for A-TYPE, 0-9 for B-TYPE
  height: number;        // 0-5 for B-TYPE (garbage rows)
}

// Default menu state
export const DEFAULT_MENU_STATE: MenuState = {
  mode: 'A-TYPE',
  startLevel: 0,
  height: 0,
};

// Position on the board
export interface Position {
  x: number;
  y: number;
}

// Block position relative to tetromino center
export type BlockOffsets = [number, number][];

// Rotation state (0 = spawn, 1 = R, 2 = 180, 3 = L)
export type RotationState = 0 | 1 | 2 | 3;

// Key mappings for input
export interface KeyMappings {
  left: string;
  right: string;
  down: string;
  rotateCW: string;
  rotateCCW: string;
  hardDrop: string;
  pause: string;
  restart: string;
}

// Default key mappings
export const DEFAULT_KEY_MAPPINGS: KeyMappings = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  down: 'ArrowDown',
  rotateCW: 'ArrowUp',
  rotateCCW: 'KeyZ',
  hardDrop: 'Space',
  pause: 'Escape',
  restart: 'KeyR',
};

// DAS (Delayed Auto Shift) configuration
export interface DASConfig {
  initialDelay: number; // ms before auto-repeat starts
  repeatDelay: number;  // ms between auto-repeats
}

export const DEFAULT_DAS_CONFIG: DASConfig = {
  initialDelay: 170,
  repeatDelay: 50,
};

// Board dimensions
export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const BOARD_BUFFER = 2; // Hidden rows above visible area

// Game timing
export const LOCK_DELAY = 500; // ms
export const MAX_LOCK_RESETS = 15;

// Scoring
export const LINE_SCORES: Record<number, number> = {
  1: 100,  // Single
  2: 300,  // Double
  3: 500,  // Triple
  4: 800,  // Tetris
};

// Drop speed by level (frames per cell at 60fps)
export const DROP_SPEEDS: Record<number, number> = {
  1: 48, 2: 43, 3: 38, 4: 33, 5: 28,
  6: 23, 7: 18, 8: 13, 9: 8, 10: 6,
  11: 5, 12: 5, 13: 5, 14: 4, 15: 4,
};

export const MAX_LEVEL = 15;
export const LINES_PER_LEVEL = 10;

// B-TYPE goal (25 lines to win)
export const B_TYPE_GOAL = 25;

// Level color themes (NES Tetris style - cycles every 10 levels)
export interface LevelTheme {
  primary: string;      // Main color for pieces
  secondary: string;    // Secondary color
  background: string;   // Board background
  accent: string;       // Accent/highlight color
}

export const LEVEL_THEMES: LevelTheme[] = [
  // Level 0 - Blue/Cyan
  { primary: '#0077ff', secondary: '#00ddff', background: '#0a1628', accent: '#00ffff' },
  // Level 1 - Green/Lime
  { primary: '#00aa00', secondary: '#88ff00', background: '#0a280a', accent: '#00ff00' },
  // Level 2 - Purple/Pink
  { primary: '#aa00aa', secondary: '#ff00ff', background: '#280a28', accent: '#ff88ff' },
  // Level 3 - Blue/Green
  { primary: '#0066aa', secondary: '#00ff88', background: '#0a1a28', accent: '#00ffaa' },
  // Level 4 - Red/Orange
  { primary: '#cc0000', secondary: '#ff8800', background: '#280a0a', accent: '#ff4444' },
  // Level 5 - Cyan/White
  { primary: '#00aaaa', secondary: '#ffffff', background: '#0a2828', accent: '#88ffff' },
  // Level 6 - Brown/Tan
  { primary: '#aa5500', secondary: '#ffaa00', background: '#281a0a', accent: '#ffcc44' },
  // Level 7 - Purple/Blue
  { primary: '#5500aa', secondary: '#8888ff', background: '#1a0a28', accent: '#aa88ff' },
  // Level 8 - Blue/Red
  { primary: '#0000aa', secondary: '#ff0044', background: '#0a0a28', accent: '#4444ff' },
  // Level 9 - Red/Gray
  { primary: '#aa0000', secondary: '#aaaaaa', background: '#280a0a', accent: '#ff8888' },
];

// Get theme for a level (cycles every 10 levels)
export function getLevelTheme(level: number): LevelTheme {
  return LEVEL_THEMES[level % 10] ?? LEVEL_THEMES[0]!;
}

// Level-based piece colors (overrides default colors based on theme)
export function getLevelPieceColors(level: number): Record<TetrominoShape, string> {
  const theme = getLevelTheme(level);
  // Mix theme colors with piece identity
  return {
    I: theme.secondary,
    O: theme.primary,
    T: theme.accent,
    S: theme.secondary,
    Z: theme.primary,
    J: theme.accent,
    L: theme.primary,
  };
}
