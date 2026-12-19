# /agent-marketing:make 형식별 참고 — 원고 위치, 빌드, 위임 메시지 양식

## 1. agent-marketing:researcher 위임 양식

```
주제: {주제}
조사 질문: {①타깃 관심사·트렌드 | ②채널 관행·키워드·해시태그}
대상 채널: {인스타그램 / 유튜브 / 뉴스레터 / 발표}
이미 아는 것: _context/business-context.md, brand-guidelines.md (다시 조사하지 말 것)
조건: 무료 공개 웹 자료만, 출처 URL·날짜 필수, [확인]/[추정] 표시, 보고서 형식은 너의 지시문대로.
```

## 2. 형식별 원고·빌드

| 형식 | 기준 | 원고 파일 | 스캐폴드 | 빌드 명령 (폴더 기준) | 결과 |
|---|---|---|---|---|---|
| deck | `_templates/presentation.md` | `brief.md`의 장별 구성표 + `source/build.js` 슬라이드 문구 | `<플러그인>/scaffolds/deck/` | `bash source/render.sh {이름}` (PDF 없이: `SKIP_PDF=1`) | `{이름}.pptx`, `{이름}.pdf`, `source/slide-NN.png` |
| cardnews | `_templates/card_news.md` (기본 다크) | `copy.md` (D 발행정보, E 장별 원고, 대체 텍스트, G 캡션) | `<플러그인>/scaffolds/cardnews/` (라이트: `cardnews-light/`) | `node source/build.js` | `card-0N.png` |
| newsletter | `_templates/newsletter.md` | `newsletter.md` (본문 템플릿을 채운 완성본, 스티비 변수 `$%name%$`) | 없음 | 없음 | `newsletter.md` |
| thumbnail | `_templates/youtube_thumbnail.md` | `copy.md` (3안 표, 영상 제목 후보, 설명란, UTM 링크) | `<플러그인>/scaffolds/thumbnail/` | `node source/build.js` | `thumb-A/B/C.png` |

공통:
- **실제 제품 화면**: `_assets/screens/` (`/agent-marketing:capture`로 생성). 목업 안에 넣어 쓰고, 사용 규칙은 그 폴더 README. 사이트가 바뀌었으면 다시 찍는다.
- 빌드 전에 `export NODE_PATH="${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling/node_modules"`.
- 여러 장 확인: `"${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling/.venv/bin/python" <플러그인>/scripts/contact-sheet.py 시트.png 이미지들... --cols 4`
- UTM: 카드뉴스 `utm_source=instagram&utm_medium=social`, 썸네일·설명란 `utm_source=youtube&utm_medium=video`, 뉴스레터 `utm_source=newsletter&utm_medium=email`, 덱 `utm_source=deck&utm_medium=presentation`. `utm_campaign`은 슬러그.
- 덱 장 수가 12가 아니면 `build.js`의 `TOTAL`, 섹션, 슬라이드 블록을 함께 고친다. 덱 기본 흐름은 `_templates/presentation.md` 3장.
- 뉴스레터는 빌드 단계가 없다. `reviewer`만 거친다. 광고성이면 수신거부·발신자 정보(C-L4).

## 3. agent-marketing:visual-builder 위임 양식

```
작업 폴더: {outputs/.../형식 폴더}
형식: {deck | cardnews | thumbnail}
빌드 스크립트: {폴더}/source/build.js (문구는 확정됨 — 바꾸지 말고 제안만)
빌드 명령: {위 표의 명령} (덱이면 PPT_EXPORT_DIR 포함)
여러 장 확인: "${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling/.venv/bin/python" <플러그인 절대 경로>/scripts/contact-sheet.py <시트.png> <이미지들> --cols 4 (시스템 python3에는 Pillow가 없다. 시트는 산출물 폴더 밖에 저장)
확인 기준: _context/qa-checklist.md 2장 V1~V7 + 형식 항목 {F-PR | F-CN | F-YT}
목표: 모든 장을 렌더해 눈으로 확인하고 레이아웃만 고쳐 위반 0으로. 반복 5회 넘으면 멈추고 보고.
하지 말 것: 문구 변경, 산출물 폴더 밖 수정, 유료 도구, 시스템 설치.
```

## 4. agent-marketing:reviewer 위임 양식

```
검수 폴더: {outputs/.../형식 폴더}
형식: {deck | cardnews | newsletter | thumbnail}
캠페인 공통 브리프: {경로}/brief.md (핵심 메시지와 근거 확인용)
리서치: {경로}/research.md (있으면 — 출처 있는 사실만 근거로 인정)
"딸깍" 사용 위치: {형식·장} (C-B3는 형식(콘텐츠)별 1회 기준)
판정 기준: _context/qa-checklist.md 4장. 보고서 형식은 너의 지시문대로.
```
