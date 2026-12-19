---
name: capture
description: 브랜드 사이트의 공개 페이지를 데스크톱·모바일로 캡처해 _assets/screens/에 저장한다. 덱·카드뉴스·썸네일 목업에 실제 제품 화면을 넣을 때 쓴다.
argument-hint: "[페이지 이름...]"
---

# /agent-marketing:capture — 실제 제품 화면 캡처

1. `_context/brand.json`의 `url`과 `capture.pages`(`[["이름", "/경로"], ...]`)를 확인한다. 페이지 목록이 비어 있으면 홈만 찍고, 사이트를 둘러봐 공개 데모·예시·기능 페이지를 제안한다. **실제 사용자의 개인 페이지는 넣지 않는다.**
2. 도구: `T="${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling"`. `$T/node_modules`가 없으면 `bash ${CLAUDE_SKILL_DIR}/../../scripts/setup.sh`.
3. 프로젝트 루트에서: `NODE_PATH="$T/node_modules" node ${CLAUDE_SKILL_DIR}/../../scripts/capture-site.js $ARGUMENTS`
   - 스크롤 진입 애니메이션은 최종 상태로 고정하고 찍는다. 화면 하단 고정 UI를 숨기려면 `capture.hideBottomFixed: true`.
4. 결과를 연락처 시트로 묶어 눈으로 확인한다: `"$T/.venv/bin/python" ${CLAUDE_SKILL_DIR}/../../scripts/contact-sheet.py <시트.png> _assets/screens/desktop/*.png --cols 4` (시트는 프로젝트 밖 임시 폴더에). 빈 화면이 있으면 원인을 보고한다.
5. `_assets/screens/README.md`에 캡처일, 페이지 목록, **사용 규칙**(예시·데모의 가상 인물은 "예시" 표기, 제3자 로고가 보이는 화면은 외부 콘텐츠에 쓰지 않음)을 적는다.
