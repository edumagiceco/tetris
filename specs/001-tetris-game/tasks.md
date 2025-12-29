# Tasks: Classic Tetris Game (Electron)

**Input**: Design documents from `/specs/001-tetris-game/`
**Prerequisites**: plan.md (required), data-model.md, research.md, quickstart.md

**Tests**: Included per Constitution IV (Test-First Development) - TDD approach for game logic

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Electron project**: `src/main/`, `src/renderer/`, `src/shared/`
- **Tests**: `tests/unit/`, `tests/e2e/`

## User Stories (Derived from plan.md)

- **US1 (P1)**: 기본 게임 플레이 - 테트로미노 이동 및 배치
- **US2 (P2)**: 라인 클리어 및 점수 시스템
- **US3 (P3)**: 게임 상태 관리 (시작, 일시정지, 게임오버)
- **US4 (P4)**: 크로스 플랫폼 빌드 및 배포

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Electron 프로젝트 초기화 및 기본 구조 설정

- [x] T001 Create project structure per implementation plan with src/main/, src/renderer/, src/shared/, tests/
- [x] T002 Initialize npm project with package.json including Electron, TypeScript, Vitest dependencies
- [x] T003 [P] Configure TypeScript with tsconfig.json (strict mode, path aliases)
- [x] T004 [P] Configure electron-vite with electron.vite.config.ts
- [x] T005 [P] Configure Vitest with vitest.config.ts
- [x] T006 [P] Create electron-builder.yml for cross-platform packaging
- [x] T007 Create Electron main process entry in src/main/index.ts (BrowserWindow creation)
- [x] T008 Create preload script in src/main/preload.ts (IPC bridge)
- [x] T009 Create HTML entry point in src/renderer/index.html with canvas element
- [x] T010 Create renderer entry point in src/renderer/index.ts with game loop skeleton

**Checkpoint**: Electron 앱이 빈 창으로 실행됨, 개발 서버 동작 확인

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Define shared types in src/shared/types.ts (TetrominoShape, Color, GameStatus, Position)
- [x] T012 [P] Create Settings class in src/renderer/config/Settings.ts (key mappings, DAS config)
- [x] T013 [P] Create CanvasRenderer class skeleton in src/renderer/render/CanvasRenderer.ts
- [x] T014 Implement fixed timestep game loop in src/renderer/index.ts (requestAnimationFrame + accumulator)

**Checkpoint**: Foundation ready - 게임 루프가 60fps로 동작, 빈 캔버스 렌더링

---

## Phase 3: User Story 1 - 기본 게임 플레이 (Priority: P1) 🎯 MVP

**Goal**: 테트로미노가 떨어지고 플레이어가 좌우 이동, 회전, 드롭 가능

**Independent Test**: 앱 실행 → 테트로미노 등장 → 키보드로 이동/회전 → 바닥에 착지

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T015 [P] [US1] Unit test for Tetromino in tests/unit/Tetromino.test.ts (shapes, rotation, wall kicks)
- [x] T016 [P] [US1] Unit test for Board in tests/unit/Board.test.ts (collision detection, piece placement)

### Implementation for User Story 1

- [x] T017 [P] [US1] Create Tetromino class in src/renderer/game/Tetromino.ts (7 shapes, SRS rotation, wall kicks)
- [x] T018 [P] [US1] Create Board class in src/renderer/game/Board.ts (10x22 grid, collision detection)
- [x] T019 [US1] Create InputHandler class in src/renderer/input/InputHandler.ts (keyboard events, DAS)
- [x] T020 [US1] Implement piece spawning logic via PieceBag.ts and GameController.ts (7-bag randomizer)
- [x] T021 [US1] Implement piece movement in Board.ts (moveLeft, moveRight, moveDown, rotate with wall kicks)
- [x] T022 [US1] Implement hard drop in Board.ts (instant drop to bottom)
- [x] T023 [US1] Implement soft drop via InputHandler and GameController (accelerated falling)
- [x] T024 [US1] Implement lock delay in GameController.ts (500ms delay, 15 move resets)
- [x] T025 [US1] Implement board rendering in CanvasRenderer.ts (grid, current piece, ghost piece, next piece)
- [x] T026 [US1] Integrate InputHandler with game loop in src/renderer/index.ts via GameController

**Checkpoint**: 플레이어가 테트로미노를 조작하여 보드에 배치 가능 (라인 클리어 없음)

---

## Phase 4: User Story 2 - 라인 클리어 및 점수 (Priority: P2)

**Goal**: 완성된 라인이 제거되고 점수와 레벨이 증가

**Independent Test**: 라인 완성 → 라인 제거 → 점수 표시 → 레벨 업 시 속도 증가

### Tests for User Story 2

- [x] T027 [P] [US2] Unit test for Scoring in tests/unit/Board.test.ts (line clear tests included)
- [x] T028 [P] [US2] Unit test for line clear in tests/unit/Board.test.ts (single, double, triple, tetris)

### Implementation for User Story 2

- [x] T029 [US2] Scoring integrated in GameController.ts (score, level, lines - no separate class needed)
- [x] T030 [US2] Implement clearLines method in Board.ts (detect and remove filled rows)
- [x] T031 [US2] Implement level progression in GameController.ts (10 lines per level, max level 15)
- [x] T032 [US2] Implement drop speed calculation in GameController.ts (speed table by level via DROP_SPEEDS)
- [x] T033 [US2] Implement score rendering in CanvasRenderer.ts (score, level, lines display)
- [x] T034 [US2] Implement next piece preview in CanvasRenderer.ts

**Checkpoint**: 라인 클리어 → 점수 증가 → 레벨 업 → 속도 증가 동작

---

## Phase 5: User Story 3 - 게임 상태 관리 (Priority: P3)

**Goal**: 게임 시작, 일시정지, 게임오버, 재시작 기능

**Independent Test**: ESC로 일시정지 → 재개 → 게임오버 시 R로 재시작

### Tests for User Story 3

- [x] T035 [P] [US3] Unit test for GameState in tests/unit/Board.test.ts (game over detection via isGameOver)

### Implementation for User Story 3

- [x] T036 [US3] Game state managed in GameController.ts (READY, PLAYING, PAUSED, GAME_OVER)
- [x] T037 [US3] Implement game over detection in Board.ts (buffer zone check via isGameOver)
- [x] T038 [US3] Implement pause/resume toggle in GameController.ts (pause/resume methods)
- [x] T039 [US3] Implement restart functionality in GameController.ts (restart method)
- [x] T040 [US3] Pause handling via GameController.handleKeyDown (ESC key)
- [x] T041 [US3] Restart handling via GameController.handleKeyDown (R key on game over)
- [x] T042 [US3] Implement game state overlay rendering in CanvasRenderer.ts (start, pause, game over screens)
- [x] T043 [US3] Integrate GameController with game loop in src/renderer/index.ts

**Checkpoint**: 전체 게임 플로우 동작 (시작 → 플레이 → 일시정지 → 게임오버 → 재시작)

---

## Phase 6: User Story 4 - 크로스 플랫폼 빌드 (Priority: P4)

**Goal**: macOS와 Windows용 실행 파일 생성

**Independent Test**: npm run package:mac → .app 실행 | npm run package:win → .exe 실행

### Implementation for User Story 4

- [x] T044 [US4] Add build scripts to package.json (dev, build, package, package:mac, package:win)
- [ ] T045 [US4] Configure app icons in assets/ (icon.icns for macOS, icon.ico for Windows) - OPTIONAL
- [x] T046 [US4] Test macOS build with electron-builder (Tetris.app bundle created for x64 and arm64)
- [ ] T047 [US4] Test Windows build with electron-builder (verify .exe works) - requires Windows
- [ ] T048 [US4] Verify 60fps performance on both platforms
- [ ] T049 [US4] Verify input latency <16ms on both platforms

**Checkpoint**: 양 플랫폼에서 실행 파일이 정상 동작

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T050 [P] Implement high score persistence with electron-store in src/main/index.ts
- [ ] T051 [P] Add sound effects (optional) in src/renderer/audio/
- [ ] T052 Code cleanup and refactoring across all modules
- [ ] T053 Performance optimization (reduce GC, optimize rendering)
- [ ] T054 Run quickstart.md validation (full setup from scratch)
- [ ] T055 [P] E2E test for full game flow in tests/e2e/game-flow.test.ts

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup) ──────────────────────────────────┐
                                                   │
Phase 2 (Foundational) ◄──────────────────────────┘
         │
         ├──────────┬──────────┬──────────┐
         ▼          ▼          ▼          ▼
     Phase 3     Phase 4    Phase 5    (parallel possible)
     (US1-MVP)   (US2)      (US3)
         │          │          │
         └──────────┴──────────┘
                    │
                    ▼
              Phase 6 (US4 - Build)
                    │
                    ▼
              Phase 7 (Polish)
```

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Depends on US1 (Board with pieces) - Adds scoring on top
- **User Story 3 (P3)**: Depends on US1 (basic gameplay) - Adds state management
- **User Story 4 (P4)**: Depends on US1-3 complete - Final packaging

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Models/Classes before integration
- Core implementation before UI
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks T003-T006 can run in parallel
- Foundational tasks T012-T013 can run in parallel
- US1 tests T015-T016 can run in parallel
- US1 models T017-T018 can run in parallel
- US2 tests T027-T028 can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch tests first (parallel):
Task: "Unit test for Tetromino in tests/unit/Tetromino.test.ts"
Task: "Unit test for Board in tests/unit/Board.test.ts"

# After tests fail, launch models (parallel):
Task: "Create Tetromino class in src/renderer/game/Tetromino.ts"
Task: "Create Board class in src/renderer/game/Board.ts"

# Then sequential implementation:
Task: "Create InputHandler class in src/renderer/input/InputHandler.ts"
# ... remaining tasks in order
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test US1 independently - 테트로미노 조작 및 배치 가능
5. Demo if ready - 기본 테트리스 플레이 가능

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Demo (MVP!)
3. Add User Story 2 → 점수 시스템 추가 → Demo
4. Add User Story 3 → 게임 상태 관리 → Demo
5. Add User Story 4 → 크로스 플랫폼 빌드 → Release

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (TDD per Constitution IV)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
