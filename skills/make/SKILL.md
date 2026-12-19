---
name: make
description: 브랜드 마케팅 콘텐츠를 한 번에 끝까지 만든다. 리서치 → 브리프 → 원고 → 빌드·시각 QA → 독립 검수 → 수정 → 보고 → 로컬 커밋까지 편집장이 서브에이전트(agent-marketing:researcher, visual-builder, reviewer)를 지휘해 진행한다. 형식은 all(캠페인 세트), deck(발표자료), cardnews(카드뉴스), newsletter(뉴스레터), thumbnail(유튜브 썸네일).
argument-hint: "[all|deck|cardnews|newsletter|thumbnail] <주제> [--no-research]"
disable-model-invocation: true
---

# /agent-marketing:make — 원 커맨드 콘텐츠 제작

> 플러그인 경로: `${CLAUDE_SKILL_DIR}/../..` (아래 `<플러그인>`) · 공용 도구: `${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling` (아래 `<도구>`)
> 이 프로젝트가 아직 세팅되지 않았으면(`_context/brand.json`이나 `_context/qa-checklist.md`가 없으면) 멈추고 `/agent-marketing:init`을 먼저 안내한다.

요청: `$ARGUMENTS`

너는 편집장(메인 세션)이다. 아래 순서를 **멈추지 않고 끝까지** 실행한다. 사용자에게 묻는 것은 0단계에서 주제가 비어 있을 때 한 번뿐이다. 나머지 모르는 사실은 `{{확인 필요: …}}`로 남기고 마지막 보고에 모은다.

**절대 하지 않는 것**: 게시·발송·업로드, `git push`, 승인 없는 유료 도구 호출(이미지 생성은 3.5 절차대로, 유료 데이터는 CLAUDE.md가 허용할 때만), `_context/` 수정, 시스템 설치(폰트 등)를 사용자 확인 없이 하는 것. 필요하면 마지막 보고의 "사용자가 할 일"에 적는다.

---

## 0. 요청 해석과 폴더 준비

1. 첫 단어가 형식이다: `all` | `deck` | `cardnews` | `newsletter` | `thumbnail`. 없거나 다른 단어면 `all`로 보고 전체를 주제로 쓴다. 주제가 비었으면 그때만 사용자에게 한 줄로 묻는다.
2. `--no-research`가 있으면 1단계를 건너뛴다.
3. 슬러그: 주제를 영어 소문자 하이픈 2~4단어로 (예: `pdf-to-web`). 날짜: 오늘 `YYYY-MM-DD`.
4. 폴더:
   - 단일 형식: `outputs/{날짜}_{형식}_{슬러그}/` (형식 이름: deck은 `presentation`, thumbnail은 `youtube`)
   - `all`: `outputs/{날짜}_campaign_{슬러그}/` 아래 `deck/`, `cardnews/`, `newsletter/`, `thumbnail/`
5. 도구 확인: `<도구>/node_modules`가 없으면 `bash <플러그인>/scripts/setup.sh`. 경고(서체·Chrome·pptx 스킬 없음)는 보고에 넣고 계속한다.
6. 읽기: `_context/`(brand.json·qa-checklist 포함), **이번에 만드는 형식의** 템플릿만, `<플러그인>/skills/make/reference/formats.md`. (CLAUDE.md는 이미 맥락에 있다.)

## 1. 리서치 (agent-marketing:researcher, 병렬)

`_context/`만으로 충분한 주제(제품 기능 소개 등)가 아니면, **한 메시지에서 `agent-marketing:researcher`를 2개 병렬 호출**한다:
- ① 이 주제에 대한 타깃(business-context 4장)의 관심사·고민·최근 트렌드
- ② 대상 채널(인스타그램·유튜브·뉴스레터·발표)의 형식 관행, 키워드·해시태그
위임 메시지 양식은 `reference/formats.md` 1장. 두 보고서를 합쳐 `research.md`로 저장한다 (캠페인이면 캠페인 폴더 최상위).

## 2. 브리프

`brief.md`를 쓴다 (CLAUDE.md 3장 브리프 최소 항목). `all`이면 **핵심 메시지 1문장을 모든 형식이 공유**하고, 형식별 역할(덱=설명, 카드뉴스=저장·공유, 뉴스레터=관계, 썸네일=클릭)을 한 줄씩 적는다.
- `/make`는 사용자가 한 번에 끝까지 요청한 것이므로 브리프 승인 게이트(CLAUDE.md 3.2 ①)는 **마지막 보고에서 함께 확인**한다. 멈추지 않는다.
- 근거는 `_context/`와 `research.md`에서만. 수치는 `_context/qa-checklist.md` C-F2.

## 3. 원고 (편집장이 직접)

형식별 원고를 모두 먼저 쓴다. 원고 위치·형식은 `reference/formats.md` 2장. 쓰는 동안 `_context/qa-checklist.md` 1장·3장을 지킨다.
- "딸깍"은 형식(콘텐츠)마다 최대 1회 (`qa-checklist` C-B3). 같은 문장을 형식끼리 복사하지 말고 각 형식 길이에 맞춘다.
- 저장할 때마다 brand-lint 훅이 돈다. 위반(exit 2)이 나오면 그 자리에서 고친다. 스크립트를 bash로 고쳤다면 `python3 <플러그인>/scripts/brand-lint.py <파일들>`로 직접 돌린다.
- **이미지·슬라이드에 들어가는 모든 글자**(키커·라벨·알약·버튼·주석 포함)를 원고에 그대로 적는다. 빠지면 V7 반려다.
- 리서치에서 나온 "쓰지 않는 것"(근거 없는 수치, 과장 표현)을 원고에 넣지 않는다. 시점이 바뀌는 숫자에는 기준일을 붙인다.

## 3.5 생성 이미지 (필요할 때, 편집장)

사진·오브제 배경, 썸네일 배경, 제품 목업이 품질을 올리는 자리라면 **CLAUDE.md 3.1에 정한 이미지 생성 도구**로 만든다 (정한 도구가 없으면 이 단계를 건너뛰고 HTML로만 만든다). 아래는 Higgsfield MCP 기준 예시.
1. 대화의 첫 생성 전에 `get_memory` 한 번, `get_preferences`로 저장 폴더 확인.
2. 필요한 장면을 모두 정리해 `estimate_image_cost`로 견적을 낸다. **이번 실행의 합계가 CLAUDE.md 3.1의 자동 허용 한도 이하면 묻지 않고 생성**한다 (CLAUDE.md에 정한 자동 허용 한도). 넘으면 멈추고 견적을 보여 승인받는다. 사용한 크레딧은 마지막 보고에 적는다.
3. 모델: `auto` + `use_case: "product"`(기본, 4:5 2k 약 0.75크레딧), 고품질 `nano_banana_pro`, 벡터·아이콘 `recraft_v4_1`. 여러 장은 `generate_image_batch` → `jobs_wait`.
4. 프롬프트에 "no text, no letters, no logos"를 넣고(V8), 결과를 `{폴더}/source/img/`에 저장해 스크립트 배경으로 쓴다. 사용한 프롬프트와 모델은 `copy.md`에 기록한다.

## 4. 빌드와 시각 QA (agent-marketing:visual-builder, 병렬)

1. 시각 형식마다 스캐폴드와 브랜드 도우미를 복사한다: `cp -R <플러그인>/scaffolds/{cardnews|cardnews-light|deck|thumbnail}/. {폴더}/source/ && cp <플러그인>/scripts/brand.js {폴더}/source/` (카드뉴스는 CLAUDE.md의 기본 스타일에 따라 다크 `cardnews` 또는 라이트 `cardnews-light`)
2. 편집장이 스크립트 안 **문구만** 원고대로 바꾼다 (카드뉴스 `slides`, 썸네일 `VARIANTS`, 덱 각 슬라이드 블록·`TOTAL`). 장 수가 바뀌면 `TOTAL`도.
3. 시각 형식이 2개 이상이면 **한 메시지에서 `agent-marketing:visual-builder`를 형식별로 병렬 호출**한다 (폴더가 달라 충돌 없음). 위임 메시지 양식은 `reference/formats.md` 3장.
4. 돌아온 "문구 수정 제안"은 편집장이 판단해 원고와 스크립트에 반영하고, 반영했으면 해당 형식만 한 번 더 빌드한다.
5. 덱 PDF 렌더: PowerPoint는 처음 보는 폴더마다 접근 허가를 묻는다. 허가해 둔 폴더가 있으면 `PPT_EXPORT_DIR=<그 폴더>`를 넘긴다. 없거나 막히면 `SKIP_PDF=1`로 PPTX만 만들고, 보고에 "PowerPoint에서 `marketing/` 폴더 접근 허가 필요"를 적는다.

## 5. 검수 (agent-marketing:reviewer, 병렬)

형식 폴더마다 `agent-marketing:reviewer`를 **한 메시지에서 병렬 호출**한다 (위임 양식 `reference/formats.md` 4장). 돌아온 보고서를 각 폴더 `review.md`에 그대로 저장한다.

## 6. 수정 루프 (최대 2회)

- 반려 항목 중 문구·사실 → 편집장이 고친다. 레이아웃(V1~V6) → `visual-builder`에 해당 장만 다시 맡긴다.
- 고친 형식만 재검수한다. **새 reviewer를 띄우지 말고 1차 검수자에게 SendMessage로 이어서 보낸다** (기준 문서를 다시 읽지 않아 토큰이 적게 든다). 바뀐 부분 목록을 함께 보낸다. 2회 뒤에도 반려면 멈추고 보고에 남긴다 (억지로 통과시키지 않는다).

## 7. 마무리

1. `all`이면 캠페인 폴더에 `README.md`: 형식별 파일 목록, 판정, 남은 `{{확인 필요}}`, 미리보기 방법.
2. `docs/workstatus.md` 8장에 작업 로그 추가 (무엇을, 판정, 남은 확인).
3. 로컬 커밋: 이번 산출물 폴더와 workstatus만 `git add` → 커밋 메시지 `Add {형식} content: {주제}` + 저장소 규칙의 Co-Authored-By 줄. **푸시하지 않는다.**

## 8. 사용자 보고 (이 형식으로)

```
## 결과: {주제}
| 형식 | 파일 | 판정 |
|---|---|---|
| ... | outputs/... | 통과 / 조건부 통과 / 반려(사유) |

핵심 메시지: {1문장}  ·  리서치: {핵심 발견 2개}

### 확인해 주세요
- 브리프 방향이 맞는지 (brief.md)
- {{확인 필요}} 항목: ...

### 사용자가 할 일 (있으면)
- 예: PowerPoint 폴더 접근 허가, 게시 승인
```
서브에이전트 보고서 원문은 사용자에게 보이지 않으므로, 판정 근거는 요약해서 쓴다.
