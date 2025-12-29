import {
  GameStatus,
  GameMode,
  MenuState,
  DEFAULT_MENU_STATE,
  LOCK_DELAY,
  MAX_LOCK_RESETS,
  DROP_SPEEDS,
  TetrominoShape,
  B_TYPE_GOAL,
} from '@shared/types';
import { Board } from './Board';
import { Tetromino } from './Tetromino';
import { PieceBag } from './PieceBag';
import { InputHandler, InputAction } from '../input/InputHandler';
import { AudioManager } from '../audio/AudioManager';

// Line clear effect data
export interface LineClearEffect {
  rows: number[];
  startTime: number;
  duration: number;
}

// Menu selection cursor
type MenuField = 'mode' | 'level' | 'height';

export class GameController {
  private board: Board;
  private pieceBag: PieceBag;
  private inputHandler: InputHandler;
  private audioManager: AudioManager;

  private currentPiece: Tetromino | null = null;
  private nextPieceShape: TetrominoShape;
  private status: GameStatus = 'MENU';

  // Menu state
  private menuState: MenuState = { ...DEFAULT_MENU_STATE };
  private menuCursor: MenuField = 'mode';

  // Game mode
  private gameMode: GameMode = 'A-TYPE';
  private startLevel: number = 0;
  private targetLines: number = 0; // For B-TYPE

  // Timing
  private dropTimer: number = 0;
  private lockTimer: number = 0;
  private lockResets: number = 0;
  private isLanding: boolean = false;

  // Scoring
  private score: number = 0;
  private level: number = 1;
  private linesCleared: number = 0;
  private previousLevel: number = 1;

  // Visual effects
  private lineClearEffect: LineClearEffect | null = null;
  private levelTransition: { from: number; to: number; startTime: number } | null = null;

  constructor() {
    this.board = new Board();
    this.pieceBag = new PieceBag();
    this.inputHandler = new InputHandler();
    this.audioManager = new AudioManager();
    this.nextPieceShape = this.pieceBag.next();
  }

  getAudioManager(): AudioManager {
    return this.audioManager;
  }

  getLineClearEffect(): LineClearEffect | null {
    return this.lineClearEffect;
  }

  getLevelTransition(): { from: number; to: number; startTime: number } | null {
    return this.levelTransition;
  }

  getStatus(): GameStatus {
    return this.status;
  }

  getBoard(): Board {
    return this.board;
  }

  getCurrentPiece(): Tetromino | null {
    return this.currentPiece;
  }

  getNextPieceShape(): TetrominoShape {
    return this.nextPieceShape;
  }

  getScore(): number {
    return this.score;
  }

  getLevel(): number {
    return this.level;
  }

  getLinesCleared(): number {
    return this.linesCleared;
  }

  getGameMode(): GameMode {
    return this.gameMode;
  }

  getMenuState(): MenuState {
    return this.menuState;
  }

  getMenuCursor(): MenuField {
    return this.menuCursor;
  }

  getTargetLines(): number {
    return this.targetLines;
  }

  getRemainingLines(): number {
    if (this.gameMode === 'B-TYPE') {
      return Math.max(0, this.targetLines - this.linesCleared);
    }
    return 0;
  }

  // Start game with current menu settings
  start(): void {
    this.gameMode = this.menuState.mode;
    this.startLevel = this.menuState.startLevel;
    this.level = this.startLevel + 1; // Level is 1-indexed internally
    this.previousLevel = this.level;

    if (this.gameMode === 'B-TYPE') {
      this.targetLines = B_TYPE_GOAL;
      // Add garbage rows based on height
      this.board.addGarbageRows(this.menuState.height * 2);
    } else {
      this.targetLines = 0;
    }

    this.status = 'PLAYING';
    this.audioManager.startMusic();
    this.spawnPiece();
  }

  pause(): void {
    if (this.status === 'PLAYING') {
      this.status = 'PAUSED';
      this.audioManager.pauseMusic();
    }
  }

  resume(): void {
    if (this.status === 'PAUSED') {
      this.status = 'PLAYING';
      this.audioManager.resumeMusic();
    }
  }

  // Return to main menu
  returnToMenu(): void {
    this.board.reset();
    this.pieceBag.reset();
    this.currentPiece = null;
    this.nextPieceShape = this.pieceBag.next();
    this.score = 0;
    this.level = 1;
    this.previousLevel = 1;
    this.linesCleared = 0;
    this.dropTimer = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    this.isLanding = false;
    this.lineClearEffect = null;
    this.levelTransition = null;
    this.status = 'MENU';
    this.menuCursor = 'mode';
    this.audioManager.stopMusic();
  }

  restart(): void {
    this.board.reset();
    this.pieceBag.reset();
    this.currentPiece = null;
    this.nextPieceShape = this.pieceBag.next();
    this.score = 0;
    this.linesCleared = 0;
    this.dropTimer = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    this.isLanding = false;
    this.lineClearEffect = null;
    this.levelTransition = null;

    // Reset to starting level
    this.level = this.startLevel + 1;
    this.previousLevel = this.level;

    if (this.gameMode === 'B-TYPE') {
      this.targetLines = B_TYPE_GOAL;
      this.board.addGarbageRows(this.menuState.height * 2);
    }

    this.status = 'READY';
    this.audioManager.stopMusic();
  }

  // Menu navigation
  menuNavigate(direction: 'up' | 'down' | 'left' | 'right'): void {
    this.audioManager.playSFX('move');

    switch (direction) {
      case 'up':
        if (this.menuCursor === 'level') {
          this.menuCursor = 'mode';
        } else if (this.menuCursor === 'height') {
          this.menuCursor = 'level';
        }
        break;
      case 'down':
        if (this.menuCursor === 'mode') {
          this.menuCursor = 'level';
        } else if (this.menuCursor === 'level' && this.menuState.mode === 'B-TYPE') {
          this.menuCursor = 'height';
        }
        break;
      case 'left':
        this.adjustMenuValue(-1);
        break;
      case 'right':
        this.adjustMenuValue(1);
        break;
    }
  }

  private adjustMenuValue(delta: number): void {
    switch (this.menuCursor) {
      case 'mode':
        this.menuState.mode = this.menuState.mode === 'A-TYPE' ? 'B-TYPE' : 'A-TYPE';
        break;
      case 'level':
        this.menuState.startLevel = Math.max(0, Math.min(9, this.menuState.startLevel + delta));
        break;
      case 'height':
        this.menuState.height = Math.max(0, Math.min(5, this.menuState.height + delta));
        break;
    }
  }

  menuConfirm(): void {
    this.audioManager.playSFX('rotate');
    this.status = 'READY';
  }

  private spawnPiece(): void {
    this.currentPiece = new Tetromino(this.nextPieceShape);
    this.nextPieceShape = this.pieceBag.next();
    this.lockTimer = 0;
    this.lockResets = 0;
    this.isLanding = false;

    // Check if spawn position is valid
    if (!this.board.isValidPosition(this.currentPiece)) {
      this.status = 'GAME_OVER';
    }
  }

  private getDropInterval(): number {
    const framesPerCell = DROP_SPEEDS[this.level] ?? DROP_SPEEDS[15]!;
    return (framesPerCell / 60) * 1000; // Convert to milliseconds
  }

  update(deltaTime: number): void {
    if (this.status !== 'PLAYING' || !this.currentPiece) {
      return;
    }

    // Process input
    this.inputHandler.update(performance.now());
    this.processInput();

    // Handle gravity drop
    this.dropTimer += deltaTime;
    const dropInterval = this.getDropInterval();

    while (this.dropTimer >= dropInterval) {
      this.dropTimer -= dropInterval;

      if (!this.board.tryMoveDown(this.currentPiece)) {
        this.isLanding = true;
      } else {
        this.isLanding = false;
        this.lockTimer = 0;
      }
    }

    // Handle lock delay
    if (this.isLanding) {
      this.lockTimer += deltaTime;

      if (this.lockTimer >= LOCK_DELAY) {
        this.lockPiece();
      }
    }
  }

  private processInput(): void {
    if (!this.currentPiece) return;

    const actions = this.inputHandler.getActions();

    for (const action of actions) {
      switch (action) {
        case 'left':
          if (this.board.tryMoveLeft(this.currentPiece)) {
            this.audioManager.playSFX('move');
            this.onSuccessfulMove();
          }
          break;

        case 'right':
          if (this.board.tryMoveRight(this.currentPiece)) {
            this.audioManager.playSFX('move');
            this.onSuccessfulMove();
          }
          break;

        case 'down':
          if (this.board.tryMoveDown(this.currentPiece)) {
            this.audioManager.playSFX('drop');
            this.dropTimer = 0; // Reset drop timer on manual drop
            this.score += 1; // Soft drop bonus
          }
          break;

        case 'rotateCW':
          if (this.board.tryRotateCW(this.currentPiece)) {
            this.audioManager.playSFX('rotate');
            this.onSuccessfulMove();
          }
          break;

        case 'rotateCCW':
          if (this.board.tryRotateCCW(this.currentPiece)) {
            this.audioManager.playSFX('rotate');
            this.onSuccessfulMove();
          }
          break;

        case 'hardDrop':
          const distance = this.board.hardDrop(this.currentPiece);
          this.audioManager.playSFX('hardDrop');
          this.score += distance * 2; // Hard drop bonus
          this.lockPiece();
          break;

        case 'pause':
          this.pause();
          break;
      }
    }
  }

  private onSuccessfulMove(): void {
    // Reset lock delay on successful move if we're landing
    if (this.isLanding && this.lockResets < MAX_LOCK_RESETS) {
      this.lockTimer = 0;
      this.lockResets++;
    }

    // Check if still landing after move
    if (this.currentPiece) {
      const testPiece = this.currentPiece.clone();
      testPiece.moveDown();
      this.isLanding = !this.board.isValidPosition(testPiece);
    }
  }

  private lockPiece(): void {
    if (!this.currentPiece) return;

    this.board.lockPiece(this.currentPiece);

    // Find rows to clear before clearing
    const rowsToClear = this.board.getFullRows();

    // Clear lines and update score
    const lines = this.board.clearLines();
    if (lines > 0) {
      this.linesCleared += lines;
      this.updateScore(lines);

      const oldLevel = this.level;
      this.updateLevel();

      // Play appropriate sound
      if (lines >= 4) {
        this.audioManager.playSFX('tetris');
      } else {
        this.audioManager.playSFX('lineClear');
      }

      // Check for level up with transition effect
      if (this.level > oldLevel) {
        this.audioManager.playSFX('levelUp');
        this.levelTransition = {
          from: oldLevel,
          to: this.level,
          startTime: performance.now(),
        };
        this.previousLevel = this.level;
      }

      // Create line clear effect
      this.lineClearEffect = {
        rows: rowsToClear,
        startTime: performance.now(),
        duration: 300, // 300ms effect duration
      };

      // Check for B-TYPE victory
      if (this.gameMode === 'B-TYPE' && this.linesCleared >= this.targetLines) {
        this.status = 'VICTORY';
        this.audioManager.stopMusic();
        this.audioManager.playSFX('tetris'); // Victory fanfare
        return;
      }
    }

    // Check game over
    if (this.board.isGameOver()) {
      this.status = 'GAME_OVER';
      this.audioManager.stopMusic();
      this.audioManager.playSFX('gameOver');
      return;
    }

    // Spawn next piece
    this.spawnPiece();
  }

  private updateScore(linesCleared: number): void {
    const lineScores: Record<number, number> = {
      1: 100,
      2: 300,
      3: 500,
      4: 800,
    };
    this.score += (lineScores[linesCleared] ?? 0) * this.level;
  }

  private updateLevel(): void {
    const newLevel = Math.floor(this.linesCleared / 10) + 1;
    this.level = Math.min(newLevel, 15);
  }

  // Handle external pause/resume and menu navigation
  handleKeyDown(code: string): void {
    // Menu navigation
    if (this.status === 'MENU') {
      switch (code) {
        case 'ArrowUp':
          this.menuNavigate('up');
          break;
        case 'ArrowDown':
          this.menuNavigate('down');
          break;
        case 'ArrowLeft':
          this.menuNavigate('left');
          break;
        case 'ArrowRight':
          this.menuNavigate('right');
          break;
        case 'Enter':
        case 'Space':
          this.menuConfirm();
          break;
      }
      return;
    }

    // Ready screen - start game
    if (this.status === 'READY') {
      this.start();
      return;
    }

    // Victory/Game Over - restart or return to menu
    if (this.status === 'VICTORY' || this.status === 'GAME_OVER') {
      if (code === 'KeyR') {
        this.restart();
      } else if (code === 'Escape') {
        this.returnToMenu();
      }
      return;
    }

    // Playing/Paused - toggle pause
    if (code === 'Escape') {
      if (this.status === 'PLAYING') {
        this.pause();
      } else if (this.status === 'PAUSED') {
        this.resume();
      }
    }
  }

  getGhostY(): number {
    if (!this.currentPiece) return 0;
    return this.board.getGhostY(this.currentPiece);
  }
}
