---
name: all
description: 브랜드 캠페인 세트를 한 번에 만든다. 주제 하나로 발표자료·카드뉴스·뉴스레터·유튜브 썸네일 4개 형식을 리서치부터 검수·커밋까지 끝까지 진행한다. /agent-marketing:make all 과 같다.
argument-hint: "<주제> [--no-research]"
disable-model-invocation: true
---

# /agent-marketing:all — 캠페인 세트 원 커맨드

요청 주제: `$ARGUMENTS`

이 명령은 `/agent-marketing:make all $ARGUMENTS`와 같다. **`${CLAUDE_SKILL_DIR}/../make/SKILL.md`를 지금 읽고, 형식을 `all`로 정해 0단계부터 8단계까지 그대로 실행한다.** 형식별 상세와 위임 양식은 `${CLAUDE_SKILL_DIR}/../make/reference/formats.md`.

- 프로젝트가 세팅되지 않았으면(`_context/brand.json`·`_context/qa-checklist.md` 없음) 멈추고 `/agent-marketing:init`을 안내한다.
- 주제가 비었으면 그때만 사용자에게 한 줄로 묻는다.
- 결과 폴더: `outputs/{오늘 날짜}_campaign_{슬러그}/` 아래 `deck/`, `cardnews/`, `newsletter/`, `thumbnail/`.
- 게시·푸시·한도 초과 유료 도구·시스템 설치는 하지 않는다. 필요하면 마지막 보고의 "사용자가 할 일"에 적는다.
