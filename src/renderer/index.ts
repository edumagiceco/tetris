// Tetris Game - Renderer Entry Point
// Fixed timestep game loop with requestAnimationFrame

import { CanvasRenderer } from './render/CanvasRenderer';
import { GameController } from './game/GameController';
import { Tetromino } from './game/Tetromino';
import { BOARD_BUFFER } from '@shared/types';

const FPS = 60;
const FIXED_TIME_STEP = 1000 / FPS; // 16.67ms

// Game state
let renderer: CanvasRenderer;
let gameController: GameController;
let lastTime = 0;
let accumulator = 0;

function updateGameLogic(deltaTime: number): void {
  gameController.update(deltaTime);
}

function render(): void {
  // Update renderer with current level for theming
  renderer.setLevel(gameController.getLevel());

  renderer.clear();

  const status = gameController.getStatus();
  const lineClearEffect = gameController.getLineClearEffect();
  const levelTransition = gameController.getLevelTransition();

  // Apply screen shake for Tetris (4 lines)
  if (lineClearEffect && lineClearEffect.rows.length >= 4) {
    const elapsed = performance.now() - lineClearEffect.startTime;
    if (elapsed < 200) {
      renderer.applyScreenShake(5);
    }
  }

  switch (status) {
    case 'MENU':
      renderer.drawMenuScreen(gameController.getMenuState(), gameController.getMenuCursor());
      break;

    case 'READY':
      renderer.drawReadyScreen(gameController.getMenuState());
      break;

    case 'PLAYING':
    case 'PAUSED':
      renderGameState();
      if (status === 'PAUSED') {
        renderer.drawPauseOverlay();
      }
      break;

    case 'VICTORY':
      renderGameState();
      renderer.drawVictoryScreen(
        gameController.getScore(),
        gameController.getLevel(),
        gameController.getLinesCleared()
      );
      break;

    case 'GAME_OVER':
      renderGameState();
      renderer.drawGameOverOverlay(gameController.getScore());
      break;
  }

  // Draw level transition effect
  if (levelTransition) {
    const elapsed = performance.now() - levelTransition.startTime;
    const duration = 1000; // 1 second transition
    if (elapsed < duration) {
      renderer.drawLevelTransition(levelTransition.from, levelTransition.to, elapsed / duration);
    }
  }

  // Draw mute indicator (except on menu)
  if (status !== 'MENU') {
    renderer.drawMuteIndicator(gameController.getAudioManager().isMuted());
  }

  // Reset transform after screen shake
  renderer.resetTransform();
}

function renderGameState(): void {
  const board = gameController.getBoard();
  const currentPiece = gameController.getCurrentPiece();
  const lineClearEffect = gameController.getLineClearEffect();

  // Draw board with locked pieces (excluding buffer zone)
  renderer.drawBoard(board.getVisibleGrid());

  // Draw line clear effect if active
  if (lineClearEffect) {
    const elapsed = performance.now() - lineClearEffect.startTime;
    if (elapsed < lineClearEffect.duration + 500) {
      // Extra time for particles
      renderer.drawLineClearEffect(lineClearEffect, board.getVisibleGrid());
    }
  }

  // Draw ghost piece and current piece
  if (currentPiece) {
    const ghostY = gameController.getGhostY();
    const pos = currentPiece.getPosition();

    // Draw ghost piece (adjusted for buffer)
    renderer.drawGhostPiece(
      currentPiece.getBlocks(),
      pos.x,
      ghostY - BOARD_BUFFER,
      currentPiece.getShape()
    );

    // Draw current piece (adjusted for buffer)
    renderer.drawTetromino(
      currentPiece.getBlocks(),
      pos.x,
      pos.y - BOARD_BUFFER,
      currentPiece.getShape()
    );
  }

  // Draw next piece preview
  const nextShape = gameController.getNextPieceShape();
  const nextPiece = new Tetromino(nextShape);
  renderer.drawNextPiece(nextPiece.getBlocks(), nextShape);

  // Draw score, level, lines
  renderer.drawScore(
    gameController.getScore(),
    gameController.getLevel(),
    gameController.getLinesCleared(),
    gameController.getGameMode(),
    gameController.getRemainingLines()
  );
}

function gameLoop(currentTime: number): void {
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;
  accumulator += deltaTime;

  // Fixed timestep updates
  while (accumulator >= FIXED_TIME_STEP) {
    updateGameLogic(FIXED_TIME_STEP);
    accumulator -= FIXED_TIME_STEP;
  }

  render();
  requestAnimationFrame(gameLoop);
}

function handleKeyDown(event: KeyboardEvent): void {
  // Handle mute toggle (M key)
  if (event.code === 'KeyM') {
    gameController.getAudioManager().toggleMute();
    return;
  }

  gameController.handleKeyDown(event.code);
}

// Initialize game
function init(): void {
  console.log('Tetris game initialized');

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  if (!canvas) {
    console.error('Canvas element not found');
    return;
  }

  renderer = new CanvasRenderer(canvas);
  gameController = new GameController();

  // Add input handler for pause/resume and game start
  window.addEventListener('keydown', handleKeyDown);

  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
