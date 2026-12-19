# Post-process: (1) brand gradient on marked headline runs, (2) brand font as East Asian theme font, (3) Korean wrapping and tight typesetting (lang=ko)
import re, sys, zipfile, shutil, os, json

def _brand():
    d = os.path.abspath(os.path.dirname(__file__))
    env = os.environ.get("BRAND_JSON")
    if env and os.path.exists(env):
        return json.load(open(env, encoding="utf-8"))
    while True:
        f = os.path.join(d, "_context", "brand.json")
        if os.path.exists(f):
            return json.load(open(f, encoding="utf-8"))
        up = os.path.dirname(d)
        if up == d:
            return {}
        d = up

_B = _brand()
_G = [c.replace("#", "").upper() for c in _B.get("colors", {}).get("gradient", ["#3B82F6", "#8B5CF6", "#D946EF"])]
_FONT = _B.get("font", "Pretendard")
_LANG = _B.get("lang", "ko")

src = sys.argv[1]
tmp = src + ".tmp"
GRAD = ('<a:gradFill><a:gsLst>'
        f'<a:gs pos="0"><a:srgbClr val="{_G[0]}"/></a:gs>'
        f'<a:gs pos="50000"><a:srgbClr val="{_G[1]}"/></a:gs>'
        f'<a:gs pos="100000"><a:srgbClr val="{_G[2]}"/></a:gs>'
        '</a:gsLst><a:lin ang="0" scaled="0"/></a:gradFill>')
SENT = '<a:solidFill><a:srgbClr val="8B5CF7"/></a:solidFill>'
count = 0
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename.startswith("ppt/slides/slide") and item.filename.endswith(".xml"):
            s = data.decode("utf-8")
            count += s.count(SENT)
            s = s.replace(SENT, GRAD)
            # Korean: wrap at word (어절) boundaries, not mid-word
            s = re.sub(r'<a:pPr(?![^>]*eaLnBrk)', '<a:pPr eaLnBrk="0"', s)
            s = re.sub(r'<a:p>(?!<a:pPr)', '<a:p><a:pPr eaLnBrk="0"/>', s)
            if _LANG == 'ko':
                s = s.replace('lang="en-US"', 'lang="ko-KR" altLang="en-US"')
            # tighter tracking: about -2.5% of font size, unless spacing was set on purpose
            def track(m):
                tag = m.group(0)
                if ' spc=' in tag: return tag
                sz = re.search(r' sz="(\d+)"', tag)
                if not sz: return tag
                return tag.replace('<a:rPr', f'<a:rPr spc="{-round(int(sz.group(1)) * 0.025)}"', 1)
            s = re.sub(r'<a:rPr\b[^>]*>', track, s)
            # tighter leading
            for old, new in (("120000", "110000"), ("115000", "105000"), ("108000", "98000"), ("105000", "96000")):
                s = s.replace(f'<a:spcPct val="{old}"/>', f'<a:spcPct val="{new}"/>')
            def lead(m):
                ppr = m.group(0)
                if ppr.endswith('/>'):
                    return ppr[:-2] + '><a:lnSpc><a:spcPct val="96000"/></a:lnSpc></a:pPr>'
                return ppr + '<a:lnSpc><a:spcPct val="96000"/></a:lnSpc>'
            # paragraphs with no explicit line spacing get 96%
            s = re.sub(r'<a:pPr\b[^>]*?/?>(?!<a:lnSpc)', lead, s)
            s = re.sub(r'(<a:latin typeface="' + re.escape(_FONT) + r'"[^>]*/>)(?!<a:ea)', r'\1<a:ea typeface="' + _FONT + '"/>', s)
            data = s.encode("utf-8")
        elif item.filename.startswith("ppt/theme/theme") and item.filename.endswith(".xml"):
            s = data.decode("utf-8")
            s = re.sub(r'<a:ea typeface="[^"]*"/>', '<a:ea typeface="' + _FONT + '"/>', s)
            s = re.sub(r'<a:font script="Hang" typeface="[^"]*"/>', '<a:font script="Hang" typeface="' + _FONT + '"/>', s)
            data = s.encode("utf-8")
        zout.writestr(item, data)
shutil.move(tmp, src)
print("gradient runs:", count)
