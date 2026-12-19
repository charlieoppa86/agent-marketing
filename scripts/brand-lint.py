#!/usr/bin/env python3
"""brand-lint: outputs/ 아래 원고·빌드 파일을 저장할 때마다 브랜드 규칙을 기계적으로 검사한다.

규칙 목록은 _context/qa-checklist.md 5장의 YAML 블록에서 읽는다 (단일 원본).
- PostToolUse 훅으로 실행: stdin으로 훅 입력 JSON을 받는다. 위반이 있으면 stderr + exit 2 → Claude가 바로 고친다.
- 수동 실행: python3 .claude/hooks/brand-lint.py <파일> [<파일> ...]
검사 대상: outputs/** 의 .md .js .html .txt (review.md, research.md 제외 — 위반을 인용하는 문서라서).
"""
import json
import os
import re
import sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
CHECKLIST = os.path.join(ROOT, "_context", "qa-checklist.md")
try:
    BRAND_NAME = json.load(open(os.path.join(ROOT, "_context", "brand.json"), encoding="utf-8")).get("name", "")
except Exception:
    BRAND_NAME = ""
EXTS = (".md", ".js", ".html", ".txt")
SKIP_NAMES = {"review.md", "research.md"}


def load_rules():
    text = open(CHECKLIST, encoding="utf-8").read()
    block = re.search(r"```yaml\n(.*?)```", text, re.S).group(1)
    rules, key = {}, None
    for raw in block.splitlines():
        line = raw.split(" #")[0].rstrip() if not raw.strip().startswith('- "') else raw.rstrip()
        if not line.strip():
            continue
        m = re.match(r"^(\w+):\s*$", line)
        if m:
            key = m.group(1); rules[key] = []
            continue
        m = re.match(r"^\s+-\s+(.+)$", line)
        if m and key:
            rules[key].append(m.group(1).strip().strip('"'))
            continue
        m = re.match(r"^\s+(\S+):\s*(\d+)$", line)
        if m and key:
            if not isinstance(rules[key], dict):
                rules[key] = {}
            rules[key][m.group(1)] = int(m.group(2))
    return rules


def lint(path, rules):
    text = open(path, encoding="utf-8").read()
    problems = []
    for w in rules.get("forbidden_words", []):
        if w in text:
            problems.append(f"C-B4 금지어 '{w}'")
    for w in rules.get("forbidden_spellings", []):
        if re.search(re.escape(w) + r"(?![a-z])", text):
            problems.append(f"C-B1 금지 표기 '{w}'" + (f" → '{BRAND_NAME}'" if BRAND_NAME else ""))
    for w, n in (rules.get("max_count") or {}).items():
        c = text.count(w)
        if c > n:  # 대체 텍스트·발표자 노트의 인용도 세므로 경고만 (최종 판정은 reviewer)
            problems.append(f"WARN C-B3 '{w}' {c}회 (콘텐츠 전체 최대 {n}회 — 인용·대체 텍스트가 아니면 줄이세요)")
    for host in rules.get("link_requires_utm", []):
        for url in re.findall(r"https?://" + re.escape(host) + r"[^\s\"'`)<>\]]*", text):
            if "utm_" not in url and "${" not in url:
                problems.append(f"C-R3 UTM 없는 링크 {url}")
    return problems


def targets_from_hook():
    try:
        data = json.load(sys.stdin)
    except Exception:
        return []
    ti = data.get("tool_input") or {}
    p = ti.get("file_path") or ti.get("path")
    return [p] if p else []


def in_scope(p):
    ap = os.path.abspath(p)
    return (ap.startswith(os.path.join(ROOT, "outputs") + os.sep) and ap.endswith(EXTS)
            and os.path.basename(ap) not in SKIP_NAMES and "/html/" not in ap and os.path.isfile(ap))


def main():
    files = sys.argv[1:] or targets_from_hook()
    files = [f for f in files if in_scope(f)]
    if not files or not os.path.exists(CHECKLIST):
        return 0  # agent-marketing 프로젝트가 아니면 아무것도 하지 않는다
    rules = load_rules()
    errors, warns = [], []
    for f in files:
        for prob in lint(f, rules):
            (warns if prob.startswith("WARN ") else errors).append(f"{os.path.relpath(f, ROOT)}: {prob.removeprefix('WARN ')}")
    if errors:
        print("brand-lint 위반 (_context/qa-checklist.md 기준) — 고친 뒤 다시 저장하세요:\n" + "\n".join("- " + r for r in errors + warns), file=sys.stderr)
        return 2
    if warns:
        msg = "brand-lint 경고 (차단 아님):\n" + "\n".join("- " + w for w in warns)
        if sys.argv[1:]:
            print(msg)
        else:
            print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": msg}}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
