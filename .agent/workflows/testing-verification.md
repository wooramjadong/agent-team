---
description: 브라우저 도구를 활용한 실제 검증 프로세스
---

# 테스트 및 검증 워크플로우

이 워크플로우는 구현된 기능을 브라우저에서 실제로 테스트하고 검증하는 프로세스입니다.

## Phase 1: 자동화된 테스트

### Step 1: 유닛 테스트
// turbo
```bash
npm run test
```

**확인 사항:**
- [ ] 모든 테스트 통과
- [ ] 테스트 커버리지 80% 이상
- [ ] 새로운 기능에 대한 테스트 추가됨

### Step 2: 타입 검사
// turbo
```bash
npx tsc --noEmit
```

**확인 사항:**
- [ ] 타입 에러 없음
- [ ] strict mode 통과

### Step 3: 린트 검사
// turbo
```bash
npm run lint
```

**확인 사항:**
- [ ] ESLint 경고 없음
- [ ] 코딩 컨벤션 준수

## Phase 2: 개발 서버 테스트

### Step 4: 개발 서버 시작
// turbo
```bash
npm run dev
```

### Step 5: 브라우저에서 기본 동작 확인
브라우저를 열고 다음을 확인합니다:

**페이지 로딩:**
- [ ] 페이지가 정상적으로 로드됨
- [ ] 콘솔 에러 없음
- [ ] 리소스 로딩 완료 (이미지, 폰트 등)

**UI 렌더링:**
- [ ] 모든 컴포넌트가 올바르게 표시됨
- [ ] 레이아웃이 깨지지 않음
- [ ] 텍스트가 잘리지 않음

## Phase 3: 기능 테스트 (브라우저 도구 사용)

### Step 6: 주요 사용자 플로우 테스트

**예: PDF 편집기 플로우**

#### 1. PDF 업로드
```markdown
**Test Case:** PDF 파일 업로드

**Steps:**
1. 브라우저를 열고 http://localhost:3000 접속
2. "PDF 업로드" 버튼 클릭
3. 샘플 PDF 파일 선택 (예: test-document.pdf)

**Expected Result:**
- [ ] 업로드 진행 상태 표시
- [ ] 업로드 완료 후 편집 화면으로 전환
- [ ] PDF 페이지가 올바르게 렌더링됨

**Screenshot:**
![PDF 업로드 성공](./screenshots/upload-success.png)
```

#### 2. 텍스트 편집
```markdown
**Test Case:** 텍스트 수정

**Steps:**
1. PDF 페이지에서 텍스트 요소 클릭
2. 편집 패널에서 "새로운 텍스트" 입력
3. "적용" 버튼 클릭

**Expected Result:**
- [ ] 텍스트가 즉시 업데이트됨
- [ ] 미리보기에 변경사항 반영
- [ ] 에러 없음

**Screenshot:**
![텍스트 편집](./screenshots/text-edit.png)
```

#### 3. PDF 생성 및 다운로드
```markdown
**Test Case:** 수정된 PDF 다운로드

**Steps:**
1. "PDF 생성" 버튼 클릭
2. 생성 완료 대기
3. "다운로드" 버튼 클릭

**Expected Result:**
- [ ] PDF 생성 진행 상태 표시
- [ ] 생성 완료 후 다운로드 시작
- [ ] 다운로드된 PDF에 변경사항 반영

**Video:**
[PDF 생성 및 다운로드 영상](./videos/pdf-generation.webm)
```

### Step 7: 엣지 케이스 테스트

#### 빈 입력
```markdown
**Test Case:** 빈 값 입력

**Steps:**
1. 텍스트 필드를 비움
2. "적용" 버튼 클릭

**Expected Result:**
- [ ] 적절한 에러 메시지 표시
- [ ] 시스템이 크래시하지 않음
```

#### 최대 크기 초과
```markdown
**Test Case:** 10MB 이상 파일 업로드

**Steps:**
1. 12MB 크기의 PDF 업로드 시도

**Expected Result:**
- [ ] "파일 크기는 10MB를 초과할 수 없습니다" 메시지 표시
- [ ] 업로드가 차단됨
```

#### 네트워크 오류
```markdown
**Test Case:** 네트워크 연결 끊김

**Steps:**
1. 개발자 도구에서 네트워크를 Offline으로 설정
2. PDF 업로드 시도

**Expected Result:**
- [ ] "네트워크 연결을 확인해주세요" 메시지 표시
- [ ] 재시도 버튼 제공
```

## Phase 4: 반응형 테스트

### Step 8: 모바일 반응형 확인

브라우저 개발자 도구를 사용하여 다양한 디바이스 크기를 테스트합니다.

**테스트 디바이스:**
- [ ] iPhone SE (375px)
- [ ] iPhone 12 Pro (390px)
- [ ] iPad (768px)
- [ ] Desktop (1440px)

**확인 사항:**
- [ ] 레이아웃이 화면 크기에 맞게 조정됨
- [ ] 텍스트가 읽기 쉬움
- [ ] 버튼이 터치하기 쉬운 크기 (최소 44x44px)
- [ ] 가로 스크롤이 발생하지 않음

**Screenshot:**
![모바일 뷰](./screenshots/mobile-view.png)

## Phase 5: 성능 테스트

### Step 9: 성능 측정

브라우저 개발자 도구의 Performance 탭을 사용합니다.

**측정 지표:**
- [ ] First Contentful Paint (FCP) < 1.8초
- [ ] Largest Contentful Paint (LCP) < 2.5초
- [ ] Total Blocking Time (TBT) < 200ms
- [ ] Cumulative Layout Shift (CLS) < 0.1

**Lighthouse 점수:**
- [ ] Performance: 90+ 점
- [ ] Accessibility: 90+ 점
- [ ] Best Practices: 90+ 점
- [ ] SEO: 90+ 점

```bash
# Lighthouse 실행 (선택)
npx lighthouse http://localhost:3000 --view
```

### Step 10: 메모리 누수 확인

**Steps:**
1. 개발자 도구의 Memory 탭 열기
2. Heap snapshot 촬영
3. 기능 여러 번 반복 (예: PDF 업로드/삭제 10회)
4. 다시 Heap snapshot 촬영
5. 메모리 사용량 비교

**Expected Result:**
- [ ] 메모리 사용량이 크게 증가하지 않음
- [ ] GC 후 원래 수준으로 복구됨

## Phase 6: 접근성 테스트

### Step 11: 키보드 네비게이션

**키보드만으로 모든 기능 사용해보기:**
- [ ] Tab 키로 모든 요소에 접근 가능
- [ ] Enter/Space 키로 버튼 클릭 가능
- [ ] Esc 키로 모달 닫기 가능
- [ ] 포커스 인디케이터가 명확함

### Step 12: 스크린 리더 호환성

**확인 사항:**
- [ ] 모든 이미지에 alt 속성
- [ ] ARIA 레이블이 적절히 사용됨
- [ ] 의미 있는 제목 구조 (h1, h2, h3)

## Phase 7: 브라우저 호환성

### Step 13: 크로스 브라우저 테스트

**테스트 브라우저:**
- [ ] Chrome (최신 버전)
- [ ] Firefox (최신 버전)
- [ ] Safari (최신 버전)
- [ ] Edge (최신 버전)

**확인 사항:**
- [ ] 모든 브라우저에서 정상 작동
- [ ] UI가 일관되게 표시됨
- [ ] 브라우저별 버그 없음

## Phase 8: Walkthrough 작성

### Step 14: 검증 결과 문서화

`walkthrough.md`를 작성하여 모든 테스트 결과를 기록합니다.

**구조:**
```markdown
# [기능명] Walkthrough

## 구현 내용
- 기능 1: [설명]
- 기능 2: [설명]

## 테스트 결과

### 자동화된 테스트
- ✅ 유닛 테스트: 모두 통과 (커버리지 85%)
- ✅ 타입 검사: 에러 없음
- ✅ 린트: 경고 없음

### 기능 테스트
- ✅ PDF 업로드: 정상 작동
- ✅ 텍스트 편집: 정상 작동
- ✅ PDF 생성: 정상 작동

### 성능 테스트
- ✅ LCP: 1.2초
- ✅ Lighthouse: 95점

### 접근성 테스트
- ✅ 키보드 네비게이션: 가능
- ✅ 스크린 리더: 호환

## 스크린샷

![홈 화면](./screenshots/home.png)
![편집 화면](./screenshots/editor.png)

## 데모 영상

![PDF 편집 플로우](./videos/edit-flow.webm)

## 알려진 이슈
없음

## 다음 단계
- [ ] 사용자 피드백 수집
- [ ] 추가 최적화 고려
```

### Step 15: 스크린샷 및 영상 첨부

브라우저 도구를 사용하여:
- 주요 화면 스크린샷 촬영
- 사용자 플로우 영상 녹화 (WebM 형식)

## Phase 9: 최종 승인

### Step 16: Chief PM에게 보고

`notify_user`를 사용하여 검증 완료를 보고합니다.

```markdown
## ✅ 테스트 및 검증 완료

### Summary
- 모든 자동화된 테스트 통과
- 브라우저 기능 테스트 완료
- 성능 기준 충족
- 접근성 기준 충족

### Artifacts
- walkthrough.md
- screenshots/
- videos/

### 검토 요청
브라우저를 열어 실제로 확인해보시고 승인 부탁드립니다.
```

## Success Criteria

- ✅ 모든 자동화된 테스트 통과
- ✅ 주요 사용자 플로우 테스트 완료
- ✅ 엣지 케이스 테스트 완료
- ✅ 반응형 디자인 확인
- ✅ 성능 기준 충족
- ✅ 접근성 기준 충족
- ✅ 브라우저 호환성 확인
- ✅ Walkthrough 문서 작성 완료
- ✅ 스크린샷/영상 첨부
- ✅ Chief PM 승인

## Best Practices

1. **조기 테스트:** 개발 중에도 자주 브라우저에서 확인
2. **실제 데이터:** 테스트용 샘플 데이터 사용
3. **다양한 시나리오:** 정상, 엣지, 에러 케이스 모두 테스트
4. **문서화:** 모든 테스트는 스크린샷/영상으로 증명
5. **사용자 관점:** 실제 사용자처럼 테스트
