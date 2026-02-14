# AI PDF Editor

PDF를 이미지와 텍스트로 분리하여 수정할 수 있는 AI 기반 웹 애플리케이션입니다.

## 주요 기능

✨ **수동 편집 모드**
- 텍스트 직접 수정
- 이미지 필터 및 교체
- 실시간 미리보기

🤖 **AI 자동 모드**
- AI가 개선 제안 생성
- 문법 및 표현 개선
- 이미지 품질 향상

🎯 **AI Agent 시스템**
- PDFParserAgent: PDF 분해
- TextEditorAgent: 텍스트 편집
- ImageEditorAgent: 이미지 편집
- AIAssistantAgent: AI 제안
- MergerAgent: PDF 재생성

## 기술 스택

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **PDF 처리**: pdf-lib, pdfjs-dist
- **AI Agent**: 커스텀 Agent 시스템

## 시작하기

### 1. 의존성 설치

\`\`\`bash
npm install
\`\`\`

### 2. 개발 서버 실행

\`\`\`bash
npm run dev
\`\`\`

### 3. 브라우저에서 열기

[http://localhost:3000](http://localhost:3000)

## 사용 방법

1. **PDF 업로드**: PDF 파일을 드래그 앤 드롭 또는 클릭하여 선택
2. **모드 선택**: 수동 편집 또는 AI 자동 모드 선택
3. **편집**: 텍스트/이미지 수정
4. **PDF 생성**: 최종 PDF 다운로드

## 프로젝트 구조

\`\`\`
src/
├── lib/
│   └── agents/          # AI Agent 시스템
├── components/          # React 컴포넌트
│   ├── PDFUploader.tsx
│   └── PDFEditor.tsx
├── pages/
│   ├── api/            # API Routes
│   │   ├── upload.ts
│   │   ├── parse.ts
│   │   ├── getPDF.ts
│   │   └── generate.ts
│   ├── index.tsx
│   └── _app.tsx
└── styles/
    └── globals.css
\`\`\`

## AI Agent 시스템

이 프로젝트는 **Chief Project Manager 중심의 전문화된 AI 에이전트 시스템**을 사용합니다.

### Antigravity Skills 활용

프로젝트 개발 시 다음 Skill들을 활용할 수 있습니다:

#### 🎯 Chief Project Manager
```
"프로젝트 매니저 스킬을 사용해서 새 기능을 기획해줘"
```

전체 프로젝트를 관리하고 전문가 에이전트 팀을 조직합니다.

#### 📋 전문가 에이전트 팀

1. **Planning Agent** - 요구사항 분석 및 PRD 작성
2. **Architect Agent** - 기술 스택 선정 및 아키텍처 설계
3. **Critic Agent** - Multi-Agent Debate 방식 코드 리뷰
4. **Designer Agent** - UI/UX 설계 및 디자인 시스템
5. **Coder Agent** - 고품질 코드 작성 및 테스트

#### 🔄 워크플로우

- `/start-project` - 새 프로젝트 시작
- `/feature-development` - 기능 개발
- `/code-review` - 코드 리뷰
- `/testing-verification` - 테스트 및 검증

### Skill 파일 위치

모든 Skill과 워크플로우는 `.agent/` 디렉토리에 있습니다:

```
.agent/
├── skills/
│   ├── chief-project-manager/
│   ├── planning-agent/
│   ├── architect-agent/
│   ├── critic-agent/
│   ├── designer-agent/
│   └── coder-agent/
└── workflows/
    ├── start-project.md
    ├── feature-development.md
    ├── code-review.md
    └── testing-verification.md
```

### 기존 Agent 시스템

PDF 편집 애플리케이션의 런타임 Agent 시스템은 `src/lib/agents/`에 있습니다.
자세한 내용은 [AGENTS_SYSTEM.md](./AGENTS_SYSTEM.md)를 참조하세요.

## 라이선스

MIT
