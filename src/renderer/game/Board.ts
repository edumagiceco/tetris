import { TetrominoShape, BOARD_WIDTH, BOARD_HEIGHT, BOARD_BUFFER } from '@shared/types';
import { Tetromino } from './Tetromino';

export class Board {
  private grid: (TetrominoShape | null)[][];
  private readonly width: number = BOARD_WIDTH;
  private readonly height: number = BOARD_HEIGHT + BOARD_BUFFER;

  constructor() {
    this.grid = this.createEmptyGrid();
  }

  private createEmptyGrid(): (TetrominoShape | null)[][] {
    return Array.from({ length: this.height }, () =>
      Array.from({ length: this.width }, () => null)
    );
  }

  getGrid(): (TetrominoShape | null)[][] {
    return this.grid;
  }

  getVisibleGrid(): (TetrominoShape | null)[][] {
    // Return only the visible portion (excluding buffer)
    return this.grid.slice(BOARD_BUFFER);
  }

  isValidPosition(piece: Tetromino): boolean {
    const blocks = piece.getAbsoluteBlocks();

    for (const [x, y] of blocks) {
      // Check horizontal bounds
      if (x < 0 || x >= this.width) {
        return false;
      }

      // Check vertical bounds (including buffer)
      if (y >= this.height) {
        return false;
      }

      // Allow pieces above the board (y < 0)
      if (y < 0) {
        continue;
      }

      // Check collision with locked pieces
      if (this.grid[y]?.[x] !== null) {
        return false;
      }
    }

    return true;
  }

  lockPiece(piece: Tetromino): void {
    const blocks = piece.getAbsoluteBlocks();
    const shape = piece.getShape();

    for (const [x, y] of blocks) {
      if (y >= 0 && y < this.height && x >= 0 && x < this.width) {
        this.grid[y]![x] = shape;
      }
    }
  }

  // Get list of full row indices (for effects)
  getFullRows(): number[] {
    const fullRows: number[] = [];
    for (let y = 0; y < this.height; y++) {
      if (this.isRowFull(y)) {
        fullRows.push(y);
      }
    }
    return fullRows;
  }

  clearLines(): number {
    let linesCleared = 0;
    let y = this.height - 1;

    while (y >= 0) {
      if (this.isRowFull(y)) {
        this.removeRow(y);
        linesCleared++;
        // Don't decrement y, as rows above have shifted down
      } else {
        y--;
      }
    }

    return linesCleared;
  }

  private isRowFull(y: number): boolean {
    const row = this.grid[y];
    if (!row) return false;

    return row.every((cell) => cell !== null);
  }

  private removeRow(y: number): void {
    // Remove the row
    this.grid.splice(y, 1);
    // Add empty row at top
    this.grid.unshift(Array.from({ length: this.width }, () => null));
  }

  isGameOver(): boolean {
    // Check if any blocks are in the buffer zone (top 2 rows)
    for (let y = 0; y < BOARD_BUFFER; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.grid[y]?.[x] !== null) {
          return true;
        }
      }
    }
    return false;
  }

  getGhostY(piece: Tetromino): number {
    const testPiece = piece.clone();
    let ghostY = piece.getPosition().y;

    while (this.isValidPosition(testPiece)) {
      ghostY = testPiece.getPosition().y;
      testPiece.moveDown();
    }

    return ghostY;
  }

  reset(): void {
    this.grid = this.createEmptyGrid();
  }

  // Add garbage rows for B-TYPE mode
  addGarbageRows(count: number): void {
    if (count <= 0) return;

    const shapes: TetrominoShape[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

    for (let i = 0; i < count; i++) {
      // Create a row with random blocks and one random gap
      const gapPosition = Math.floor(Math.random() * this.width);
      const row: (TetrominoShape | null)[] = [];

      for (let x = 0; x < this.width; x++) {
        if (x === gapPosition) {
          row.push(null); // Gap
        } else {
          // Random block color
          row.push(shapes[Math.floor(Math.random() * shapes.length)]!);
        }
      }

      // Add at bottom (push existing rows up)
      this.grid.pop(); // Remove top row
      this.grid.push(row); // Add garbage at bottom
    }

    // Sort so garbage is at bottom
    this.grid.sort((a, b) => {
      const aEmpty = a.every(cell => cell === null);
      const bEmpty = b.every(cell => cell === null);
      if (aEmpty && !bEmpty) return -1;
      if (!aEmpty && bEmpty) return 1;
      return 0;
    });
  }

  // Try to rotate with wall kicks
  tryRotateCW(piece: Tetromino): boolean {
    const fromState = piece.getRotation();
    const toState = ((fromState + 1) % 4) as 0 | 1 | 2 | 3;

    return this.tryRotate(piece, fromState, toState, () => piece.rotateCW());
  }

  tryRotateCCW(piece: Tetromino): boolean {
    const fromState = piece.getRotation();
    const toState = ((fromState + 3) % 4) as 0 | 1 | 2 | 3;

    return this.tryRotate(piece, fromState, toState, () => piece.rotateCCW());
  }

  private tryRotate(
    piece: Tetromino,
    fromState: number,
    toState: number,
    rotate: () => void
  ): boolean {
    const originalPos = piece.getPosition();
    const kicks = piece.getWallKickOffsets(fromState, toState);

    rotate();

    for (const [kickX, kickY] of kicks) {
      piece.setPosition(originalPos.x + kickX, originalPos.y - kickY); // Note: Y is inverted

      if (this.isValidPosition(piece)) {
        return true;
      }
    }

    // No valid kick found, revert
    piece.setPosition(originalPos.x, originalPos.y);
    // Rotate back
    if (toState === (fromState + 1) % 4) {
      piece.rotateCCW();
    } else {
      piece.rotateCW();
    }

    return false;
  }

  // Move piece if valid
  tryMoveLeft(piece: Tetromino): boolean {
    piece.moveLeft();
    if (this.isValidPosition(piece)) {
      return true;
    }
    piece.moveRight(); // Revert
    return false;
  }

  tryMoveRight(piece: Tetromino): boolean {
    piece.moveRight();
    if (this.isValidPosition(piece)) {
      return true;
    }
    piece.moveLeft(); // Revert
    return false;
  }

  tryMoveDown(piece: Tetromino): boolean {
    piece.moveDown();
    if (this.isValidPosition(piece)) {
      return true;
    }
    piece.moveUp(); // Revert
    return false;
  }

  hardDrop(piece: Tetromino): number {
    let dropDistance = 0;

    while (this.tryMoveDown(piece)) {
      dropDistance++;
    }

    return dropDistance;
  }
}
