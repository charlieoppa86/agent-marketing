// 어썸me 유튜브 썸네일 — HTML → PNG (Chrome 헤드리스), 1280×720
// Usage: node build.js   (writes source/html/*.html, ../thumb-A.png, ../thumb-B.png, ../thumb-C.png)
// 편집장: VARIANTS의 문구만 바꾼다. 3안(A/B/C)은 같은 영상에 대한 서로 다른 훅이다. 레이아웃 조정은 visual-builder.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const BRAND = require("./brand.js"); // 같은 폴더에 복사된 공용 도우미
const B = BRAND.loadBrand(__dirname);
const CHROME = BRAND.findChrome();
const DIR = __dirname;

// visual: "mockups" (템플릿 미리보기 카드 3장) | "number" (거대 숫자) | "versus" (파일 → 링크)
const VARIANTS = [
  { id: "A", kicker: "이력서 공유", lines: ["PDF는 그대로,", "{링크}만 더해요"], visual: "versus" },
  { id: "B", kicker: "웹 이력서", lines: ["올리고, 고르고,", "{링크로} 공유해요"], visual: "mockups" },
  { id: "C", kicker: "템플릿 9종", lines: ["내 이력서", "{분위기}를 골라요"], visual: "number", number: "9" },
];
// {중괄호} 안 구절 = 브랜드 그라데이션 (썸네일당 1구절, qa-checklist C-B6)

const TEMPLATE_COLORS = ["#8b5cf6", "#facc15", "#22c55e"];

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1280px; height: 720px; }
body { font-family: "Pretendard", sans-serif; color: #f1f2f5; background: #0c0d11; position: relative; overflow: hidden;
  letter-spacing: -0.04em; word-break: keep-all; -webkit-font-smoothing: antialiased; }
.glow { position: absolute; inset: 0; background:
  radial-gradient(circle at 88% 10%, rgba(139,92,246,.40), transparent 45%),
  radial-gradient(circle at 0% 100%, rgba(30,58,138,.35), transparent 40%); }
.text { position: absolute; left: 72px; top: 0; bottom: 0; width: 700px; display: flex; flex-direction: column; justify-content: center; }
.kicker { display: inline-flex; align-self: flex-start; height: 56px; padding: 0 26px; border-radius: 999px; background: #2563eb;
  font-size: 30px; font-weight: 800; align-items: center; letter-spacing: -0.02em; margin-bottom: 26px; }
.h { font-size: 104px; font-weight: 900; line-height: 1.04; letter-spacing: -0.055em; text-shadow: 0 6px 30px rgba(0,0,0,.5); }
.g { background: linear-gradient(90deg, #3b82f6, #8b5cf6 55%, #d946ef); -webkit-background-clip: text; background-clip: text; color: transparent; }
.mark { position: absolute; left: 72px; bottom: 44px; display: flex; align-items: center; gap: 8px; font-size: 30px; font-weight: 800; letter-spacing: -0.02em; }
.mark img { width: 34px; height: 34px; }
.vis { position: absolute; right: 0; top: 0; bottom: 0; width: 520px; }
.card { position: absolute; background: #14161b; border: 2px solid #343843; border-radius: 28px; box-shadow: 0 30px 60px rgba(0,0,0,.5); padding: 28px; }
`;

const line = (s) => s.replace(/\{(.+?)\}/, '<span class="g">$1</span>');

const resume = (accent, w, h, x, y, rot) => `<div class="card" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg)">
  <div style="display:flex;gap:16px;align-items:center"><div style="width:64px;height:64px;border-radius:50%;background:${accent}"></div>
  <div style="flex:1"><div style="height:16px;width:85%;border-radius:9px;background:#f1f2f5"></div><div style="height:12px;width:50%;border-radius:9px;background:${accent};margin-top:12px"></div></div></div>
  ${[0.9, 0.7, 0.82, 0.6, 0.78].map((f) => `<div style="height:12px;width:${f * 100}%;border-radius:8px;background:#252830;margin-top:22px"></div>`).join("")}
</div>`;

const visuals = {
  mockups: () => TEMPLATE_COLORS.map((c, i) => resume(c, 300, 380, 20 + i * 70, 150 + i * 40 - (i === 2 ? 20 : 0), [-8, -1, 6][i])).join(""),
  number: (v) => `<div style="position:absolute;right:90px;top:50%;transform:translateY(-52%);font-size:500px;font-weight:900;line-height:1;letter-spacing:-0.08em;color:#2563eb;text-shadow:0 20px 60px rgba(37,99,235,.35)">${v.number}</div>`,
  versus: () => `
    <div class="card" style="left:0px;top:150px;width:220px;height:300px;transform:rotate(-6deg);opacity:.85">
      <div style="font-size:30px;font-weight:800;color:#8d939f">PDF</div>
      ${[0.9, 0.7, 0.8, 0.6].map((f) => `<div style="height:12px;width:${f * 100}%;border-radius:8px;background:#252830;margin-top:24px"></div>`).join("")}
    </div>
    <div style="position:absolute;left:228px;top:268px;font-size:64px;font-weight:900;color:#2563eb;z-index:5">→</div>
    <div class="card" style="left:305px;top:190px;width:180px;height:320px;border-radius:40px;background:#000;padding:14px;transform:rotate(4deg)">
      <div style="height:100%;border-radius:28px;background:#14161b;padding:20px">
        <div style="width:54px;height:54px;border-radius:50%;background:#8b5cf6"></div>
        ${[0.9, 0.7, 0.8, 0.6, 0.75].map((f) => `<div style="height:10px;width:${f * 100}%;border-radius:8px;background:#252830;margin-top:20px"></div>`).join("")}
      </div>
    </div>`,
};

const page = (v) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<div class="glow"></div>
<div class="vis">${visuals[v.visual](v)}</div>
<div class="text"><div class="kicker">${v.kicker}</div><div class="h">${v.lines.map(line).join("<br>")}</div></div>
<div class="mark">어썸<img src="../badge.png" alt=""></div>
</body></html>`;

(async () => {
await BRAND.writeBadge(path.join(DIR, "badge.png"), B);
fs.mkdirSync(path.join(DIR, "html"), { recursive: true });
VARIANTS.forEach((v) => {
  const f = path.join(DIR, "html", `thumb-${v.id}.html`);
  fs.writeFileSync(f, BRAND.apply(page(v), B));
  const out = path.join(DIR, "..", `thumb-${v.id}.png`);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1280,720", `--screenshot=${out}`, "file://" + f], { stdio: "ignore" });
  const kb = Math.round(fs.statSync(out).size / 1024);
  console.log(`thumb-${v.id}.png ${kb}KB${kb > 2048 ? "  ⚠ 2MB 초과 — JPG로 저장 필요" : ""}`);
});
})();
