import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  BOARD_BUFFER,
  TETROMINO_COLORS,
  TetrominoShape,
  MenuState,
  GameMode,
  getLevelTheme,
  getLevelPieceColors,
  B_TYPE_GOAL,
} from '@shared/types';
import { LineClearEffect } from '../game/GameController';

// Particle for visual effects
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private readonly CELL_SIZE = 30;
  private readonly BOARD_OFFSET_X = 15; // Left margin for board
  private readonly BOARD_OFFSET_Y = 20; // Top margin for board

  // Particle system
  private particles: Particle[] = [];

  // Current level for theming
  private currentLevel: number = 1;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Failed to get 2D context from canvas');
    }
    this.ctx = context;
  }

  setLevel(level: number): void {
    this.currentLevel = level;
  }

  clear(): void {
    const theme = getLevelTheme(this.currentLevel - 1);
    // Use theme background or default
    this.ctx.fillStyle = theme.background;
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
  }

  drawBoard(grid: (TetrominoShape | null)[][]): void {
    const theme = getLevelTheme(this.currentLevel - 1);

    // Draw board background with theme
    this.ctx.fillStyle = theme.background;
    this.ctx.fillRect(
      this.BOARD_OFFSET_X,
      this.BOARD_OFFSET_Y,
      BOARD_WIDTH * this.CELL_SIZE,
      BOARD_HEIGHT * this.CELL_SIZE
    );

    // Draw grid lines with theme accent
    this.ctx.strokeStyle = theme.primary + '33'; // 20% opacity
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= BOARD_WIDTH; x++) {
      const px = this.BOARD_OFFSET_X + x * this.CELL_SIZE;
      this.ctx.beginPath();
      this.ctx.moveTo(px, this.BOARD_OFFSET_Y);
      this.ctx.lineTo(px, this.BOARD_OFFSET_Y + BOARD_HEIGHT * this.CELL_SIZE);
      this.ctx.stroke();
    }

    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      const py = this.BOARD_OFFSET_Y + y * this.CELL_SIZE;
      this.ctx.beginPath();
      this.ctx.moveTo(this.BOARD_OFFSET_X, py);
      this.ctx.lineTo(this.BOARD_OFFSET_X + BOARD_WIDTH * this.CELL_SIZE, py);
      this.ctx.stroke();
    }

    // Draw locked pieces with level-based colors
    const pieceColors = getLevelPieceColors(this.currentLevel - 1);
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const cell = grid[y]?.[x];
        if (cell) {
          this.drawCell(x, y, pieceColors[cell]);
        }
      }
    }
  }

  drawCell(x: number, y: number, color: string, alpha: number = 1): void {
    const px = this.BOARD_OFFSET_X + x * this.CELL_SIZE;
    const py = this.BOARD_OFFSET_Y + y * this.CELL_SIZE;

    // Cell background
    this.ctx.globalAlpha = alpha;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(px + 1, py + 1, this.CELL_SIZE - 2, this.CELL_SIZE - 2);

    // Highlight effect (top-left)
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.fillRect(px + 1, py + 1, this.CELL_SIZE - 2, 3);
    this.ctx.fillRect(px + 1, py + 1, 3, this.CELL_SIZE - 2);

    // Shadow effect (bottom-right)
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(px + 1, py + this.CELL_SIZE - 4, this.CELL_SIZE - 2, 3);
    this.ctx.fillRect(px + this.CELL_SIZE - 4, py + 1, 3, this.CELL_SIZE - 2);

    this.ctx.globalAlpha = 1;
  }

  drawTetromino(
    blocks: [number, number][],
    x: number,
    y: number,
    shape: TetrominoShape,
    alpha: number = 1
  ): void {
    const pieceColors = getLevelPieceColors(this.currentLevel - 1);
    const color = pieceColors[shape];
    for (const [dx, dy] of blocks) {
      const cellX = x + dx;
      const cellY = y + dy;
      if (cellY >= 0) {
        this.drawCell(cellX, cellY, color, alpha);
      }
    }
  }

  drawGhostPiece(
    blocks: [number, number][],
    x: number,
    y: number,
    shape: TetrominoShape
  ): void {
    this.drawTetromino(blocks, x, y, shape, 0.3);
  }

  drawNextPiece(blocks: [number, number][], shape: TetrominoShape): void {
    const startX = this.BOARD_OFFSET_X + BOARD_WIDTH * this.CELL_SIZE + 30;
    const startY = this.BOARD_OFFSET_Y + 40;
    const theme = getLevelTheme(this.currentLevel - 1);

    // Label
    this.ctx.fillStyle = theme.accent;
    this.ctx.font = '14px monospace';
    this.ctx.fillText('다음', startX, startY - 10);

    // Background
    this.ctx.fillStyle = theme.background;
    this.ctx.strokeStyle = theme.primary + '66';
    this.ctx.lineWidth = 2;
    this.ctx.fillRect(startX - 5, startY - 5, 100, 80);
    this.ctx.strokeRect(startX - 5, startY - 5, 100, 80);

    // Draw piece with theme colors
    const pieceColors = getLevelPieceColors(this.currentLevel - 1);
    const color = pieceColors[shape];
    for (const [dx, dy] of blocks) {
      const px = startX + (dx + 1) * 20;
      const py = startY + (dy + 1) * 20;
      this.ctx.fillStyle = color;
      this.ctx.fillRect(px, py, 18, 18);
      // Add highlight
      this.ctx.fillStyle = 'rgba(255,255,255,0.3)';
      this.ctx.fillRect(px, py, 18, 3);
    }
  }

  drawScore(score: number, level: number, lines: number, gameMode: GameMode = 'A-TYPE', remainingLines: number = 0): void {
    const startX = this.BOARD_OFFSET_X + BOARD_WIDTH * this.CELL_SIZE + 30;
    const startY = this.BOARD_OFFSET_Y + 160;
    const theme = getLevelTheme(this.currentLevel - 1);

    this.ctx.font = '14px monospace';

    // Score
    this.ctx.fillStyle = theme.accent;
    this.ctx.fillText('점수', startX, startY);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillText(score.toString().padStart(8, '0'), startX, startY + 20);

    // Level
    this.ctx.fillStyle = theme.accent;
    this.ctx.fillText('레벨', startX, startY + 60);
    this.ctx.fillStyle = theme.secondary;
    this.ctx.font = 'bold 18px monospace';
    this.ctx.fillText(level.toString(), startX, startY + 82);

    // Lines or Remaining (for B-TYPE)
    this.ctx.font = '14px monospace';
    if (gameMode === 'B-TYPE') {
      this.ctx.fillStyle = theme.accent;
      this.ctx.fillText('남은 줄', startX, startY + 120);
      this.ctx.fillStyle = remainingLines <= 5 ? '#ff4444' : '#ffffff';
      this.ctx.font = 'bold 18px monospace';
      this.ctx.fillText(remainingLines.toString(), startX, startY + 142);
    } else {
      this.ctx.fillStyle = theme.accent;
      this.ctx.fillText('라인', startX, startY + 120);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillText(lines.toString(), startX, startY + 140);
    }

    // Game mode indicator
    this.ctx.font = '12px monospace';
    this.ctx.fillStyle = theme.primary;
    this.ctx.fillText(gameMode, startX, startY + 180);
  }

  drawPauseOverlay(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 32px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('일시정지', this.ctx.canvas.width / 2, this.ctx.canvas.height / 2);

    this.ctx.font = '16px monospace';
    this.ctx.fillText(
      'ESC를 눌러 계속하기',
      this.ctx.canvas.width / 2,
      this.ctx.canvas.height / 2 + 40
    );

    this.ctx.textAlign = 'left';
  }

  drawGameOverOverlay(finalScore: number): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    this.ctx.fillStyle = '#ff0000';
    this.ctx.font = 'bold 32px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('게임 오버', this.ctx.canvas.width / 2, this.ctx.canvas.height / 2 - 40);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '20px monospace';
    this.ctx.fillText(
      `점수: ${finalScore}`,
      this.ctx.canvas.width / 2,
      this.ctx.canvas.height / 2 + 10
    );

    this.ctx.font = '16px monospace';
    this.ctx.fillText(
      'R을 눌러 다시 시작',
      this.ctx.canvas.width / 2,
      this.ctx.canvas.height / 2 + 50
    );

    this.ctx.textAlign = 'left';
  }

  drawStartScreen(): void {
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    this.ctx.fillStyle = '#00f0f0';
    this.ctx.font = 'bold 48px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('테트리스', this.ctx.canvas.width / 2, this.ctx.canvas.height / 2 - 40);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '16px monospace';
    this.ctx.fillText(
      '아무 키나 눌러 시작',
      this.ctx.canvas.width / 2,
      this.ctx.canvas.height / 2 + 20
    );

    this.ctx.textAlign = 'left';
  }

  // Line clear effect with flash and particles
  drawLineClearEffect(effect: LineClearEffect, grid: (TetrominoShape | null)[][]): void {
    const currentTime = performance.now();
    const elapsed = currentTime - effect.startTime;
    const progress = Math.min(elapsed / effect.duration, 1);

    // Spawn particles at the start
    if (elapsed < 50) {
      this.spawnLineClearParticles(effect.rows, grid);
    }

    // Flash effect on cleared rows
    for (const row of effect.rows) {
      const visibleRow = row - BOARD_BUFFER;
      if (visibleRow >= 0 && visibleRow < BOARD_HEIGHT) {
        const py = this.BOARD_OFFSET_Y + visibleRow * this.CELL_SIZE;

        // White flash that fades out
        const flashAlpha = Math.max(0, 1 - progress * 2);
        this.ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
        this.ctx.fillRect(
          this.BOARD_OFFSET_X,
          py,
          BOARD_WIDTH * this.CELL_SIZE,
          this.CELL_SIZE
        );

        // Expanding glow effect
        const glowAlpha = Math.max(0, 0.5 - progress);
        const glowExpand = progress * 10;
        this.ctx.shadowColor = '#00f0f0';
        this.ctx.shadowBlur = 20 + glowExpand;
        this.ctx.fillStyle = `rgba(0, 240, 240, ${glowAlpha})`;
        this.ctx.fillRect(
          this.BOARD_OFFSET_X - glowExpand,
          py - glowExpand / 2,
          BOARD_WIDTH * this.CELL_SIZE + glowExpand * 2,
          this.CELL_SIZE + glowExpand
        );
        this.ctx.shadowBlur = 0;
      }
    }

    // Draw and update particles
    this.updateAndDrawParticles();
  }

  private spawnLineClearParticles(rows: number[], grid: (TetrominoShape | null)[][]): void {
    const colors = ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#00ffff', '#0088ff', '#ff00ff'];

    for (const row of rows) {
      const visibleRow = row - BOARD_BUFFER;
      if (visibleRow < 0 || visibleRow >= BOARD_HEIGHT) continue;

      for (let x = 0; x < BOARD_WIDTH; x++) {
        const cellColor = grid[visibleRow]?.[x];
        const color = cellColor ? TETROMINO_COLORS[cellColor] : colors[Math.floor(Math.random() * colors.length)];

        // Create multiple particles per cell
        for (let i = 0; i < 5; i++) {
          const px = this.BOARD_OFFSET_X + x * this.CELL_SIZE + this.CELL_SIZE / 2;
          const py = this.BOARD_OFFSET_Y + visibleRow * this.CELL_SIZE + this.CELL_SIZE / 2;

          this.particles.push({
            x: px + (Math.random() - 0.5) * this.CELL_SIZE,
            y: py + (Math.random() - 0.5) * this.CELL_SIZE,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8 - 2, // Bias upward
            color: color ?? '#ffffff',
            size: Math.random() * 4 + 2,
            life: 1,
            maxLife: 1,
          });
        }
      }
    }
  }

  private updateAndDrawParticles(): void {
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]!;

      // Physics
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2; // Gravity
      p.life -= 0.02;

      // Remove dead particles
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      // Draw particle
      const alpha = p.life / p.maxLife;
      this.ctx.globalAlpha = alpha;
      this.ctx.fillStyle = p.color;

      // Draw as a glowing square
      this.ctx.shadowColor = p.color;
      this.ctx.shadowBlur = 5;
      this.ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    this.ctx.globalAlpha = 1;
    this.ctx.shadowBlur = 0;
  }

  // Screen shake effect for Tetris (4 lines)
  applyScreenShake(intensity: number = 3): void {
    const shakeX = (Math.random() - 0.5) * intensity * 2;
    const shakeY = (Math.random() - 0.5) * intensity * 2;
    this.ctx.translate(shakeX, shakeY);
  }

  resetTransform(): void {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // Mute indicator
  drawMuteIndicator(muted: boolean): void {
    const x = this.ctx.canvas.width - 30;
    const y = 30;

    this.ctx.fillStyle = muted ? '#ff4444' : '#44ff44';
    this.ctx.font = '16px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(muted ? '🔇' : '🔊', x, y);
    this.ctx.textAlign = 'left';
  }

  // Main menu screen
  drawMenuScreen(menuState: MenuState, cursor: 'mode' | 'level' | 'height'): void {
    this.ctx.fillStyle = '#0a1628';
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    const centerX = this.ctx.canvas.width / 2;
    const centerY = this.ctx.canvas.height / 2;

    // Title
    this.ctx.fillStyle = '#00f0f0';
    this.ctx.font = 'bold 48px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('테트리스', centerX, 100);

    // Decorative line
    this.ctx.strokeStyle = '#00f0f0';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(centerX - 120, 120);
    this.ctx.lineTo(centerX + 120, 120);
    this.ctx.stroke();

    // Menu options
    const menuY = centerY - 60;
    const optionHeight = 50;

    // Game Type
    this.drawMenuOption(
      '게임 모드',
      menuState.mode === 'A-TYPE' ? 'A타입' : 'B타입',
      centerX,
      menuY,
      cursor === 'mode'
    );

    // Level
    this.drawMenuOption(
      '레벨',
      menuState.startLevel.toString(),
      centerX,
      menuY + optionHeight,
      cursor === 'level'
    );

    // Height (only for B-TYPE)
    if (menuState.mode === 'B-TYPE') {
      this.drawMenuOption(
        '높이',
        menuState.height.toString(),
        centerX,
        menuY + optionHeight * 2,
        cursor === 'height'
      );
    }

    // Instructions
    this.ctx.font = '14px monospace';
    this.ctx.fillStyle = '#888888';
    this.ctx.fillText('↑↓ 선택   ←→ 변경   ENTER 시작', centerX, this.ctx.canvas.height - 60);

    // Mode description
    this.ctx.fillStyle = '#aaaaaa';
    if (menuState.mode === 'A-TYPE') {
      this.ctx.fillText('무한 모드 - 게임 오버까지 플레이', centerX, this.ctx.canvas.height - 35);
    } else {
      this.ctx.fillText(`${B_TYPE_GOAL}줄 클리어하면 승리!`, centerX, this.ctx.canvas.height - 35);
    }

    this.ctx.textAlign = 'left';
  }

  private drawMenuOption(label: string, value: string, x: number, y: number, selected: boolean): void {
    // Selection indicator
    if (selected) {
      this.ctx.fillStyle = '#00f0f0';
      this.ctx.font = 'bold 16px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('▶', x - 120, y + 5);
      this.ctx.fillText('◀', x + 120, y + 5);
    }

    // Label
    this.ctx.fillStyle = selected ? '#ffffff' : '#888888';
    this.ctx.font = '16px monospace';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(label, x - 20, y);

    // Value
    this.ctx.fillStyle = selected ? '#00f0f0' : '#aaaaaa';
    this.ctx.font = 'bold 20px monospace';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(value, x + 20, y + 2);
  }

  // Victory screen for B-TYPE
  drawVictoryScreen(score: number, level: number, linesCleared: number): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    const centerX = this.ctx.canvas.width / 2;
    const centerY = this.ctx.canvas.height / 2;

    // Victory text with rainbow effect
    const colors = ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#00ffff', '#0088ff', '#ff00ff'];
    const text = '클리어!';
    this.ctx.font = 'bold 40px monospace';
    this.ctx.textAlign = 'center';

    // Animated rainbow effect
    const time = performance.now() / 100;
    for (let i = 0; i < text.length; i++) {
      const colorIndex = Math.floor((i + time) % colors.length);
      this.ctx.fillStyle = colors[colorIndex]!;
      const charX = centerX - (text.length * 16) + i * 32;
      this.ctx.fillText(text[i]!, charX, centerY - 60);
    }

    // Stats
    this.ctx.font = '18px monospace';
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillText(`최종 점수: ${score}`, centerX, centerY);
    this.ctx.fillText(`레벨: ${level}`, centerX, centerY + 30);
    this.ctx.fillText(`라인: ${linesCleared}`, centerX, centerY + 60);

    // Rocket emoji celebration
    this.ctx.font = '32px monospace';
    const rocketY = centerY - 100 + Math.sin(time / 5) * 10;
    this.ctx.fillText('🚀', centerX - 60, rocketY);
    this.ctx.fillText('🚀', centerX + 40, rocketY);

    // Instructions
    this.ctx.font = '14px monospace';
    this.ctx.fillStyle = '#888888';
    this.ctx.fillText('R을 눌러 다시 플레이', centerX, this.ctx.canvas.height - 60);
    this.ctx.fillText('ESC를 눌러 메뉴로', centerX, this.ctx.canvas.height - 35);

    this.ctx.textAlign = 'left';
  }

  // Level transition effect
  drawLevelTransition(from: number, to: number, progress: number): void {
    if (progress >= 1) return;

    const theme = getLevelTheme(to - 1);
    const alpha = Math.sin(progress * Math.PI) * 0.5;

    // Flash overlay
    this.ctx.fillStyle = theme.accent;
    this.ctx.globalAlpha = alpha;
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    // Level up text
    if (progress < 0.5) {
      this.ctx.globalAlpha = 1 - progress * 2;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = 'bold 36px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(`레벨 ${to}`, this.ctx.canvas.width / 2, this.ctx.canvas.height / 2);
      this.ctx.textAlign = 'left';
    }

    this.ctx.globalAlpha = 1;
  }

  // Ready screen with game mode info
  drawReadyScreen(menuState: MenuState): void {
    this.ctx.fillStyle = '#0a1628';
    this.ctx.fillRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    const centerX = this.ctx.canvas.width / 2;
    const centerY = this.ctx.canvas.height / 2;

    // Game mode
    this.ctx.fillStyle = '#00f0f0';
    this.ctx.font = 'bold 32px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(menuState.mode === 'A-TYPE' ? 'A타입' : 'B타입', centerX, centerY - 80);

    // Level info
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '20px monospace';
    this.ctx.fillText(`시작 레벨: ${menuState.startLevel}`, centerX, centerY - 30);

    if (menuState.mode === 'B-TYPE') {
      this.ctx.fillText(`높이: ${menuState.height}`, centerX, centerY);
      this.ctx.fillStyle = '#ffff00';
      this.ctx.fillText(`${B_TYPE_GOAL}줄 클리어하면 승리!`, centerX, centerY + 40);
    }

    // Start prompt
    this.ctx.fillStyle = '#00ff00';
    this.ctx.font = 'bold 18px monospace';
    const pulse = Math.sin(performance.now() / 200) * 0.3 + 0.7;
    this.ctx.globalAlpha = pulse;
    this.ctx.fillText('아무 키나 눌러 시작', centerX, centerY + 100);
    this.ctx.globalAlpha = 1;

    this.ctx.textAlign = 'left';
  }
}
