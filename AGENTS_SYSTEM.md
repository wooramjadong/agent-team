# AI Agent 시스템 문서

이 문서는 PDF 처리 프로젝트의 AI Agent 시스템 아키텍처를 설명합니다.

## 두 가지 Agent 시스템

이 프로젝트는 **두 가지 독립적인 Agent 시스템**을 가지고 있습니다:

### 1. Antigravity Skills (개발 시 사용)

`.agent/skills/` 디렉토리에 위치한 **Chief Project Manager 중심의 메타 에이전트 시스템**입니다.

**목적:** Antigravity가 프로젝트를 개발할 때 사용하는 가이드라인

**구성:**
- **Chief Project Manager** - 프로젝트 총괄 관리
- **Planning Agent** - 요구사항 분석 및 기획
- **Architect Agent** - 기술 설계
- **Critic Agent** - 코드 리뷰 (Multi-Agent Debate)
- **Designer Agent** - UI/UX 설계
- **Coder Agent** - 코드 작성

**워크플로우:**
- `/start-project` - 프로젝트 시작
- `/feature-development` - 기능 개발
- `/code-review` - 코드 리뷰
- `/testing-verification` - 테스트 및 검증

자세한 내용은 각 Skill 파일 (`chief-project-manager/SKILL.md` 등)을 참조하세요.

---

### 2. 런타임 Agent 시스템 (애플리케이션 실행 시 사용)

`src/lib/agents/` 디렉토리에 위치한 **PDF 처리 전문 Agent 시스템**입니다.

**목적:** 실제 사용자가 PDF를 편집할 때 백그라운드에서 작동

**구성:** 아래 섹션 참조

---

## 런타임 Agent 시스템 개요

PDF 편집 애플리케이션은 여러 전문화된 AI Agent들이 협력하여 PDF 파일을 처리하고 수정하는 시스템입니다. 각 Agent는 특정 역할을 담당하며, `AgentCoordinator`를 통해 통신합니다.

## Agent 목록

### 1. PDFParserAgent
**역할**: PDF 파일을 페이지별로 분해하여 이미지와 텍스트로 변환

**주요 기능**:
- PDF.js를 사용하여 PDF 로드
- 각 페이지를 고해상도 이미지로 렌더링
- 텍스트 콘텐츠 추출 (위치 정보 포함)
- 이미지 요소 식별 및 추출

**입력**: PDF 바이너리 데이터
**출력**: `PDFPage[]` 배열

### 2. TextEditorAgent
**역할**: 텍스트 요소의 수정 처리

**주요 기능**:
- 텍스트 내용 변경
- 폰트 스타일 조정 (크기, 서체, 색상)
- 텍스트 위치 조정

**입력**: `EditRequest` (텍스트 수정 요청)
**출력**: 수정된 텍스트 데이터

### 3. ImageEditorAgent
**역할**: 이미지 요소의 편집 및 필터 적용

**주요 기능**:
- 이미지 필터 적용 (밝기, 대비, 색조)
- 이미지 크기 조정 및 회전
- 이미지 교체

**입력**: `EditRequest` (이미지 수정 요청)
**출력**: 수정된 이미지 데이터

### 4. AIAssistantAgent
**역할**: AI 기반 자동 개선 제안 생성

**주요 기능**:
- 텍스트 문법 검사 및 개선 제안
- 이미지 품질 분석 및 개선 제안
- 레이아웃 최적화 제안

**입력**: `PDFPage[]` 배열, 분석 모드
**출력**: `AIEditSuggestion[]` 배열

### 5. MergerAgent
**역할**: 수정된 요소들을 최종 PDF로 병합

**주요 기능**:
- pdf-lib를 사용하여 새 PDF 생성
- 수정된 텍스트와 이미지를 PDF에 삽입
- 원본 레이아웃 유지

**입력**: `PDFPage[]` 배열, 편집 목록
**출력**: PDF 바이너리 데이터

## Agent 간 통신 프로토콜

### AgentCoordinator
모든 Agent의 중앙 관리자입니다.

**역할**:
- Agent 등록 및 생명주기 관리
- 작업(Task) 라우팅
- 메시지 큐 관리
- 에러 처리

### 통신 흐름

```
사용자 요청
    ↓
AgentCoordinator.executeTask()
    ↓
적절한 Agent 선택
    ↓
Agent.processTask()
    ↓
결과 반환
```

### 메시지 타입

```typescript
interface AgentMessage {
  id: string;
  from: string;      // 발신 Agent 이름
  to: string;        // 수신 Agent 이름
  type: 'task' | 'response' | 'error';
  payload: any;      // 실제 데이터
  timestamp: number;
}
```

## 사용 예시

### PDF 파싱
```typescript
const coordinator = getAgentCoordinator();
const pages = await coordinator.executeTask({
  id: 'parse-task-1',
  type: 'parse',
  status: 'pending',
  data: { pdfBuffer },
});
```

### AI 제안 요청
```typescript
const suggestions = await coordinator.executeTask({
  id: 'ai-suggest-1',
  type: 'ai-suggest',
  status: 'pending',
  data: { pages, mode: 'all' },
});
```

### 텍스트 수정
```typescript
await coordinator.executeTask({
  id: 'edit-text-1',
  type: 'edit-text',
  status: 'pending',
  data: {
    editRequest: {
      pageNumber: 1,
      elementId: 'text-1-5',
      type: 'text',
      changes: { content: '새로운 텍스트' },
    },
  },
});
```

### PDF 생성
```typescript
const pdfBytes = await coordinator.executeTask({
  id: 'merge-1',
  type: 'merge',
  status: 'pending',
  data: { pages, edits },
});
```

## 확장 가이드

### 새로운 Agent 추가

1. **Agent 클래스 생성**
```typescript
export class MyAgent extends Agent {
  constructor() {
    super('MyAgent');
  }

  async handleMessage(message: AgentMessage): Promise<void> {
    // 메시지 처리 로직
  }

  async processTask(task: AgentTask): Promise<any> {
    // 작업 처리 로직
    return result;
  }
}
```

2. **Coordinator에 등록**
```typescript
coordinator.registerAgent('MyAgent', new MyAgent());
```

3. **작업 타입 추가**
```typescript
// types.ts에 새 작업 타입 추가
export type TaskType = 'parse' | 'edit-image' | 'edit-text' | 'merge' | 'ai-suggest' | 'my-task';
```

## 모범 사례

1. **단일 책임 원칙**: 각 Agent는 하나의 명확한 책임만 가져야 합니다
2. **비동기 처리**: 모든 Agent 작업은 비동기로 처리되어야 합니다
3. **에러 처리**: Agent는 항상 적절한 에러 처리를 포함해야 합니다
4. **상태 관리**: Agent는 상태를 유지하지 않고, 필요한 모든 데이터를 작업 요청에서 받아야 합니다
5. **로깅**: 디버깅을 위해 중요한 작업은 로그를 남겨야 합니다

## 성능 최적화

1. **병렬 처리**: 독립적인 작업은 병렬로 실행
2. **캐싱**: 반복적으로 요청되는 데이터는 캐싱
3. **스트리밍**: 대용량 데이터는 스트리밍 방식으로 처리
4. **메모리 관리**: 사용 후 즉시 메모리 해제

## 보안 고려사항

1. PDF 업로드 시 파일 타입 검증
2. 최대 파일 크기 제한 적용
3. 악성 스크립트 삽입 방지
4. 사용자 데이터 임시 저장 후 자동 삭제
