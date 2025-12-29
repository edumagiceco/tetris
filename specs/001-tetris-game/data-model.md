# Data Model: Classic Tetris Game

**Date**: 2025-12-28
**Related**: [plan.md](./plan.md) | [research.md](./research.md)

## Entity Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        GameState                             │
│  - board: Board                                              │
│  - current_piece: Tetromino                                  │
│  - next_piece: Tetromino                                     │
│  - score: ScoreManager                                       │
│  - status: GameStatus                                        │
└─────────────────────────────────────────────────────────────┘
          │                    │                    │
          ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│     Board       │  │   Tetromino     │  │  ScoreManager   │
│ - grid[20][10]  │  │ - type: Shape   │  │ - score: int    │
│ - width: 10     │  │ - rotation: int │  │ - level: int    │
│ - height: 20    │  │ - x, y: int     │  │ - lines: int    │
└─────────────────┘  │ - blocks: list  │  └─────────────────┘
                     └─────────────────┘
```

---

## Core Entities

### 1. GameState

게임의 전체 상태를 관리하는 최상위 엔티티.

| Field | Type | Description |
|-------|------|-------------|
| board | Board | 게임 보드 (고정된 블록들) |
| current_piece | Tetromino | 현재 조작 중인 테트로미노 |
| next_piece | Tetromino | 다음에 나올 테트로미노 |
| score | ScoreManager | 점수, 레벨, 라인 관리 |
| status | GameStatus | 게임 상태 (PLAYING, PAUSED, GAME_OVER) |
| lock_timer | float | 조각 잠금 타이머 (0.5초) |
| lock_resets | int | 잠금 리셋 횟수 (최대 15) |

**State Transitions:**
```
READY → PLAYING → PAUSED → PLAYING → GAME_OVER
         ↑          ↓
         └──────────┘
```

---

### 2. Board

10x20 크기의 게임 보드. 고정된 블록들을 관리.

| Field | Type | Description |
|-------|------|-------------|
| width | int | 보드 너비 (기본: 10) |
| height | int | 보드 높이 (기본: 20) |
| grid | list[list[Optional[Color]]] | 2D 그리드, None = 빈 칸 |

**Validation Rules:**
- width: 10 (고정, Tetris Guideline)
- height: 20 (가시 영역) + 2 (버퍼 영역) = 22
- grid[y][x]: None 또는 Color enum 값

**Methods:**
```python
def is_valid_position(self, blocks: list[tuple], x: int, y: int) -> bool
def lock_piece(self, piece: Tetromino) -> None
def clear_lines(self) -> int  # 클리어된 라인 수 반환
def is_game_over(self) -> bool  # 상단 2줄에 블록 있으면 True
```

---

### 3. Tetromino

7종 테트로미노 조각 정의.

| Field | Type | Description |
|-------|------|-------------|
| shape | TetrominoShape | I, O, T, S, Z, J, L |
| rotation | int | 회전 상태 (0, 1, 2, 3) |
| x | int | 보드 상 X 위치 |
| y | int | 보드 상 Y 위치 |
| color | Color | 조각 색상 |

**TetrominoShape Enum:**
```python
class TetrominoShape(Enum):
    I = "I"  # Cyan
    O = "O"  # Yellow
    T = "T"  # Purple
    S = "S"  # Green
    Z = "Z"  # Red
    J = "J"  # Blue
    L = "L"  # Orange
```

**Block Definitions (Rotation 0):**
```
I: ████        O: ██        T:  █         S:  ██
                  ██           ███           ██

Z: ██          J: █          L:   █
    ██            ███            ███
```

**SRS Rotation States:**
각 shape별 4개 회전 상태 (0→R→2→L→0), 블록 좌표 정의.

**Wall Kick Data:**
```python
# J, L, S, T, Z 공통 kick 테이블
JLSTZ_KICKS = {
    (0, 1): [(0,0), (-1,0), (-1,1), (0,-2), (-1,-2)],  # 0→R
    (1, 0): [(0,0), (1,0), (1,-1), (0,2), (1,2)],      # R→0
    # ... 8개 전환
}

# I 전용 kick 테이블
I_KICKS = {
    (0, 1): [(0,0), (-2,0), (1,0), (-2,-1), (1,2)],
    # ... 8개 전환
}
```

**Methods:**
```python
def get_blocks(self) -> list[tuple[int, int]]  # 현재 회전 상태의 블록 좌표
def rotate_cw(self) -> None   # 시계방향 회전
def rotate_ccw(self) -> None  # 반시계방향 회전
def get_kick_offsets(self, from_rot: int, to_rot: int) -> list[tuple]
```

---

### 4. ScoreManager

점수, 레벨, 라인 클리어 관리.

| Field | Type | Description |
|-------|------|-------------|
| score | int | 현재 점수 |
| level | int | 현재 레벨 (1-15) |
| lines_cleared | int | 총 클리어한 라인 수 |
| combo | int | 연속 라인 클리어 횟수 |

**Scoring Formula (Tetris Guideline):**
```python
LINE_SCORES = {
    1: 100,   # Single
    2: 300,   # Double
    3: 500,   # Triple
    4: 800,   # Tetris
}
score = LINE_SCORES[lines] * level
```

**Level Progression:**
- 레벨 N에서 N*10 라인 클리어 시 레벨 업
- 최대 레벨: 15

**Drop Speed (frames per grid cell):**
```python
SPEEDS = {
    1: 48, 2: 43, 3: 38, 4: 33, 5: 28,
    6: 23, 7: 18, 8: 13, 9: 8, 10: 6,
    11: 5, 12: 5, 13: 5, 14: 4, 15: 4
}
# 60fps 기준, 레벨 1에서 48프레임마다 1칸 하강
```

---

### 5. InputState

키보드 입력 상태 관리.

| Field | Type | Description |
|-------|------|-------------|
| left_pressed | bool | 좌측 이동 키 |
| right_pressed | bool | 우측 이동 키 |
| down_pressed | bool | 소프트 드롭 |
| rotate_cw | bool | 시계방향 회전 |
| rotate_ccw | bool | 반시계방향 회전 |
| hard_drop | bool | 하드 드롭 |
| pause | bool | 일시정지 |

**DAS (Delayed Auto Shift):**
- 초기 지연: 170ms
- 반복 지연: 50ms

---

### 6. GameConfig

게임 설정 (사용자 설정 가능).

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| key_left | int | K_LEFT | 좌측 이동 키 |
| key_right | int | K_RIGHT | 우측 이동 키 |
| key_down | int | K_DOWN | 소프트 드롭 |
| key_rotate_cw | int | K_UP | 시계방향 회전 |
| key_rotate_ccw | int | K_z | 반시계방향 회전 |
| key_hard_drop | int | K_SPACE | 하드 드롭 |
| key_pause | int | K_ESCAPE | 일시정지 |
| das_delay | int | 170 | DAS 초기 지연 (ms) |
| das_repeat | int | 50 | DAS 반복 지연 (ms) |
| ghost_piece | bool | True | 고스트 피스 표시 |

---

## State Transitions

### Game Flow
```
┌─────────┐    start()    ┌─────────┐
│  READY  │──────────────▶│ PLAYING │
└─────────┘               └────┬────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
        pause()          game_over()      resume()
              │                │                │
              ▼                ▼                ▼
        ┌─────────┐      ┌───────────┐    ┌─────────┐
        │ PAUSED  │      │ GAME_OVER │    │ PLAYING │
        └────┬────┘      └───────────┘    └─────────┘
             │                 │
             └────resume()─────┘
                     │
                 restart()
                     │
                     ▼
               ┌─────────┐
               │  READY  │
               └─────────┘
```

### Piece Lifecycle
```
spawn() → falling → [move/rotate] → land → lock_delay → lock() → spawn()
                                      │
                                      └── line_clear? → update_score()
```

---

## Persistence (High Score)

### HighScore Entity

| Field | Type | Description |
|-------|------|-------------|
| score | int | 최고 점수 |
| level | int | 도달 레벨 |
| lines | int | 클리어 라인 수 |
| date | str | 달성 날짜 (ISO 8601) |

**Storage Format (JSON):**
```json
{
  "high_scores": [
    {"score": 10000, "level": 5, "lines": 42, "date": "2025-12-28"}
  ]
}
```

**File Location:**
- macOS: `~/Library/Application Support/Tetris/scores.json`
- Windows: `%APPDATA%/Tetris/scores.json`
