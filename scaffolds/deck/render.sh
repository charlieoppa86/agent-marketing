#!/bin/bash
# 덱 빌드 → 후처리 → 검증 → PDF → 장별 PNG
# Usage: bash render.sh [출력이름]   (기본: deck) → ../<출력이름>.pptx, ../<출력이름>.pdf, source/slide-NN.png
# 환경 변수: SKIP_PDF=1 (PPTX만), PPT_EXPORT_DIR=<PowerPoint가 접근 허가를 받은 폴더> (macOS)
set -e
cd "$(dirname "$0")"; D=$PWD
NAME="${1:-deck}"
T="${AGENT_MARKETING_TOOLING:-${CLAUDE_PLUGIN_DATA:-$HOME/.claude/plugins/data/agent-marketing}/tooling}"
[ -d "$T/node_modules" ] || { echo "공용 도구가 없어요: 플러그인의 scripts/setup.sh를 먼저 실행해 주세요 ($T)" >&2; exit 1; }
export NODE_PATH="$T/node_modules"
PY="$T/.venv/bin/python"
export APPLY_THEME="$(find "$HOME/.claude" -path '*pptx/scripts/apply_theme.js' 2>/dev/null | head -1)"
[ -n "$APPLY_THEME" ] || { echo "pptx 스킬(apply_theme.js)을 찾지 못했어요. anthropics/skills의 document-skills 플러그인을 설치해 주세요." >&2; exit 1; }
VALIDATE="$(dirname "$APPLY_THEME")/office/validate.py"
[ -d assets ] || node assets.js
node build.js deck.pptx
"$PY" post.py deck.pptx
"$PY" "$VALIDATE" deck.pptx | tail -3
rm -f deck.pdf slide-*.png
if [ -n "$SKIP_PDF" ]; then cp deck.pptx "../$NAME.pptx"; echo "done (PDF 생략): ../$NAME.pptx"; exit 0; fi
if [ "$(uname)" = "Darwin" ] && [ -d "/Applications/Microsoft PowerPoint.app" ]; then
  # PowerPoint는 샌드박스 앱이라 처음 보는 폴더마다 접근 허가를 묻는다. 허가해 둔 폴더가 있으면 PPT_EXPORT_DIR로 지정
  X="${PPT_EXPORT_DIR:-$D}"; [ "$X" != "$D" ] && cp deck.pptx "$X/deck.pptx"
  osascript -e "tell application \"Microsoft PowerPoint\"
open POSIX file \"$X/deck.pptx\"
set p to active presentation
save p in POSIX file \"$X/deck.pdf\" as save as PDF
close p saving no
end tell"
  [ "$X" != "$D" ] && cp "$X/deck.pdf" deck.pdf
elif command -v soffice >/dev/null 2>&1; then
  soffice --headless --convert-to pdf deck.pptx >/dev/null
else
  cp deck.pptx "../$NAME.pptx"; echo "PDF 변환 도구가 없어요 (PowerPoint 또는 LibreOffice). PPTX만 만들었어요: ../$NAME.pptx"; exit 0
fi
"$PY" -c "
import pymupdf
d=pymupdf.open('deck.pdf')
for i,p in enumerate(d): p.get_pixmap(dpi=110).save(f'slide-{i+1:02d}.png')
print('pages',len(d))"
cp deck.pptx "../$NAME.pptx"; cp deck.pdf "../$NAME.pdf"
echo "done: ../$NAME.pptx ../$NAME.pdf"
