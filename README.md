# 누가 한 말일까? (Who Said It?)

같은 질문에 AI 6곳이 실제로 한 대답을 보여 주고, **어느 AI가 한 말인지** 맞히는 게임입니다.
브랜드 순위를 맞히는 게 아니라 AI의 **말투와 답하는 방식**을 맞힙니다.

- 데이터 출처: [GenRank.com](https://www.genrank.com/ko-kr) — 사람들이 AI에게 묻는 질문을 주요 AI 서비스에 매주 묻고 답변 원문을 공개합니다.
- GenRank.com 공모전 2027 개발 트랙 참가작

## 어떻게 노나요
1. 난이도를 고릅니다: 쉬움(보기 2개) · 보통(3개) · 어려움(6개, 서식을 지워 말투만 남김)
2. 실제 질문(예: "건조한 피부에 좋은 바디케어 제품은?")과 AI 답변 한 단락을 읽고, ChatGPT · Claude · Gemini · 구글 AI 개요 · 네이버 AI탭 · 네이버 AI 브리핑 중 누가 했는지 고릅니다.
3. 고르면 정답과 함께 **같은 질문에 6곳이 각각 1위로 꼽은 것**, 그 답변이 인용한 출처 수, GenRank.com의 원문 링크를 보여 줍니다.
4. 10문제가 끝나면 점수·등급, 가장 잘 알아본 AI, 점수 카드 이미지, **같은 10문제로 보내는 도전장 링크**가 나옵니다.

## GenRank.com 데이터를 어떻게 쓰나요
이 게임은 GenRank.com 데이터 없이는 성립하지 않습니다. 문제 자체가 GenRank.com이 측정한 AI 답변 원문입니다.

| API (v2) | 쓰는 곳 |
|---|---|
| `GET /runs` | 측정이 끝난 최신 주 찾기 |
| `GET /categories` | 하위 카테고리 중 브랜드가 충분한 55개 고르기 |
| `GET /categories/{key}/questions` | 카테고리별 활성 질문 3개 |
| `GET /questions/{slug}/results` | AI별 답변 원문(`response_text`), 1위 브랜드(`entities`), 인용 출처(`citations`) |

```
GenRank API ──(주 1회, 약 220건)──> scripts/fetch-week.ts ──> data/raw (저장소에 안 올림)
                                                              │
                         scripts/build-pool.ts: 걸러내기 · AI 이름 가리기 · 앞부분 자르기
                                                              ▼
                                   src/data/weeks/<주>.json (문제 모음, 공개)
                                                              ▼
                     Next.js 서버에서 시드로 10문제를 뽑아 화면에 전달 (API 키 불필요)
```

- **가리기**: 답변 속 AI·서비스 이름(ChatGPT, 클로드, 제미나이, 네이버, 구글 …)은 `■■`, 링크는 `[링크]`로 바꾸고, "저는 AI 언어 모델…" 같은 자기소개 문장은 뺍니다. 이름이 하나라도 남은 답변은 문제에서 제외합니다(`src/lib/mask.ts`, 테스트 포함).
- **출처 표시**: 모든 화면 아래 "출처: GenRank.com"과 질문마다 GenRank.com 질문 페이지 링크. 어떤 브랜드도 추천·보증하지 않는다고 밝힙니다.
- **이번 주 데이터**: 2026-12-20 주 — 질문 165개, 답변 963개, 카테고리 55개.

## 실행
```bash
npm install
npm run dev            # http://localhost:3000
npm test               # 단위 테스트 (가리기 · 문제 뽑기 · 점수 · 링크)
npm run test:e2e       # 10문제 끝까지 (휴대폰 · PC)
```

데이터를 새로 받으려면 GenRank.com에서 API 키를 받아 `.env.local`에 `GENRANK_API_KEY=grk_...`를 넣고:
```bash
npm run data:fetch                 # 최신 측정 주를 data/raw/<주>에 저장
npm run data:build -- <주>         # src/data/weeks/<주>.json 생성
```
API 키는 데이터 받는 스크립트에서만 쓰고, 배포되는 앱에는 들어가지 않습니다.

## 기술
Next.js 16 (App Router) · TypeScript · Tailwind CSS · react-markdown · next/og(점수 카드) · Vitest · Playwright · Vercel

## AI 도구를 쓴 곳
- **Claude Code (Claude)**: 공모전 요강 분석과 아이디어 후보 제안, 기획·개발 계획 정리, 코드 작성(스크립트·화면·테스트), 실제 답변을 읽으며 가리기 규칙 다듬기
- 사람이 한 일: 후보 중 이 아이디어 선택, 진행 방향과 배포 결정, 써 보고 고칠 점 판단
