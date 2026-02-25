---
description: 새 프로젝트를 시작할 때 따라야 할 단계별 워크플로우
---

# 프로젝트 시작 워크플로우

이 워크플로우는 새로운 프로젝트나 주요 기능을 시작할 때 사용합니다.

## Phase 1: 요구사항 수집

### Step 1: Planning Agent 활성화
Chief PM이 Planning Agent에게 사용자 인터뷰를 지시합니다.

### Step 2: Clarifying Questions 생성
Planning Agent가 최소 5가지 질문을 생성하여 사용자에게 제시합니다:
- 기능 및 범위
- 타겟 사용자
- 디자인 선호도
- 기술 요구사항
- 제약사항

### Step 3: PRD 작성
사용자의 답변을 바탕으로 `requirements.md`와 `user_stories.md`를 작성합니다.

### Step 4: 사용자 승인
`notify_user`를 사용하여 PRD 승인을 요청합니다.

## Phase 2: 기술 설계

### Step 5: Architect Agent 활성화
Chief PM이 Architect Agent에게 설계 작업을 지시합니다.

### Step 6: 기술 스택 선정
요구사항에 맞는 기술 스택을 선정하고 정당화합니다.

### Step 7: 아키텍처 설계
시스템 아키텍처를 설계하고 Mermaid 다이어그램으로 시각화합니다.

### Step 8: Critic Agent 검토
Critic Agent가 설계안을 비판적으로 검토합니다.

### Step 9: Multi-Agent Debate
Architect와 Critic이 토론하여 설계를 개선합니다.

### Step 10: 사용자 승인
최종 설계안(`tech_spec.md`, `architecture_diagram.mermaid`)에 대한 승인을 요청합니다.

## Phase 3: 구현 준비

### Step 11: 폴더 구조 생성
Architect의 설계에 따라 필요한 폴더와 파일을 생성합니다.

### Step 12: 디자인 시스템 구축
Designer Agent가 디자인 토큰과 기본 컴포넌트를 설계합니다.

### Step 13: task.md 업데이트
구현할 기능별로 체크리스트를 작성합니다.

## Phase 4: 개발 시작

### Step 14: Coder Agent 활성화
승인된 설계를 바탕으로 코드 작성을 시작합니다.

### Step 15: 개발 서버 실행
```bash
npm install
npm run dev
```

### Step 16: 점진적 구현
작은 단위로 구현하고 지속적으로 테스트합니다.

## Success Criteria

- ✅ PRD가 작성되고 승인되었다
- ✅ 기술 설계가 작성되고 승인되었다
- ✅ 폴더 구조가 생성되었다
- ✅ 디자인 시스템이 문서화되었다
- ✅ task.md가 업데이트되었다
- ✅ 개발 환경이 준비되었다

## Next Steps

이제 `.agent/workflows/feature-development.md`를 따라 실제 기능을 구현합니다.
