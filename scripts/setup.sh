#!/bin/bash
# agent-marketing 공용 도구 설치 (한 번만). 플러그인 데이터 폴더에 설치돼 업데이트해도 유지된다.
set -e
T="${AGENT_MARKETING_TOOLING:-${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling}"
mkdir -p "$T" && cd "$T"
[ -f package.json ] || echo '{"name":"agent-marketing-tooling","private":true}' > package.json
npm install --silent pptxgenjs sharp react react-dom react-icons puppeteer-core
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip -q install defusedxml lxml python-pptx Pillow pymupdf
echo "tooling ready: $T"
echo "확인할 것:"
echo " - Chrome/Chromium (카드뉴스·썸네일·캡처 렌더, 다른 경로면 CHROME_PATH)"
echo " - pptx 스킬: claude plugin install document-skills@anthropic-agent-skills (덱)"
echo " - 브랜드 서체 설치 (예: Pretendard — brew install --cask font-pretendard)"
echo " - 덱 PDF: macOS PowerPoint 또는 LibreOffice(soffice)"
