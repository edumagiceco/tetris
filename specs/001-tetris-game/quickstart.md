# Quickstart: Classic Tetris Game (Electron)

개발 환경 설정부터 첫 번째 빌드까지 안내합니다.

## Prerequisites

- Node.js 20 LTS 이상
- npm 또는 yarn
- Git

### 플랫폼별 추가 요구사항

**macOS:**
```bash
# Homebrew로 Node.js 설치 (권장)
brew install node@20

# 또는 nvm 사용
nvm install 20
nvm use 20
```

**Windows:**
```powershell
# Node.js 공식 사이트에서 설치
# https://nodejs.org/
# LTS 버전 선택
```

---

## 1. 프로젝트 설정

### 저장소 클론 및 환경 설정

```bash
# 저장소 클론
git clone <repository-url>
cd tetris

# 의존성 설치
npm install
```

### package.json 주요 의존성

```json
{
  "name": "tetris",
  "version": "1.0.0",
  "main": "build/main/index.js",
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "preview": "electron-vite preview",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "package": "electron-builder",
    "package:mac": "electron-builder --mac",
    "package:win": "electron-builder --win"
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.9.0",
    "electron-vite": "^2.0.0",
    "typescript": "^5.3.0",
    "vitest": "^1.0.0",
    "@vitest/coverage-v8": "^1.0.0",
    "playwright": "^1.40.0"
  }
}
```

---

## 2. 개발 모드 실행

```bash
# 개발 서버 시작 (Hot Reload 지원)
npm run dev

# 테스트 실행
npm test

# 커버리지 포함 테스트
npm run test:coverage
```

---

## 3. 게임 조작법

| 키 | 동작 |
|----|------|
| ← → | 좌우 이동 |
| ↓ | 소프트 드롭 (빠른 하강) |
| ↑ | 시계방향 회전 |
| Z | 반시계방향 회전 |
| Space | 하드 드롭 (즉시 착지) |
| ESC | 일시정지/재개 |
| R | 재시작 (게임 오버 시) |

---

## 4. 빌드 및 배포

### 개발 빌드

```bash
# TypeScript 컴파일 + Vite 번들링
npm run build
```

### 릴리스 빌드

```bash
# 현재 플랫폼용 빌드
npm run package

# macOS 전용 (.dmg, .zip)
npm run package:mac

# Windows 전용 (.exe, portable)
npm run package:win
```

### 빌드 결과물

```
dist/
├── mac/
│   └── Tetris.app         # macOS 앱 번들
├── mac-arm64/
│   └── Tetris.app         # Apple Silicon용
├── win-unpacked/
│   └── Tetris.exe         # Windows 실행파일
└── Tetris-1.0.0.dmg       # macOS 인스톨러
└── Tetris Setup 1.0.0.exe # Windows 인스톨러
```

---

## 5. 프로젝트 구조

```
tetris/
├── src/
│   ├── main/                    # Electron Main Process
│   │   ├── index.ts             # 앱 진입점
│   │   └── preload.ts           # Preload 스크립트
│   ├── renderer/                # Electron Renderer Process
│   │   ├── index.html           # HTML 진입점
│   │   ├── index.ts             # 렌더러 진입점
│   │   ├── game/
│   │   │   ├── Board.ts         # 게임 보드 로직
│   │   │   ├── Tetromino.ts     # 테트로미노 정의
│   │   │   ├── GameState.ts     # 게임 상태 관리
│   │   │   └── Scoring.ts       # 점수 시스템
│   │   ├── input/
│   │   │   └── InputHandler.ts  # 입력 처리
│   │   ├── render/
│   │   │   └── CanvasRenderer.ts
│   │   └── config/
│   │       └── Settings.ts
│   └── shared/
│       └── types.ts
├── tests/
│   ├── unit/
│   └── e2e/
├── assets/
├── specs/                       # 설계 문서
├── electron-builder.yml         # 빌드 설정
├── electron.vite.config.ts      # Vite 설정
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## 6. Electron 설정 파일

### electron.vite.config.ts

```typescript
import { defineConfig } from 'electron-vite';
import { resolve } from 'path';

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        input: resolve(__dirname, 'src/main/index.ts')
      }
    }
  },
  preload: {
    build: {
      rollupOptions: {
        input: resolve(__dirname, 'src/main/preload.ts')
      }
    }
  },
  renderer: {
    root: 'src/renderer',
    build: {
      rollupOptions: {
        input: resolve(__dirname, 'src/renderer/index.html')
      }
    }
  }
});
```

### electron-builder.yml

```yaml
appId: com.tetris.game
productName: Tetris
directories:
  output: dist
files:
  - build/**/*
  - assets/**/*
mac:
  category: public.app-category.games
  target:
    - dmg
    - zip
win:
  target:
    - nsis
    - portable
nsis:
  oneClick: false
  perMachine: true
  allowToChangeInstallationDirectory: true
```

---

## 7. 개발 워크플로우

### TDD 사이클

1. **Red**: 테스트 먼저 작성
   ```bash
   # tests/unit/Board.test.ts 에 테스트 추가
   npm test -- Board.test.ts
   # → 실패 확인
   ```

2. **Green**: 최소 구현
   ```bash
   # src/renderer/game/Board.ts 구현
   npm test -- Board.test.ts
   # → 통과 확인
   ```

3. **Refactor**: 코드 정리
   ```bash
   npm test  # 전체 테스트 통과 확인
   ```

### 커밋 전 체크리스트

```bash
# 1. 테스트 통과
npm test

# 2. 타입 검사
npx tsc --noEmit

# 3. 개발 모드 확인
npm run dev

# 4. (선택) 빌드 테스트
npm run build
```

---

## 8. 트러블슈팅

### Electron 설치 실패

```bash
# 캐시 정리 후 재설치
rm -rf node_modules
npm cache clean --force
npm install
```

### 빌드 시 코드 서명 오류 (macOS)

```bash
# 개발 중에는 코드 서명 건너뛰기
CSC_IDENTITY_AUTO_DISCOVERY=false npm run package:mac
```

### Windows에서 빌드 실패

```powershell
# 관리자 권한으로 실행
# Visual C++ Build Tools 설치 필요
npm install --global windows-build-tools
```

### 게임이 느리게 실행됨

- Chrome DevTools 열기 (Ctrl+Shift+I / Cmd+Option+I)
- Performance 탭에서 프로파일링
- requestAnimationFrame 호출 확인

---

## 9. 다음 단계

1. `specs/001-tetris-game/tasks.md` 확인 (구현 태스크 목록)
2. Phase 1 (Setup) 태스크부터 순서대로 진행
3. 각 태스크 완료 시 테스트 통과 확인

**문서 참조:**
- [plan.md](./plan.md) - 구현 계획
- [research.md](./research.md) - 기술 결정 사항
- [data-model.md](./data-model.md) - 데이터 모델
