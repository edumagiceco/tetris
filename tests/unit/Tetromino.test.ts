import { describe, it, expect } from 'vitest';
import { Tetromino } from '../../src/renderer/game/Tetromino';
import type { TetrominoShape } from '../../src/shared/types';

describe('Tetromino', () => {
  describe('constructor', () => {
    it('should create a tetromino with correct shape', () => {
      const tetromino = new Tetromino('T');
      expect(tetromino.getShape()).toBe('T');
    });

    it('should spawn at correct position', () => {
      const tetromino = new Tetromino('I');
      const pos = tetromino.getPosition();
      expect(pos.x).toBe(3); // Center of 10-wide board
      expect(pos.y).toBe(0);
    });

    it('should start at rotation state 0', () => {
      const tetromino = new Tetromino('T');
      expect(tetromino.getRotation()).toBe(0);
    });
  });

  describe('getBlocks', () => {
    it('should return correct blocks for I piece at rotation 0', () => {
      const tetromino = new Tetromino('I');
      const blocks = tetromino.getBlocks();
      expect(blocks).toHaveLength(4);
      // I piece horizontal: [0,0], [1,0], [2,0], [3,0]
      expect(blocks).toContainEqual([0, 0]);
      expect(blocks).toContainEqual([1, 0]);
      expect(blocks).toContainEqual([2, 0]);
      expect(blocks).toContainEqual([3, 0]);
    });

    it('should return correct blocks for O piece', () => {
      const tetromino = new Tetromino('O');
      const blocks = tetromino.getBlocks();
      expect(blocks).toHaveLength(4);
      // O piece: 2x2 square
      expect(blocks).toContainEqual([0, 0]);
      expect(blocks).toContainEqual([1, 0]);
      expect(blocks).toContainEqual([0, 1]);
      expect(blocks).toContainEqual([1, 1]);
    });

    it('should return correct blocks for T piece at rotation 0', () => {
      const tetromino = new Tetromino('T');
      const blocks = tetromino.getBlocks();
      expect(blocks).toHaveLength(4);
      // T piece: [1,0] on top, [0,1], [1,1], [2,1] on bottom
      expect(blocks).toContainEqual([1, 0]);
      expect(blocks).toContainEqual([0, 1]);
      expect(blocks).toContainEqual([1, 1]);
      expect(blocks).toContainEqual([2, 1]);
    });
  });

  describe('rotation', () => {
    it('should rotate clockwise', () => {
      const tetromino = new Tetromino('T');
      expect(tetromino.getRotation()).toBe(0);
      tetromino.rotateCW();
      expect(tetromino.getRotation()).toBe(1);
      tetromino.rotateCW();
      expect(tetromino.getRotation()).toBe(2);
      tetromino.rotateCW();
      expect(tetromino.getRotation()).toBe(3);
      tetromino.rotateCW();
      expect(tetromino.getRotation()).toBe(0); // Wraps around
    });

    it('should rotate counter-clockwise', () => {
      const tetromino = new Tetromino('T');
      expect(tetromino.getRotation()).toBe(0);
      tetromino.rotateCCW();
      expect(tetromino.getRotation()).toBe(3);
      tetromino.rotateCCW();
      expect(tetromino.getRotation()).toBe(2);
    });

    it('should change blocks after rotation for T piece', () => {
      const tetromino = new Tetromino('T');
      const blocksR0 = tetromino.getBlocks();
      tetromino.rotateCW();
      const blocksR1 = tetromino.getBlocks();

      // Blocks should be different after rotation
      expect(blocksR0).not.toEqual(blocksR1);
    });

    it('should not change O piece blocks on rotation', () => {
      const tetromino = new Tetromino('O');
      const blocksR0 = [...tetromino.getBlocks()];
      tetromino.rotateCW();
      const blocksR1 = [...tetromino.getBlocks()];

      // O piece rotation is the same
      expect(blocksR0.sort()).toEqual(blocksR1.sort());
    });
  });

  describe('movement', () => {
    it('should move left', () => {
      const tetromino = new Tetromino('T');
      const initialX = tetromino.getPosition().x;
      tetromino.moveLeft();
      expect(tetromino.getPosition().x).toBe(initialX - 1);
    });

    it('should move right', () => {
      const tetromino = new Tetromino('T');
      const initialX = tetromino.getPosition().x;
      tetromino.moveRight();
      expect(tetromino.getPosition().x).toBe(initialX + 1);
    });

    it('should move down', () => {
      const tetromino = new Tetromino('T');
      const initialY = tetromino.getPosition().y;
      tetromino.moveDown();
      expect(tetromino.getPosition().y).toBe(initialY + 1);
    });
  });

  describe('wall kick offsets', () => {
    it('should provide wall kick offsets for JLSTZ pieces', () => {
      const tetromino = new Tetromino('T');
      const kicks = tetromino.getWallKickOffsets(0, 1);
      expect(kicks).toBeDefined();
      expect(kicks.length).toBeGreaterThan(0);
      // First kick is always (0,0) - try without offset
      expect(kicks[0]).toEqual([0, 0]);
    });

    it('should provide wall kick offsets for I piece', () => {
      const tetromino = new Tetromino('I');
      const kicks = tetromino.getWallKickOffsets(0, 1);
      expect(kicks).toBeDefined();
      expect(kicks.length).toBeGreaterThan(0);
    });
  });

  describe('clone', () => {
    it('should create independent copy', () => {
      const original = new Tetromino('T');
      original.moveRight();
      original.rotateCW();

      const clone = original.clone();

      expect(clone.getShape()).toBe(original.getShape());
      expect(clone.getPosition()).toEqual(original.getPosition());
      expect(clone.getRotation()).toBe(original.getRotation());

      // Modifying clone should not affect original
      clone.moveLeft();
      expect(clone.getPosition().x).not.toBe(original.getPosition().x);
    });
  });

  describe('all shapes', () => {
    const shapes: TetrominoShape[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

    it.each(shapes)('should create valid %s piece', (shape) => {
      const tetromino = new Tetromino(shape);
      expect(tetromino.getBlocks()).toHaveLength(4);
    });

    it.each(shapes)('%s piece should have 4 rotation states', (shape) => {
      const tetromino = new Tetromino(shape);
      const rotations = new Set<number>();

      for (let i = 0; i < 4; i++) {
        rotations.add(tetromino.getRotation());
        tetromino.rotateCW();
      }

      expect(rotations.size).toBe(4);
    });
  });
});
