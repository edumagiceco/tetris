import { TetrominoShape } from '@shared/types';

// 7-bag randomizer for fair piece distribution
export class PieceBag {
  private bag: TetrominoShape[] = [];
  private readonly allPieces: TetrominoShape[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  constructor() {
    this.refillBag();
  }

  private refillBag(): void {
    this.bag = [...this.allPieces];
    this.shuffle();
  }

  private shuffle(): void {
    for (let i = this.bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.bag[i], this.bag[j]] = [this.bag[j]!, this.bag[i]!];
    }
  }

  next(): TetrominoShape {
    if (this.bag.length === 0) {
      this.refillBag();
    }
    return this.bag.pop()!;
  }

  peek(): TetrominoShape {
    if (this.bag.length === 0) {
      this.refillBag();
    }
    return this.bag[this.bag.length - 1]!;
  }

  reset(): void {
    this.bag = [];
    this.refillBag();
  }
}
