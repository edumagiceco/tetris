import { describe, it, expect, beforeEach } from 'vitest';
import { Board } from '../../src/renderer/game/Board';
import { Tetromino } from '../../src/renderer/game/Tetromino';
import { BOARD_WIDTH, BOARD_HEIGHT, BOARD_BUFFER } from '../../src/shared/types';

// Total grid height including buffer zone
const GRID_HEIGHT = BOARD_HEIGHT + BOARD_BUFFER;

describe('Board', () => {
  let board: Board;

  beforeEach(() => {
    board = new Board();
  });

  describe('constructor', () => {
    it('should create empty board with correct dimensions', () => {
      const grid = board.getGrid();
      expect(grid.length).toBe(BOARD_HEIGHT + 2); // Including buffer
      expect(grid[0]?.length).toBe(BOARD_WIDTH);
    });

    it('should start with empty grid', () => {
      const grid = board.getGrid();
      for (const row of grid) {
        for (const cell of row) {
          expect(cell).toBeNull();
        }
      }
    });
  });

  describe('collision detection', () => {
    it('should detect collision with left wall', () => {
      const piece = new Tetromino('I');
      piece.setPosition(-1, 5);
      expect(board.isValidPosition(piece)).toBe(false);
    });

    it('should detect collision with right wall', () => {
      const piece = new Tetromino('I');
      piece.setPosition(BOARD_WIDTH - 2, 5); // I piece is 4 wide
      expect(board.isValidPosition(piece)).toBe(false);
    });

    it('should detect collision with bottom', () => {
      const piece = new Tetromino('T');
      // T piece blocks are at y offsets 0 and 1, so at position GRID_HEIGHT-1
      // the piece would extend past the board
      piece.setPosition(5, GRID_HEIGHT);
      expect(board.isValidPosition(piece)).toBe(false);
    });

    it('should detect collision with locked pieces', () => {
      // Lock a piece at the bottom (accounting for buffer)
      const lockedPiece = new Tetromino('I');
      lockedPiece.setPosition(0, GRID_HEIGHT - 1);
      board.lockPiece(lockedPiece);

      // Try to place another piece in the same position
      const newPiece = new Tetromino('I');
      newPiece.setPosition(0, GRID_HEIGHT - 1);
      expect(board.isValidPosition(newPiece)).toBe(false);
    });

    it('should allow valid positions', () => {
      const piece = new Tetromino('T');
      piece.setPosition(3, 10);
      expect(board.isValidPosition(piece)).toBe(true);
    });
  });

  describe('piece locking', () => {
    it('should lock piece on board', () => {
      const piece = new Tetromino('I');
      // Place at bottom row (GRID_HEIGHT - 1 = 21)
      piece.setPosition(0, GRID_HEIGHT - 1);
      board.lockPiece(piece);

      const grid = board.getGrid();
      // I piece horizontal at bottom row
      expect(grid[GRID_HEIGHT - 1]?.[0]).toBe('I');
      expect(grid[GRID_HEIGHT - 1]?.[1]).toBe('I');
      expect(grid[GRID_HEIGHT - 1]?.[2]).toBe('I');
      expect(grid[GRID_HEIGHT - 1]?.[3]).toBe('I');
    });
  });

  describe('line clearing', () => {
    it('should clear single complete line', () => {
      // Fill bottom row manually
      fillRow(board, GRID_HEIGHT - 1);

      const cleared = board.clearLines();
      expect(cleared).toBe(1);

      // Bottom row should now be empty
      const grid = board.getGrid();
      const bottomRow = grid[GRID_HEIGHT - 1];
      for (const cell of bottomRow ?? []) {
        expect(cell).toBeNull();
      }
    });

    it('should clear multiple lines (Tetris)', () => {
      // Fill bottom 4 rows
      for (let i = 0; i < 4; i++) {
        fillRow(board, GRID_HEIGHT - 1 - i);
      }

      const cleared = board.clearLines();
      expect(cleared).toBe(4);
    });

    it('should drop rows above cleared lines', () => {
      // Fill bottom row
      fillRow(board, GRID_HEIGHT - 1);

      // Place a block above
      const grid = board.getGrid();
      grid[GRID_HEIGHT - 2]![5] = 'T';

      board.clearLines();

      // Block should have dropped
      const newGrid = board.getGrid();
      expect(newGrid[GRID_HEIGHT - 1]?.[5]).toBe('T');
    });

    it('should not clear incomplete lines', () => {
      // Fill bottom row except one cell
      const grid = board.getGrid();
      for (let x = 0; x < BOARD_WIDTH - 1; x++) {
        grid[GRID_HEIGHT - 1]![x] = 'I';
      }

      const cleared = board.clearLines();
      expect(cleared).toBe(0);
    });
  });

  describe('game over detection', () => {
    it('should detect game over when pieces in buffer zone', () => {
      // Place block in buffer zone (above visible area)
      const grid = board.getGrid();
      grid[0]![5] = 'T';

      expect(board.isGameOver()).toBe(true);
    });

    it('should not be game over with empty buffer zone', () => {
      expect(board.isGameOver()).toBe(false);
    });
  });

  describe('ghost piece', () => {
    it('should calculate ghost position at bottom', () => {
      const piece = new Tetromino('I');
      piece.setPosition(3, 0);

      const ghostY = board.getGhostY(piece);
      // Ghost should be at bottom of grid (GRID_HEIGHT - 1)
      expect(ghostY).toBe(GRID_HEIGHT - 1);
    });

    it('should stop ghost above locked pieces', () => {
      // Lock a piece at bottom
      const lockedPiece = new Tetromino('I');
      lockedPiece.setPosition(3, GRID_HEIGHT - 1);
      board.lockPiece(lockedPiece);

      // Ghost should stop above locked piece
      const piece = new Tetromino('I');
      piece.setPosition(3, 0);

      const ghostY = board.getGhostY(piece);
      expect(ghostY).toBe(GRID_HEIGHT - 2);
    });
  });

  describe('reset', () => {
    it('should clear all pieces', () => {
      // Lock some pieces
      const piece = new Tetromino('T');
      piece.setPosition(3, GRID_HEIGHT - 2);
      board.lockPiece(piece);

      board.reset();

      const grid = board.getGrid();
      for (const row of grid) {
        for (const cell of row) {
          expect(cell).toBeNull();
        }
      }
    });
  });
});

// Helper function to fill a row (y is grid-relative, not visible-relative)
function fillRow(board: Board, y: number): void {
  const grid = board.getGrid();
  for (let x = 0; x < BOARD_WIDTH; x++) {
    grid[y]![x] = 'I';
  }
}
