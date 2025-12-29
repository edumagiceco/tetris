import { TetrominoShape, RotationState, Position } from '@shared/types';

// Block definitions for each shape at each rotation state
// Coordinates are relative to spawn position
const SHAPES: Record<TetrominoShape, [number, number][][]> = {
  I: [
    [[0, 0], [1, 0], [2, 0], [3, 0]],   // 0
    [[2, -1], [2, 0], [2, 1], [2, 2]],  // R
    [[0, 1], [1, 1], [2, 1], [3, 1]],   // 2
    [[1, -1], [1, 0], [1, 1], [1, 2]],  // L
  ],
  O: [
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
  ],
  T: [
    [[1, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [1, 2]],
    [[1, 0], [0, 1], [1, 1], [1, 2]],
  ],
  S: [
    [[1, 0], [2, 0], [0, 1], [1, 1]],
    [[1, 0], [1, 1], [2, 1], [2, 2]],
    [[1, 1], [2, 1], [0, 2], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2]],
  ],
  Z: [
    [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[2, 0], [1, 1], [2, 1], [1, 2]],
    [[0, 1], [1, 1], [1, 2], [2, 2]],
    [[1, 0], [0, 1], [1, 1], [0, 2]],
  ],
  J: [
    [[0, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [2, 0], [1, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [2, 2]],
    [[1, 0], [1, 1], [0, 2], [1, 2]],
  ],
  L: [
    [[2, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [1, 2], [2, 2]],
    [[0, 1], [1, 1], [2, 1], [0, 2]],
    [[0, 0], [1, 0], [1, 1], [1, 2]],
  ],
};

// SRS Wall Kick data
// Key: "fromState->toState", Value: list of (x, y) offsets to try
const WALL_KICKS_JLSTZ: Record<string, [number, number][]> = {
  '0->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1->0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1->2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3->2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3->0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

const WALL_KICKS_I: Record<string, [number, number][]> = {
  '0->1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1->0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1->2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2->1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2->3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3->2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3->0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0->3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

export class Tetromino {
  private shape: TetrominoShape;
  private rotation: RotationState;
  private position: Position;

  constructor(shape: TetrominoShape) {
    this.shape = shape;
    this.rotation = 0;
    // Spawn position: centered at top
    this.position = { x: 3, y: 0 };
  }

  getShape(): TetrominoShape {
    return this.shape;
  }

  getRotation(): RotationState {
    return this.rotation;
  }

  getPosition(): Position {
    return { ...this.position };
  }

  setPosition(x: number, y: number): void {
    this.position.x = x;
    this.position.y = y;
  }

  getBlocks(): [number, number][] {
    const blocks = SHAPES[this.shape][this.rotation];
    return blocks ? [...blocks] : [];
  }

  getAbsoluteBlocks(): [number, number][] {
    return this.getBlocks().map(([dx, dy]) => [
      this.position.x + dx,
      this.position.y + dy,
    ]);
  }

  rotateCW(): void {
    this.rotation = ((this.rotation + 1) % 4) as RotationState;
  }

  rotateCCW(): void {
    this.rotation = ((this.rotation + 3) % 4) as RotationState;
  }

  moveLeft(): void {
    this.position.x -= 1;
  }

  moveRight(): void {
    this.position.x += 1;
  }

  moveDown(): void {
    this.position.y += 1;
  }

  moveUp(): void {
    this.position.y -= 1;
  }

  getWallKickOffsets(fromState: number, toState: number): [number, number][] {
    const key = `${fromState}->${toState}`;

    if (this.shape === 'I') {
      return WALL_KICKS_I[key] ?? [[0, 0]];
    }

    if (this.shape === 'O') {
      return [[0, 0]]; // O doesn't kick
    }

    return WALL_KICKS_JLSTZ[key] ?? [[0, 0]];
  }

  clone(): Tetromino {
    const copy = new Tetromino(this.shape);
    copy.rotation = this.rotation;
    copy.position = { ...this.position };
    return copy;
  }
}
