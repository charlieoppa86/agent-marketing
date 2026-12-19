---
name: init
description: 현재 폴더를 브랜드 마케팅 에이전트 팀 프로젝트로 세팅한다. 입력 시트(_input/brand-input.md)와 브랜드 사이트 분석으로 _context(brand.json·브랜드·디자인·비즈니스·검수 기준)·CLAUDE.md·_templates를 만들고, 스캐폴드 빌드와 훅을 검증한 뒤 첫 커밋까지 한다.
argument-hint: "[입력 시트 경로, 기본 _input/brand-input.md]"
disable-model-invocation: true
---

# /agent-marketing:init — 브랜드 프로젝트 자동 세팅

입력 시트: `$ARGUMENTS` (비었으면 `_input/brand-input.md`)
플러그인: `${CLAUDE_SKILL_DIR}/../..` (아래 `<플러그인>`) · 공용 도구: `${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling` (아래 `<도구>`)

**원칙**: 모르는 사실은 지어내지 말고 `{{확인 필요: …}}`로 남긴 뒤 마지막에 모아 묻는다. 게시·푸시·유료 도구·시스템 설치(서체 등)는 하지 않고 "사람이 할 일"로 보고한다. 기존 파일은 덮어쓰기 전에 확인한다.

## 0. 입력 확인
- 입력 시트가 없으면 `<플러그인>/templates/brand-input.md`를 `_input/brand-input.md`로 복사하고, **굵은 항목(공식 표기, URL, 한 줄 설명, 언어)**만 사용자에게 한 번에 묻는다. 답을 받으면 시트에 채우고 진행한다.
- 이미 세팅된 폴더(`_context/qa-checklist.md`가 있음)면 무엇을 다시 만들지 묻는다.

## 1. 골격
- `git init`(이미 있으면 생략), `.gitignore`(`.env*`, `*.pem`, `*.key`, `.claude/settings.local.json`, `CLAUDE.local.md`, `node_modules/`, `.venv/`, `outputs/**/source/html*/`, `outputs/**/source/slide-*.png`, `outputs/**/source/deck.p*`, `.DS_Store`)
- 폴더: `_context/taste/`, `_templates/`, `_assets/screens/`, `outputs/`, `docs/`

## 2. 사이트 분석
입력 시트 A·B의 URL을 열어 텍스트, CSS 변수(색·서체·radius), 로고·파비콘·OG 이미지, manifest, 약관·개인정보처리방침을 수집한다. 확인한 날짜와 URL을 기록한다.

## 3. 기준 문서 생성 (`_context/`)
- `brand.json`: `<플러그인>/templates/brand.example.json` 형식. 이름·URL·운영사·언어·서체(사이트 서체, 없으면 입력 시트)·로고(`text`/`badge`, 로고 이미지가 있으면 `_assets/logo.png`로 저장하고 `image`)·색(`bg`·`surface`·`line`·`ring`·`title`·`body`·`sub`·`mute`·`accent`·`accentLight`·`gradient` 3색 — 사이트 CSS에서, 라이트 사이트면 라이트 팔레트)·`capture.pages`. 문의 이메일(`contact`)은 입력 시트에 있을 때만.
- `brand-guidelines.md`: 한 줄 정의, 네이밍(공식·금지 표기), 로고, 성격, 보이스&톤(사이트 문체 근거), 핵심 메시지 체계, Do/Don't
- `design-style-guide.md`: 원칙, 색, 서체, 형태·간격, 마케팅 소재 규칙, 채널 사이즈(인스타그램 1080×1350, 유튜브 1280×720, OG 1200×630 등)
- `business-context.md`: 서비스 개요, 해결하는 문제, 제품 구성(확인된 기능 목록), 타깃(없으면 [추정]), 퍼널, 경쟁 **유형**, 신뢰·규제 체크포인트, 8장 [미확인] 항목
- **모든 문장에 [확인]/[추정]/[미확인]**, 문서 머리에 출처 URL과 날짜. 고객 수·성과 수치는 지어내지 않는다.

## 4. 검수 기준 (`_context/qa-checklist.md`)
`<플러그인>/templates/qa-checklist.md`를 복사하고 `{{ }}`를 채운다: C-F1 확인된 기능 목록, C-F3 예시·데모 가상 인물, C-B1 공식 표기, C-B3 브랜드 구어(없으면 항목 삭제), C-B5, C-L1 제휴 오해 대상(없으면 삭제), C-L6 방침의 핵심 고지, F-CN4 해시태그, 5장 YAML(`forbidden_words`에 입력 시트 E의 금지 표현, `forbidden_spellings`에 틀리기 쉬운 표기, `max_count`, `link_requires_utm`에 브랜드 도메인). 남은 `{{ }}`가 없게 한다. `_context/taste/README.md`에 취향 기준집 틀을 만든다.

## 5. CLAUDE.md · 템플릿 · 권한
- `<플러그인>/templates/CLAUDE.template.md`를 `CLAUDE.md`로 만들고 `{{ }}`를 입력 시트 값으로 채운다 (리서치 범위, 이미지 생성 도구와 자동 허용 한도, 카드뉴스 기본 스타일). 200줄 이하.
- 형식 템플릿 4종(`<플러그인>/templates/{presentation,card_news,newsletter,youtube_thumbnail}.md`)을 `_templates/`로 복사하고 예시 문구를 새 브랜드로 고친다. 입력 시트 F의 레퍼런스 이미지가 있으면 `_templates/`로 옮기고 치환표(레퍼런스 색 → 브랜드 색)를 적는다.
- `<플러그인>/templates/rules/content-qa.md`를 `.claude/rules/content-qa.md`로 복사한다 (검수 기준을 콘텐츠 작업 때만 불러오는 경로 한정 규칙). `<플러그인>/templates/ideas.md`를 `_templates/ideas.md`로 복사한다.
- `.claude/settings.json`에 `.env` 보호 규칙(`permissions.deny`: `Read(./.env)`, `Read(./.env.*)`, `Edit(./.env*)`, `Write(./.env*)`)을 넣을지 사용자에게 제안한다 (이미 있으면 유지).

## 6. 도구와 화면
- `<도구>/node_modules`가 없으면 `bash <플러그인>/scripts/setup.sh`. 서체가 없으면 설치 명령을 "사람이 할 일"에 적는다.
- `/agent-marketing:capture` 절차로 실제 화면을 찍는다 (`_assets/screens/` + README).

## 7. 검증 (모두 통과해야 다음 단계)
| 검사 | 방법 | 통과 조건 |
|---|---|---|
| 기준 문서 | `_context/*.md` 훑기 | [확인]에 출처, 지어낸 수치 0 |
| 체크리스트 | 5장 YAML 파싱 | 파싱 성공, 남은 `{{ }}` 0 |
| 스캐폴드 | 임시 폴더에 `thumbnail`·`cardnews` 스캐폴드와 `brand.js`를 복사해 `NODE_PATH=<도구>/node_modules node build.js` | PNG 생성, 이전 예시 브랜드의 색이 남지 않음(브랜드 색 확인) |
| 덱 (pptx 스킬이 있을 때) | 임시 폴더에서 `SKIP_PDF=1 bash render.sh test` | validate 통과 |
| 훅 | `outputs/_hooktest/copy.md`에 금지 표기를 넣어 저장 | 저장이 막힘 → 파일 삭제 |

## 8. 파일럿
`/agent-marketing:make thumbnail {브랜드} 소개` 절차를 한 번 실행한다. 검수가 조건부 통과 이상이면 성공.

## 9. 기록·커밋·보고
- `docs/workstatus.md`: 한눈에 보기, 구조, 세팅 과정(이 절차와 결과), 사람이 정할 것, 작업 로그
- 로컬 첫 커밋 (푸시는 하지 않는다)
- 사용자 보고: 만든 파일, 검증 결과, 파일럿 결과, `{{확인 필요}}` 목록, **사람이 정할 것**(분기 목표·주력 타깃, 채널·계정·발신자 정보, 이미지 생성 한도, 카드뉴스 기본 스타일, 취향 기준집, 품질 통과선, 원격 저장소 공개 범위), 다음 명령 `/agent-marketing:all <주제>`
