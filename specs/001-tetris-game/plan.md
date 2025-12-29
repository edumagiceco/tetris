# Implementation Plan: Classic Tetris Game

**Branch**: `001-tetris-game` | **Date**: 2025-12-28 | **Spec**: [spec.md](./spec.md)
**Input**: 고전 테트리스 게임의 주요 구성요소를 갖는 PC용 실행 앱

## Summary

macOS와 Windows에서 동일하게 실행되는 크로스 플랫폼 테트리스 게임 개발.
고전 테트리스의 핵심 기능(7종 테트로미노, 회전, 라인 클리어, 점수 시스템, 레벨 시스템)을
구현하며, **Electron.js + TypeScript**를 사용하여 단일 코드베이스에서 두 플랫폼을 지원한다.

## Technical Context

**Language/Version**: TypeScript 5.3+ / Node.js 20 LTS
**Primary Dependencies**: Electron 28+, HTML5 Canvas (게임 렌더링)
**Storage**: electron-store 또는 로컬 파일 (JSON) - 최고 점수 저장용
**Testing**: Vitest + Playwright (E2E)
**Target Platform**: macOS, Windows (데스크톱 실행 파일)
**Project Type**: single (Electron 앱)
**Performance Goals**: 60fps 안정 유지, 입력 지연 16ms 미만
**Constraints**: 메모리 100MB 미만, 시작 시간 2초 미만, 단일 실행 파일 배포
**Scale/Scope**: 단일 사용자 로컬 게임, 1개 화면 (게임 플레이)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Compliance Notes |
|-----------|--------|------------------|
| I. Cross-Platform First | ✅ PASS | Electron은 macOS/Windows 모두 지원. electron-builder로 각 플랫폼 실행파일 생성 |
| II. Game Loop Integrity | ✅ PASS | requestAnimationFrame + fixed timestep 게임 루프 설계, 입력/로직/렌더링 분리 |
| III. Simplicity | ✅ PASS | Electron + TypeScript, electron-builder로 단일 실행파일 배포 |
| IV. Test-First Development | ✅ PASS | Vitest로 게임 로직 테스트, 렌더링과 로직 분리로 독립 테스트 가능 |
| V. Player Experience Focus | ✅ PASS | 16ms 입력 지연 목표, 키 설정 변경 지원 예정 |

**Gate Status**: ✅ PASSED - Phase 0 진행 가능

## Project Structure

### Documentation (this feature)

```text
specs/001-tetris-game/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── main/                    # Electron Main Process
│   ├── index.ts             # 앱 진입점, BrowserWindow 생성
│   └── preload.ts           # Preload 스크립트 (IPC 브릿지)
├── renderer/                # Electron Renderer Process
│   ├── index.html           # HTML 진입점
│   ├── index.ts             # 렌더러 진입점, 게임 루프
│   ├── game/
│   │   ├── Board.ts         # 게임 보드 로직
│   │   ├── Tetromino.ts     # 테트로미노 정의 및 회전
│   │   ├── GameState.ts     # 게임 상태 관리
│   │   └── Scoring.ts       # 점수 및 레벨 시스템
│   ├── input/
│   │   └── InputHandler.ts  # 키보드 입력 처리
│   ├── render/
│   │   └── CanvasRenderer.ts # HTML5 Canvas 렌더링
│   └── config/
│       └── Settings.ts      # 게임 설정, 키 매핑
└── shared/                  # Main/Renderer 공유 타입
    └── types.ts

tests/
├── unit/
│   ├── Board.test.ts
│   ├── Tetromino.test.ts
│   ├── GameState.test.ts
│   └── Scoring.test.ts
└── e2e/
    └── game-flow.test.ts

assets/
├── fonts/                   # 폰트 파일
└── sounds/                  # 사운드 효과 (선택)
```

**Structure Decision**: Electron 프로젝트 구조 선택. Main Process(`main/`)와 Renderer
Process(`renderer/`)를 분리하고, 게임 로직(`game/`), 입력(`input/`), 렌더링(`render/`)을
명확히 분리하여 Constitution II 원칙(Game Loop Integrity) 준수.

## Complexity Tracking

> **No violations** - Constitution Check 모두 통과, 추가 정당화 불필요
