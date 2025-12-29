<!--
SYNC IMPACT REPORT
==================
Version change: N/A → 1.0.0 (Initial ratification)
Modified principles: None (new constitution)
Added sections:
  - Core Principles (5 principles)
  - Technical Constraints
  - Development Workflow
  - Governance
Removed sections: None
Templates requiring updates:
  - .specify/templates/plan-template.md: ✅ Compatible (Constitution Check section exists)
  - .specify/templates/spec-template.md: ✅ Compatible (Requirements section aligns)
  - .specify/templates/tasks-template.md: ✅ Compatible (Phase structure aligns)
Follow-up TODOs: None
-->

# Tetris Cross-Platform Game Constitution

## Core Principles

### I. Cross-Platform First

모든 기능과 렌더링은 macOS와 Windows에서 동일하게 동작해야 한다.

- 플랫폼별 분기 코드는 반드시 추상화 레이어 뒤에 격리되어야 한다
- UI/렌더링은 크로스 플랫폼 프레임워크(예: SDL2, Raylib, 또는 웹 기술)를 사용해야 한다
- 빌드 시스템은 단일 코드베이스에서 macOS와 Windows 실행 파일을 생성해야 한다
- 모든 기능은 두 플랫폼에서 테스트 후에만 완료로 간주된다

### II. Game Loop Integrity

게임 루프는 예측 가능하고 일관된 동작을 보장해야 한다.

- 고정 시간 단계(fixed timestep) 게임 루프를 사용하여 프레임률과 무관한 게임 로직을 보장해야 한다
- 입력 처리, 게임 상태 업데이트, 렌더링은 명확히 분리되어야 한다
- 게임 상태는 결정론적이어야 한다 - 동일 입력은 동일 결과를 생성해야 한다
- 최소 60fps 렌더링을 목표로 하며, 로직은 프레임률과 독립적으로 동작해야 한다

### III. Simplicity

단순함을 최우선으로 하고 복잡성은 정당화되어야 한다.

- YAGNI 원칙: 현재 필요한 기능만 구현한다
- 외부 의존성은 최소화하고, 각 의존성은 명확한 이유가 있어야 한다
- 코드는 자체 문서화되어야 하며, 불필요한 추상화를 피한다
- 하나의 실행 파일로 배포 가능해야 한다 (별도 설치 불필요)

### IV. Test-First Development

테스트 주도 개발을 통해 품질을 보장한다.

- 게임 로직(테트로미노 회전, 충돌 감지, 점수 계산 등)은 단위 테스트로 검증해야 한다
- 렌더링과 게임 로직은 분리하여 로직의 독립적 테스트를 가능하게 한다
- Red-Green-Refactor 사이클: 테스트 작성 → 실패 확인 → 구현 → 통과 확인 → 리팩토링
- 테스트 커버리지는 핵심 게임 로직에서 80% 이상을 유지한다

### V. Player Experience Focus

플레이어 경험을 중심으로 모든 결정을 내린다.

- 입력 반응성: 키 입력에서 화면 반영까지 16ms 이내 목표
- 시각적 피드백: 라인 클리어, 레벨 업 등 주요 이벤트는 명확한 시각/청각 피드백 제공
- 접근성: 키 설정 변경 가능, 색맹 친화적 색상 옵션 고려
- 일시정지, 재시작, 게임오버 처리가 직관적이어야 한다

## Technical Constraints

### 기술 스택 요구사항

- **언어**: 크로스 플랫폼 컴파일을 지원하는 언어 사용 (예: Rust, C++, Go, 또는 Python + Pygame/웹 기술)
- **렌더링**: SDL2, Raylib, 또는 브라우저 기반(Electron/Tauri)과 같은 크로스 플랫폼 솔루션
- **빌드**: 단일 명령으로 두 플랫폼용 빌드 가능해야 함
- **배포**: 각 플랫폼에 맞는 실행 파일 또는 패키지 생성

### 성능 요구사항

- **프레임률**: 60fps 안정적 유지
- **입력 지연**: 16ms 미만
- **메모리**: 100MB 미만
- **시작 시간**: 2초 미만

## Development Workflow

### 브랜치 전략

- `main`: 안정적인 릴리스 버전
- `develop`: 개발 통합 브랜치
- `feature/*`: 기능별 브랜치

### 코드 리뷰 요구사항

- 모든 변경은 크로스 플랫폼 호환성 검토를 포함해야 한다
- 게임 로직 변경 시 테스트 추가/수정이 필수이다
- 성능에 영향을 주는 변경은 두 플랫폼에서 프로파일링 결과를 첨부한다

### 릴리스 체크리스트

- [ ] macOS에서 전체 테스트 통과
- [ ] Windows에서 전체 테스트 통과
- [ ] 두 플랫폼에서 수동 플레이 테스트 완료
- [ ] 성능 목표 달성 확인 (60fps, 입력 지연 16ms 미만)

## Governance

이 Constitution은 프로젝트의 모든 개발 활동보다 우선한다.

### 수정 절차

1. 수정 제안은 문서화되어야 한다
2. 기존 기능에 대한 영향 분석이 필요하다
3. 수정 시 CONSTITUTION_VERSION을 업데이트한다:
   - MAJOR: 원칙 제거 또는 근본적 변경
   - MINOR: 새 원칙 추가 또는 기존 원칙 확장
   - PATCH: 명확화, 오타 수정, 비의미적 개선

### 준수 검증

- 모든 PR은 Constitution 원칙 준수 여부를 검토한다
- 복잡성 추가 시 해당 원칙(특히 III. Simplicity)에 대한 정당화가 필요하다
- 크로스 플랫폼 요구사항 위반은 차단 사유이다

**Version**: 1.0.0 | **Ratified**: 2025-12-28 | **Last Amended**: 2025-12-28
