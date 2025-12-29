# Research: Classic Tetris Game (Electron)

**Date**: 2025-12-28
**Related**: [plan.md](./plan.md)

## 1. Electron Game Loop Architecture

### Decision: requestAnimationFrame + Fixed Timestep with Accumulator

**Rationale:**
- `requestAnimationFrame`은 브라우저/Electron의 화면 새로고침과 동기화되어 효율적
- Fixed timestep은 프레임률과 무관하게 일관된 게임 시뮬레이션 동작 보장
- 물리 및 이동 일관성에 필수 - variable timestep은 지터와 예측 불가 동작 유발
- Constitution II 원칙(Game Loop Integrity) 완벽 준수

**Implementation Pattern:**
```typescript
const FPS = 60;
const FIXED_TIME_STEP = 1000 / FPS;  // 16.67ms
let accumulator = 0;
let lastTime = performance.now();

function gameLoop(currentTime: number): void {
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;
  accumulator += deltaTime;

  // 고정 시간 단계로 업데이트
  while (accumulator >= FIXED_TIME_STEP) {
    updateGameLogic(FIXED_TIME_STEP);
    accumulator -= FIXED_TIME_STEP;
  }

  render();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
```

**Alternatives Considered:**
1. setInterval - 타이밍 정확도 낮음, 백그라운드에서 조절됨
2. Variable timestep - 단순하지만 시뮬레이션 불일치 발생
3. Web Workers for game logic - 복잡성 증가, 테트리스에는 과잉

---

## 2. Electron Cross-Platform Packaging

### Decision: electron-builder

**Rationale:**
- **공식 권장**: Electron 생태계에서 가장 널리 사용되는 패키징 도구
- **크로스 플랫폼**: 단일 설정으로 macOS (.dmg, .app), Windows (.exe, .msi) 생성
- **자동 업데이트**: electron-updater와 통합
- **코드 서명**: macOS notarization, Windows Authenticode 지원
- **최적화**: ASAR 아카이브로 앱 크기 최소화

**Build Configuration (electron-builder.yml):**
```yaml
appId: com.tetris.game
productName: Tetris
directories:
  output: dist
files:
  - "build/**/*"
  - "assets/**/*"
mac:
  category: public.app-category.games
  target:
    - dmg
    - zip
win:
  target:
    - nsis
    - portable
```

**Alternatives Considered:**
1. electron-packager - 기본적인 패키징만 지원, 인스톨러 미지원
2. electron-forge - 풀스택 도구지만 설정 복잡
3. pkg - Node.js 전용, Electron 미지원

---

## 3. HTML5 Canvas Rendering

### Decision: 2D Canvas API (CanvasRenderingContext2D)

**Rationale:**
- **단순성**: 테트리스는 2D 그래픽만 필요, WebGL 복잡성 불필요
- **성능**: 60fps에 충분한 성능, GPU 가속 지원
- **브라우저 호환성**: Electron의 Chromium에서 완벽 지원
- **디버깅 용이**: Chrome DevTools로 직접 디버깅 가능

**Implementation Pattern:**
```typescript
class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private readonly CELL_SIZE = 30;

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
  }

  drawBoard(board: Board): void {
    // 보드 클리어
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 각 셀 그리기
    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.grid[y][x];
        if (cell) {
          this.drawCell(x, y, cell);
        }
      }
    }
  }

  drawCell(x: number, y: number, color: string): void {
    const px = x * this.CELL_SIZE;
    const py = y * this.CELL_SIZE;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(px + 1, py + 1, this.CELL_SIZE - 2, this.CELL_SIZE - 2);
  }
}
```

**Alternatives Considered:**
1. WebGL/Three.js - 3D 효과 가능하나 테트리스에는 과잉
2. PixiJS - 2D 게임 엔진, 추가 의존성
3. DOM 기반 렌더링 - 성능 저하 우려

---

## 4. Tetris Rotation System

### Decision: Super Rotation System (SRS) with Wall Kicks

**Rationale:**
- **업계 표준**: Tetris Guideline 준수 - 현대 테트리스 플레이어들이 기대
- **Wall kick 시스템**: 벽/바닥에 대한 숙련된 회전 가능
- **예측 가능성**: 표준화된 kick 오프셋 테이블로 플랫폼 간 일관된 동작
- Constitution V 원칙(Player Experience Focus) 준수

**Wall Kick Implementation:**
```typescript
// J, L, S, T, Z 공통 kick 테이블
const JLSTZ_KICKS: Record<string, [number, number][]> = {
  '0->R': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  'R->0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  'R->2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2->R': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2->L': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  'L->2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  'L->0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0->L': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

// I 전용 kick 테이블
const I_KICKS: Record<string, [number, number][]> = {
  '0->R': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  // ... 나머지 전환
};
```

**Alternatives Considered:**
1. Classic rotation (NES 스타일) - 구현 단순하나 게임플레이 불편
2. 충돌 시 회전 불가 - 최소 코드, 플레이어 경험 저하

---

## 5. Lock Delay System

### Decision: Move Reset Limit (15 moves)

**Rationale:**
- **현대 가이드라인 표준**: 2009년 이후 테트리스 게임들은 15회 이동 제한 사용
- **균형**: 숙련된 배치 허용하면서 무한 조각 조작 방지
- **접근성**: 0.5초 기본 지연은 데스크톱 플레이어에게 적절

**Implementation:**
```typescript
const LOCK_DELAY = 500;  // ms
const MAX_LOCK_RESETS = 15;

class GameState {
  private lockTimer = 0;
  private lockResetCount = 0;

  update(deltaTime: number): void {
    if (this.isPieceLanded()) {
      this.lockTimer += deltaTime;
      if (this.lockTimer >= LOCK_DELAY) {
        this.lockPiece();
      }
    }
  }

  onSuccessfulMove(): void {
    if (this.lockResetCount < MAX_LOCK_RESETS) {
      this.lockTimer = 0;
      this.lockResetCount++;
    }
  }
}
```

---

## 6. Testing Architecture

### Decision: Vitest + 로직/렌더링 분리

**Rationale:**
- **Vitest**: Vite 기반 빠른 테스트 러너, TypeScript 네이티브 지원
- **로직 분리**: Canvas 렌더링은 부작용 있음 - 순수 로직만 단위 테스트
- **E2E**: Playwright로 실제 게임 플로우 테스트

**Architecture Pattern:**
```typescript
// src/renderer/game/Board.ts - 순수 TypeScript, Canvas 의존성 없음
export class Board {
  private grid: (string | null)[][];

  canPlace(tetromino: Tetromino, x: number, y: number): boolean {
    return tetromino.getBlocks().every(([dx, dy]) =>
      this.isValidPosition(x + dx, y + dy)
    );
  }
}

// tests/unit/Board.test.ts - Vitest
import { describe, it, expect } from 'vitest';
import { Board } from '../../src/renderer/game/Board';

describe('Board', () => {
  it('should clear filled lines', () => {
    const board = new Board();
    board.fillRow(19);  // 맨 아래 줄 채우기
    const cleared = board.clearLines();
    expect(cleared).toBe(1);
  });
});
```

**Testing Layers:**
1. Unit tests (90%): 게임 로직 (Board, Tetromino, Scoring) - Vitest
2. E2E tests (10%): 게임 플로우 - Playwright
3. Manual testing: 렌더링, 입력 반응성

---

## 7. TypeScript Configuration

### Decision: Strict Mode + Path Aliases

**Rationale:**
- **Type Safety**: 런타임 오류 방지
- **Path Aliases**: 깔끔한 import 경로

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "paths": {
      "@game/*": ["./src/renderer/game/*"],
      "@shared/*": ["./src/shared/*"]
    }
  }
}
```

---

## Summary Decision Matrix

| Aspect | Decision | Confidence | Constitution Alignment |
|--------|----------|------------|------------------------|
| Game loop | requestAnimationFrame + accumulator | 95% | II. Game Loop Integrity ✅ |
| Packaging | electron-builder | 95% | I. Cross-Platform First ✅ |
| Rendering | Canvas 2D API | 90% | III. Simplicity ✅ |
| Rotation | SRS with wall kicks | 95% | V. Player Experience ✅ |
| Lock delay | 15-move reset limit | 85% | V. Player Experience ✅ |
| Testing | Vitest + logic separation | 90% | IV. Test-First Development ✅ |

---

## References

- [Electron Documentation](https://www.electronjs.org/docs/latest/)
- [electron-builder Documentation](https://www.electron.build/)
- [MDN: Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Hard Drop Tetris Wiki: SRS](https://harddrop.com/wiki/SRS)
- [TetrisWiki: Lock Delay](https://tetris.wiki/Lock_delay)
- [Vitest Documentation](https://vitest.dev/)
