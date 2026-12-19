# agent-marketing

**브랜드 정보만 입력하면, 명령 한 줄로 리서치부터 독립 검수까지 끝내는 마케팅 에이전트 팀** — Claude Code 플러그인

> A Claude Code plugin that sets up a marketing agent team (editor + researcher, visual builder, reviewer) for your brand and produces a presentation deck, Instagram card news, a newsletter, and YouTube thumbnails from one command. Korean-first.

```text
/agent-marketing:all 우리 서비스 소개
  ├─ 리서치      researcher ×2 (병렬, 무료 공개 자료)
  ├─ 브리프      핵심 메시지 1문장을 전 형식이 공유
  ├─ 원고        편집장(메인 세션) · 저장마다 브랜드 규칙 자동 검사(훅)
  ├─ 빌드·QA     visual-builder (렌더를 눈으로 보며 레이아웃만 수정)
  ├─ 검수        reviewer (읽기 전용 · 사실·브랜드·법 리스크 판정 + 품질 점수)
  └─ 보고·커밋   사람은 결과를 보고 게시만 승인
→ outputs/<날짜>_campaign_<슬러그>/ deck · cardnews · newsletter · thumbnail
```

![가상 브랜드 '그린노트'의 brand.json으로 렌더한 카드뉴스·발표자료 표지·유튜브 썸네일](docs/images/showcase.jpg)

<sub>가상 브랜드 '그린노트'의 `brand.json`(색·로고)만 바꿔 같은 예시 원고를 렌더한 결과예요. 원고는 실행할 때마다 편집장이 주제에 맞게 새로 써요.</sub>

## 왜 이렇게 만들었나
- **편집장 1 + 전문가 3**: 단계마다 에이전트를 두면 맥락을 다시 모으는 비용이 커요. 조사(긴 웹 결과), 렌더 반복(긴 로그), 독립 검수(만든 사람과 다른 눈)처럼 **격리가 이득인 일만** 서브에이전트로 나눴어요.
- **검수자는 읽기 전용**: 고쳐서 통과시킬 수 없어요. 실제 파일럿에서 경쟁 서비스 실명, 근거 없는 수량 표현, 원고와 이미지 글자 불일치를 잡았어요.
- **반드시 지킬 것은 훅으로**: 금지어·잘못된 브랜드 표기·UTM 없는 링크는 저장 순간 막아요.
- **검수 기준은 한 파일**(`_context/qa-checklist.md`): 검수자·빌더·훅이 같은 기준을 써요.

## 설치

```text
/plugin marketplace add charlieoppa86/agent-marketing
/plugin install agent-marketing@agent-marketing
```
또는 셸에서 `claude plugin marketplace add charlieoppa86/agent-marketing && claude plugin install agent-marketing@agent-marketing`

### 요구사항
| 필요 | 용도 | 비고 |
|---|---|---|
| Claude Code | 실행 | |
| Node.js · Python 3 | 빌드 도구 | `scripts/setup.sh`가 플러그인 데이터 폴더에 의존성 설치 (첫 실행 시 자동 안내) |
| Google Chrome / Chromium | 카드뉴스·썸네일 렌더, 사이트 캡처 | 다른 경로면 `CHROME_PATH` |
| [Anthropic pptx 스킬](https://github.com/anthropics/skills) | 발표자료 | `claude plugin marketplace add anthropics/skills` → `claude plugin install document-skills@anthropic-agent-skills` |
| PowerPoint(macOS) 또는 LibreOffice | 발표자료 PDF | 없으면 PPTX만 |
| 브랜드 서체 | 렌더 | 예: Pretendard `brew install --cask font-pretendard` |
| (선택) 이미지 생성 MCP | 사진·오브제 배경 | 예: Higgsfield. 실행당 자동 허용 한도를 CLAUDE.md에 정해요 |

## 30초 시작

```text
mkdir my-brand-marketing && cd my-brand-marketing && claude
/agent-marketing:init          # 입력 시트(공식 표기·URL·한 줄 설명·언어)만 답하면 세팅
/agent-marketing:all 서비스 소개   # 첫 캠페인 세트
```

| 명령 | 하는 일 |
|---|---|
| `/agent-marketing:init` | 입력 시트 + 사이트 분석 → `_context/`(brand.json·브랜드·디자인·비즈니스·검수 기준), `CLAUDE.md`, `_templates/`, 화면 캡처, 검증, 파일럿, 첫 커밋 |
| `/agent-marketing:all <주제>` | 발표자료·카드뉴스·뉴스레터·유튜브 썸네일 세트 |
| `/agent-marketing:make <deck\|cardnews\|newsletter\|thumbnail> <주제>` | 형식 하나 (`--no-research`로 리서치 생략) |
| `/agent-marketing:capture` | 브랜드 사이트 공개 페이지를 데스크톱·모바일로 캡처 |

## 구성

```text
agents/      researcher · visual-builder · reviewer (agent-marketing:<이름>)
skills/      init · make · all · capture
hooks/       brand-lint (PostToolUse — agent-marketing 프로젝트에서만 동작)
scripts/     brand.js · brand-lint.py · setup.sh · capture-site.js · contact-sheet.py
scaffolds/   deck(pptxgenjs + 한글 조판 후처리) · cardnews(다크) · cardnews-light · thumbnail
templates/   brand-input · brand.example.json · CLAUDE.template · qa-checklist · 형식 템플릿 4종
```

브랜드별 값(이름·색·서체·로고·URL)은 사용자 프로젝트의 `_context/brand.json`에서 읽어요. 스캐폴드 안의 예시 문구는 예시 브랜드(어썸me) 기준이고, 매 실행마다 편집장이 주제에 맞게 다시 써요.

## 안전장치
- 게시·발송·`git push`·한도를 넘는 유료 도구·시스템 설치는 **사람의 승인 없이 하지 않아요.**
- API 키는 `.env`에 두고(`.gitignore`), init이 Claude의 `.env` 읽기 차단 규칙을 제안해요.
- 모르는 사실은 `{{확인 필요}}`로 남기고 마지막에 물어요. 수치를 지어내지 않아요.

## 알려진 한계 (v0.1)
- 한국어 우선: 한글 줄바꿈·서체 처리, 예시 문구가 한국어예요 (`brand.json`의 `lang`으로 일부 조정).
- macOS에서 가장 많이 검증했어요. 덱 PDF는 PowerPoint(macOS) 또는 LibreOffice가 필요해요.
- 덱 스캐폴드의 12장 구성과 예시 문구는 서비스 소개서 기준이에요.
- 품질 채점표(검수 6장)는 초안이라 참고 점수로만 써요.

## 기여
이슈와 PR 환영해요. 변경 전 `claude plugin validate . --strict`를 돌려 주세요.

## 라이선스
MIT — [LICENSE](LICENSE). pptx 스킬, 서체, 이미지 생성 도구는 각자의 라이선스를 따르며 이 저장소에 포함되지 않아요.
