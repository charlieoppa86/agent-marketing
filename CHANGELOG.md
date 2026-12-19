# Changelog

## 0.1.1 — 2026-12-20
- 토큰 최적화: 서브에이전트 `omitClaudeMd`(실행 1회 약 7만 토큰 중복 제거), 검수 기준을 경로 한정 규칙(`.claude/rules/content-qa.md`)으로 — 콘텐츠 작업 때만 로드
- 재검수는 1차 검수자에게 이어서 보내기, 검수자는 디자인 가이드를 시각 형식일 때만, 비주얼 빌더는 연락처 시트 먼저
- 아이디어 뱅크를 `templates/ideas.md`로 분리

## 0.1.0 — 2026-12-20
- 첫 공개. 편집장 + `researcher`·`visual-builder`·`reviewer` 서브에이전트
- 스킬: `init`(브랜드 프로젝트 자동 세팅), `make`, `all`, `capture`
- brand-lint 훅 (`_context/qa-checklist.md` 5장 목록 기준)
- 스캐폴드: 발표자료(pptxgenjs + 한글 조판 후처리), 카드뉴스(다크·라이트), 유튜브 썸네일 — `_context/brand.json`으로 브랜드 색·로고·서체 적용
