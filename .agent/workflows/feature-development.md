---
description: 새 기능을 개발할 때 Planning → Architecture → Implementation → Verification 단계를 따르는 워크플로우
---

# 기능 개발 워크플로우

이 워크플로우는 기존 프로젝트에 새로운 기능을 추가할 때 사용합니다.

## Phase 1: 기능 기획

### Step 1: 기능 정의
Planning Agent가 새 기능의 요구사항을 정의합니다.

**질문 사항:**
- 이 기능의 목적은 무엇인가?
- 누가 사용하는가?
- 기존 기능과 어떻게 연결되는가?

### Step 2: User Story 작성
```markdown
**As a** [사용자 역할]
**I want** [원하는 기능]
**So that** [이유/목적]

**Acceptance Criteria:**
- [ ] 조건 1
- [ ] 조건 2
- [ ] 조건 3
```

## Phase 2: 기술 설계

### Step 3: 기존 아키텍처 분석
Architect Agent가 기존 코드 구조를 분석합니다.

### Step 4: 통합 계획 수립
새 기능을 기존 시스템에 어떻게 통합할지 계획합니다:
- 어느 파일을 수정할 것인가?
- 새로운 컴포넌트/함수가 필요한가?
- API 엔드포인트가 필요한가?
- 데이터 모델 변경이 필요한가?

### Step 5: 설계 문서 작성
`feature_[기능명].md`를 작성합니다.

## Phase 3: UI/UX 설계

### Step 6: 화면 설계
Designer Agent가 UI를 설계합니다:
- Wireframe (와이어프레임)
- Component breakdown (컴포넌트 분해)
- User flow (사용자 플로우)

### Step 7: 디자인 시스템 확인
기존 디자인 시스템의 컴포넌트를 재사용할 수 있는지 확인합니다.

## Phase 4: 구현

### Step 8: 파일 생성
Coder Agent가 필요한 파일을 생성합니다.

**예시:**
```
src/
├── components/
│   └── features/
│       └── NewFeature/
│           ├── NewFeature.tsx
│           ├── index.ts
│           └── types.ts
├── hooks/
│   └── useNewFeature.ts
└── pages/
    └── api/
        └── new-feature.ts
```

### Step 9: 단계별 구현
```markdown
- [ ] 타입 정의
- [ ] API 엔드포인트 구현
- [ ] Custom Hook 구현
- [ ] UI 컴포넌트 구현
- [ ] 페이지 통합
```

// turbo
### Step 10: 개발 서버 확인
```bash
npm run dev
```

### Step 11: 실시간 테스트
브라우저에서 변경사항을 확인하며 개발합니다.

## Phase 5: 테스트

### Step 12: 유닛 테스트 작성
```typescript
// __tests__/hooks/useNewFeature.test.ts
describe('useNewFeature', () => {
  it('초기 상태가 올바르다', () => {
    // 테스트
  });
});
```

### Step 13: 통합 테스트
브라우저 도구를 사용하여 실제 사용자 시나리오를 테스트합니다.

### Step 14: 엣지 케이스 테스트
- 빈 값 입력
- 최대 크기 초과
- 네트워크 오류
- 동시 요청

## Phase 6: 코드 리뷰

### Step 15: Critic Agent 리뷰
Critic Agent에게 코드 리뷰를 요청합니다.

**검토 항목:**
- [ ] 기능성: 요구사항을 충족하는가?
- [ ] 코드 품질: 읽기 쉽고 유지보수하기 쉬운가?
- [ ] 성능: 병목 지점은 없는가?
- [ ] 보안: 취약점은 없는가?
- [ ] 테스트: 테스트 커버리지가 충분한가?

### Step 16: 피드백 반영
Critic Agent의 피드백을 바탕으로 코드를 개선합니다.

## Phase 7: 검증 및 배포

### Step 17: 최종 브라우저 테스트
실제 브라우저에서 전체 플로우를 테스트합니다.

### Step 18: Walkthrough 작성
`walkthrough.md`에 다음을 포함합니다:
- 구현한 기능 설명
- 스크린샷/영상
- 테스트 결과

### Step 19: 사용자에게 보고
`notify_user`를 사용하여 완료 보고 및 검증을 요청합니다.

## Example: "텍스트 검색 기능 추가"

### 1. 기획
```markdown
**User Story:**
As a PDF 편집자
I want PDF 내에서 특정 텍스트를 검색
So that 빠르게 원하는 부분을 찾을 수 있다

**Acceptance Criteria:**
- [ ] 검색어 입력 시 일치하는 텍스트가 하이라이트됨
- [ ] 다음/이전 검색 결과로 이동 가능
- [ ] 검색 결과 개수가 표시됨
```

### 2. 설계
```markdown
**필요한 컴포넌트:**
- SearchBar (검색 입력)
- SearchResults (결과 표시)
- TextHighlight (하이라이트)

**API:**
- GET /api/search?q={query}&documentId={id}
```

### 3. 구현
```typescript
// hooks/useTextSearch.ts
export function useTextSearch(pages: PDFPage[]) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  
  const search = useCallback((q: string) => {
    // 구현
  }, [pages]);
  
  return { query, setQuery, results, search };
}
```

### 4. 테스트
- ✅ 검색 동작 확인
- ✅ 하이라이트 표시 확인
- ✅ 결과 개수 표시 확인

## Success Criteria

- ✅ User Story의 모든 Acceptance Criteria 충족
- ✅ 유닛 테스트 통과
- ✅ 코드 리뷰 통과
- ✅ 브라우저 테스트 통과
- ✅ Walkthrough 문서 작성 완료
- ✅ 사용자 승인

## Tips

- **작은 단위로 나누기:** 큰 기능은 여러 작은 PR로 분할
- **자주 커밋:** 작은 변경 단위로 커밋
- **피드백 빠르게:** Critic Agent를 일찍 투입
- **브라우저 확인:** 코드 작성 중에도 자주 확인
