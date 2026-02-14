---
description: Multi-Agent Debate 기반 코드 리뷰 프로세스
---

# 코드 리뷰 워크플로우

이 워크플로우는 Critic Agent가 코드를 리뷰할 때 사용하는 프로세스입니다.

## Phase 1: 리뷰 준비

### Step 1: 리뷰 범위 확인
어떤 파일/기능을 리뷰할 것인지 명확히 합니다.

**확인 사항:**
- 변경된 파일 목록
- 관련 요구사항(PRD, User Story)
- 기술 설계 문서

### Step 2: 컨텍스트 파악
변경 사항의 배경과 목적을 이해합니다.

## Phase 2: 자동화된 검사

### Step 3: 린트 검사
// turbo
```bash
npm run lint
```

### Step 4: 타입 검사
// turbo
```bash
npx tsc --noEmit
```

### Step 5: 테스트 실행
// turbo
```bash
npm run test
```

## Phase 3: 코드 리뷰 (Critic Agent)

### Step 6: 기능성 검토

**체크리스트:**
- [ ] 요구사항을 정확히 구현했는가?
- [ ] 엣지 케이스를 처리했는가?
- [ ] 에러 처리가 적절한가?

**예시:**
```markdown
### 🔴 Critical: 에러 처리 누락

**[코드 위치]:** `src/lib/parser.ts:45`

\```typescript
// ❌ 현재 코드
const data = await fetchData(url);
return data.result;

// ✅ 제안
try {
  const data = await fetchData(url);
  return data.result;
} catch (error) {
  console.error('[fetchData] 오류:', error);
  throw new Error('데이터를 가져오는데 실패했습니다.');
}
\```
```

### Step 7: 코드 품질 검토

**체크리스트:**
- [ ] 변수/함수 이름이 명확한가?
- [ ] 중복 코드는 없는가?
- [ ] 함수가 단일 책임 원칙을 따르는가?
- [ ] 매직 넘버/문자열이 상수로 정의되었는가?

**예시:**
```markdown
### ⚠️ Major: 매직 넘버 사용

**[코드 위치]:** `src/components/PDFViewer.tsx:78`

\```typescript
// ❌ 현재 코드
if (fileSize > 10485760) {
  throw new Error('파일이 너무 큽니다.');
}

// ✅ 제안
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

if (fileSize > MAX_FILE_SIZE) {
  throw new Error(`파일 크기는 ${MAX_FILE_SIZE / (1024 * 1024)}MB를 초과할 수 없습니다.`);
}
\```
```

### Step 8: 성능 검토

**체크리스트:**
- [ ] 불필요한 반복문은 없는가?
- [ ] 리소스 누수(메모리, 파일 핸들)는 없는가?
- [ ] 비효율적인 알고리즘은 없는가?

**예시:**
```markdown
### ⚠️ Major: O(n²) 복잡도

**[코드 위치]:** `src/lib/utils.ts:123`

\```typescript
// ❌ 현재 코드: O(n²)
function findDuplicates(items: Item[]): Item[] {
  const duplicates: Item[] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (items[i].id === items[j].id) {
        duplicates.push(items[i]);
      }
    }
  }
  return duplicates;
}

// ✅ 제안: O(n)
function findDuplicates(items: Item[]): Item[] {
  const seen = new Set<string>();
  const duplicates: Item[] = [];
  
  for (const item of items) {
    if (seen.has(item.id)) {
      duplicates.push(item);
    } else {
      seen.add(item.id);
    }
  }
  
  return duplicates;
}
\```
```

### Step 9: 보안 검토

**체크리스트:**
- [ ] SQL Injection 방지가 되어있는가?
- [ ] XSS 방지가 되어있는가?
- [ ] 민감한 정보가 하드코딩되지 않았는가?
- [ ] 사용자 입력 검증이 있는가?

**예시:**
```markdown
### 🚨 Critical: SQL Injection 취약점

**[코드 위치]:** `src/pages/api/users.ts:34`

\```typescript
// ❌ 현재 코드: SQL Injection 위험
const query = `SELECT * FROM users WHERE id = ${userId}`;
const result = await db.query(query);

// ✅ 제안: Prepared Statement 사용
const query = 'SELECT * FROM users WHERE id = $1';
const result = await db.query(query, [userId]);
\```
```

### Step 10: 리뷰 문서 작성

`code_review_[날짜].md` 파일을 생성합니다.

**구조:**
```markdown
# Code Review: [기능명]

## Summary
- 리뷰 날짜: YYYY-MM-DD
- 리뷰 대상: [파일/컴포넌트 목록]
- 전체 평가: ⭐⭐⭐⭐☆ (4/5)

## 🚨 Critical Issues (반드시 수정)
1. [이슈]

## ⚠️ Major Concerns (권장 수정)
2. [이슈]

## 💡 Suggestions (개선 제안)
3. [이슈]

## ✅ Good Practices (잘한 점)
- [칭찬]

## Overall Assessment
[종합 의견]
```

## Phase 4: Multi-Agent Debate

### Step 11: Coder의 반박
Coder Agent가 리뷰 의견에 대해 반박합니다.

**예시:**
```markdown
## Coder의 반박

### Issue #2에 대하여
**Critic의 지적:** O(n²) 복잡도로 성능 문제 가능성

**반박:**
현재 items 배열의 최대 크기는 10개입니다 (페이지당 텍스트 아이템 제한).
O(n²)이어도 실제 성능에는 문제가 없습니다.

**하지만:**
확장성을 고려하면 Critic의 제안이 더 나은 것은 인정합니다.
향후 제한이 늘어날 수 있으므로 수정하겠습니다.
```

### Step 12: 합의 도출
Chief PM이 양측 의견을 듣고 최종 결정을 내립니다.

**결정 기준:**
- Critical 이슈는 무조건 수정
- Major 이슈는 합리적 이유가 없으면 수정
- Suggestion은 시간이 허락하면 수정

## Phase 5: 수정 및 재검토

### Step 13: 코드 수정
Coder Agent가 합의된 사항을 반영하여 코드를 수정합니다.

### Step 14: 수정 확인
// turbo
```bash
npm run lint
npm run test
```

### Step 15: 재리뷰
Critical 이슈가 수정되었는지 확인합니다.

## Phase 6: 승인

### Step 16: 최종 승인
모든 이슈가 해결되면 Critic Agent가 승인합니다.

```markdown
## ✅ Code Review Approved

모든 Critical 및 Major 이슈가 해결되었습니다.
코드 품질이 프로젝트 기준을 충족합니다.

**Approved by:** Critic Agent
**Date:** 2026-02-14
```

## 리뷰 우선순위 가이드

### 🚨 Critical (치명적)
- 보안 취약점
- 데이터 손실 가능성
- 심각한 성능 문제
- 기능 동작 불가

**Action:** 반드시 수정 후 머지

### ⚠️ Major (중요)
- 코드 품질 저하
- 유지보수성 문제
- 중간 수준 성능 문제
- 테스트 부족

**Action:** 대부분 수정 권장

### 💡 Minor / Suggestion (사소 / 제안)
- 네이밍 개선
- 주석 추가
- 리팩토링 제안

**Action:** 시간이 허락하면 수정

## Best Practices

### 1. 건설적 피드백
- **나쁜 예:** "이 코드는 엉망입니다."
- **좋은 예:** "이 부분은 X 방식으로 개선하면 더 읽기 쉬워질 것 같습니다."

### 2. 구체적 예시 제공
모든 지적에는 개선된 코드 예시를 포함하세요.

### 3. 칭찬도 함께
잘된 부분도 언급하여 균형 잡힌 리뷰를 제공하세요.

### 4. 우선순위 명확히
모든 것을 Critical로 표시하지 마세요.

## Success Criteria

- ✅ 모든 Critical 이슈 해결
- ✅ 80% 이상의 Major 이슈 해결
- ✅ 자동화된 검사(lint, test) 통과
- ✅ 코드 리뷰 문서 작성 완료
- ✅ Critic Agent 승인

## Example Timeline

```
10:00 - 리뷰 시작
10:30 - 자동화된 검사 (lint, test)
11:00 - 코드 리뷰 문서 작성
11:30 - Coder에게 피드백 전달
14:00 - Coder 수정 완료
14:30 - 재검토 및 승인
```
