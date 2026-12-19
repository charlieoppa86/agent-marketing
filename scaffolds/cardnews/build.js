// 어썸me 카드뉴스 #1 "PDF vs 웹 이력서" — HTML → PNG (Chrome headless)
// Usage: node build.js   (writes source/html/*.html, ../card-0N.png)
// 편집장: 아래 slides 배열의 문구·장 수만 바꾼다. TOTAL은 장 수에 맞춘다. 레이아웃 조정은 visual-builder.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const BRAND = require("./brand.js"); // 같은 폴더에 복사된 공용 도우미
const B = BRAND.loadBrand(__dirname);
const CHROME = BRAND.findChrome();
const DIR = __dirname;
const TOTAL = 7;
const TEMPLATES = [
  ["Spotlight", "#facc15"], ["Minimal", "#0f766e"], ["Swiss", "#e5322d"],
  ["Brutal", "#ff5fa2"], ["Bento", "#2563eb"], ["Dark Timeline", "#8b5cf6"],
  ["Noir", "#c6f432"], ["Aurora", "#a855f7"], ["Terminal", "#22c55e"],
];

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: 1350px; }
body {
  font-family: "Pretendard", "Apple SD Gothic Neo", sans-serif; color: #f1f2f5;
  background: #0c0d11; position: relative; overflow: hidden;
  letter-spacing: -0.025em; word-break: keep-all; -webkit-font-smoothing: antialiased;
}
.glow { position: absolute; inset: 0; pointer-events: none;
  background:
    radial-gradient(circle at 92% 4%, rgba(139,92,246,.30), transparent 42%),
    radial-gradient(circle at 0% 100%, rgba(30,58,138,.50), transparent 45%); }
.frame { position: absolute; inset: 80px; display: flex; flex-direction: column; }
.top { display: flex; justify-content: space-between; align-items: center; font-size: 24px; color: #8d939f; letter-spacing: 0.02em; }
.top .series { color: #3b82f6; font-weight: 700; letter-spacing: 0; }
.bottom { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; align-items: center; }
.mark { display: flex; align-items: center; gap: 8px; font-size: 30px; font-weight: 800; letter-spacing: -0.02em; }
.mark img { width: 34px; height: 34px; }
.next { font-size: 24px; color: #acb1bb; display: flex; align-items: center; gap: 10px; }
.next b { display: inline-flex; width: 44px; height: 44px; border-radius: 999px; border: 1.5px solid #343843; align-items: center; justify-content: center; color: #f1f2f5; font-weight: 400; }
h1 { font-size: 84px; font-weight: 800; line-height: 1.12; letter-spacing: -0.035em; }
h2 { font-size: 68px; font-weight: 800; line-height: 1.14; letter-spacing: -0.035em; }
.sub { font-size: 36px; color: #acb1bb; line-height: 1.38; margin-top: 28px; }
.g { background: linear-gradient(90deg, #3b82f6, #8b5cf6 55%, #d946ef); -webkit-background-clip: text; background-clip: text; color: transparent; }
.card { background: #14161b; border: 1.5px solid #343843; border-radius: 32px; }
.pill { display: inline-flex; align-items: center; border-radius: 999px; border: 1.5px solid #343843; padding: 0 26px; height: 58px; font-size: 26px; color: #e2e4e9; }
.kicker { font-size: 26px; font-weight: 700; color: #3b82f6; margin-bottom: 22px; letter-spacing: 0; }
.mono { font-family: ui-monospace, Menlo, monospace; letter-spacing: 0; }
`;

const shell = (n, body, { next = true, series = `${B.name} 소개` } = {}) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="glow"></div><div class="frame">
<div class="top"><span class="series">${series}</span><span><b style="color:#f1f2f5">${n}</b> / ${TOTAL}</span></div>
${body}
<div class="bottom"><div class="mark">어썸<img src="../badge.png" alt=""></div>${next ? `<div class="next">넘겨 보기 <b>→</b></div>` : `<div class="next">링크는 프로필에 있어요</div>`}</div>
</div></body></html>`;

const fileCard = (name, x, y, rot, z, tone = "#14161b") => `
<div class="card" style="position:absolute;left:${x}px;top:${y}px;width:560px;height:300px;transform:rotate(${rot}deg);z-index:${z};background:${tone};padding:36px 40px;box-shadow:0 30px 60px rgba(0,0,0,.45)">
  <div style="display:flex;align-items:center;gap:18px;font-size:30px;color:#e2e4e9">
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#8d939f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/></svg>${name}</div>
  <div style="margin-top:40px;height:14px;width:90%;border-radius:7px;background:#252830"></div>
  <div style="margin-top:22px;height:14px;width:70%;border-radius:7px;background:#252830"></div>
  <div style="margin-top:22px;height:14px;width:80%;border-radius:7px;background:#252830"></div>
</div>`;

const resume = (accent, w, h, { r = 28, bg = "#14161b" } = {}) => {
  const p = Math.round(Math.min(w, h) * 0.1), av = Math.round(Math.min(w, h) * 0.2);
  const lines = [0.9, 0.72, 0.84, 0.6, 0.8, 0.68, 0.86, 0.55].map((f) => `<div style="height:${Math.max(8, Math.round(h * 0.03))}px;width:${f * 100}%;border-radius:8px;background:#252830;margin-top:${Math.round(h * 0.045)}px"></div>`).join("");
  return `<div style="width:${w}px;height:${h}px;border-radius:${r}px;background:${bg};padding:${p}px;overflow:hidden">
    <div style="display:flex;gap:${Math.round(p * 0.7)}px;align-items:center">
      <div style="width:${av}px;height:${av}px;border-radius:50%;background:${accent};flex:none"></div>
      <div style="flex:1"><div style="height:${Math.round(av * 0.28)}px;width:85%;border-radius:99px;background:#f1f2f5"></div>
      <div style="height:${Math.round(av * 0.2)}px;width:50%;border-radius:99px;background:${accent};margin-top:${Math.round(av * 0.16)}px"></div></div>
    </div>${lines}</div>`;
};

const slides = [];

// 1 · 훅 (L2 질문 카드)
slides.push(shell(1, `
<div style="position:relative;height:560px;margin-top:40px">
  ${fileCard("이력서_최종.pdf", 60, 40, -6, 1)}
  ${fileCard("포트폴리오_2026.pdf", 220, 150, 3, 2)}
  ${fileCard("이력서_수정본.docx", 380, 250, -2, 3, "#1b1d24")}
</div>
<div style="margin-top:70px">
  <h1>이력서, <span class="g">링크로</span><br>보내 본 적 있나요?</h1>
  <p class="sub">PDF는 그대로 두고, 링크를 하나 더하는 방법이에요.</p>
</div>`));

// 2 · 공감 (L3 말풍선)
slides.push(shell(2, `
<div style="margin-top:150px;font-size:220px;line-height:.7;font-weight:800;color:#2563eb;letter-spacing:0">“</div>
<div class="card" style="margin-top:30px;padding:64px 60px 70px;border-radius:48px;position:relative">
  <div style="font-size:54px;font-weight:700;line-height:1.3;color:#f1f2f5">수정한 이력서,<br><span class="g">다시 보내드릴게요</span></div>
  <div style="position:absolute;left:90px;bottom:-34px;width:68px;height:68px;background:#14161b;border-right:1.5px solid #343843;border-bottom:1.5px solid #343843;transform:rotate(45deg)"></div>
</div>
<h2 style="margin-top:110px;font-size:58px">고칠 때마다<br>다시 보내나요?</h2>
<p class="sub">링크로 공유하면 고친 내용을 원할 때 반영할 수 있어요.</p>`));

// 3 · 팁① (L4 2×2 비교)
const cmp = [
  ["공고가 요구하면 제출해요", "커피챗·프로필·메신저로 공유해요"],
  ["고치면 다시 보내야 해요", "고친 내용은 원할 때 반영돼요"],
  ["파일을 열어 봐야 보여요", "누르면 웹에서 열려요"],
];
slides.push(shell(3, `
<div style="margin-top:70px"><div class="kicker">TIP 1</div><h2>PDF는 제출용,<br><span class="g">링크는 공유용</span></h2></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:64px">
  <div class="pill" style="justify-content:center;font-weight:700;color:#acb1bb">PDF 파일</div>
  <div class="pill" style="justify-content:center;font-weight:700;background:#2563eb;border-color:#2563eb;color:#fff">웹 이력서 링크</div>
  ${cmp.map(([a, b]) => `
  <div class="card" style="padding:34px 32px;font-size:32px;line-height:1.35;color:#acb1bb;min-height:150px">${a}</div>
  <div class="card" style="padding:34px 32px;font-size:32px;line-height:1.35;color:#f1f2f5;font-weight:600;min-height:150px;background:#151b2e;border-color:#1e3a8a">${b}</div>`).join("")}
</div>`));

// 4 · 팁② (L6 숫자)
const steps = [["01", "올리기", "PDF·Word·URL을 올리면 AI가 초안을 만들어요"], ["02", "고르기", "템플릿과 강조색을 고르고 모바일 화면도 확인해요"], ["03", "공유하기", "배포 버튼 한 번이면 공유 링크가 생겨요"]];
slides.push(shell(4, `
<div style="margin-top:70px"><div class="kicker">TIP 2</div>
<div style="display:flex;align-items:flex-end;gap:24px"><span style="font-size:260px;font-weight:800;line-height:.82;letter-spacing:-0.05em" class="g">3</span><h2 style="padding-bottom:8px">단계면<br>충분해요</h2></div></div>
<div style="margin-top:80px;display:flex;flex-direction:column;gap:22px">
  ${steps.map(([n, h, d], i) => `<div class="card" style="display:flex;align-items:center;gap:36px;padding:34px 40px;${i === 2 ? "background:#2563eb;border-color:#2563eb" : ""}">
    <div class="mono" style="font-size:40px;font-weight:700;color:${i === 2 ? "#fff" : "#3b82f6"}">${n}</div>
    <div><div style="font-size:40px;font-weight:800">${h}</div><div style="font-size:28px;color:${i === 2 ? "#e2e4e9" : "#acb1bb"};margin-top:8px">${d}</div></div></div>`).join("")}
</div>`));

// 5 · 팁③ (L7 체크 리스트)
const checks = [["공고의 제출 형식 먼저 보기", "PDF를 요구하면 PDF로 내요"], ["AI 초안 내용 확인하기", "AI가 정리한 초안은 틀릴 수 있어요"], ["연락처 공개 범위 정하기", "보여줄 연락처는 직접 골라요"], ["모바일 화면 확인하기", "폰에서 어떻게 보이는지 미리 봐요"]];
slides.push(shell(5, `
<div style="margin-top:70px"><div class="kicker">TIP 3</div><h2>링크 보내기 전,<br><span class="g">이것만</span> 확인해요</h2></div>
<div style="margin-top:64px;display:flex;flex-direction:column;gap:20px">
${checks.map(([h, d]) => `<div class="card" style="display:flex;align-items:center;justify-content:space-between;padding:30px 36px">
  <div><div style="font-size:36px;font-weight:700">${h}</div><div style="font-size:27px;color:#acb1bb;margin-top:8px">${d}</div></div>
  <div style="flex:none;width:104px;height:58px;border-radius:999px;background:#2563eb;position:relative">
    <div style="position:absolute;top:7px;right:7px;width:44px;height:44px;border-radius:50%;background:#fff"></div></div>
</div>`).join("")}
</div>`));

// 6 · 커피챗 라운지 (L6 숫자)
slides.push(shell(6, `
<div style="margin-top:70px"><div class="kicker">COFFEE CHAT</div><h2>지원 전에,<br><span class="g">커피 한 잔 먼저</span></h2>
<p class="sub" style="font-size:32px">기업이 공개한 커피챗 신청 링크를 모았어요.</p></div>
<div style="display:flex;align-items:center;gap:48px;margin-top:64px">
  <div style="flex:none;width:340px;height:340px;border-radius:50%;border:10px solid #2563eb;background:#14161b;display:flex;flex-direction:column;align-items:center;justify-content:center">
    <div style="font-size:150px;font-weight:800;line-height:1;letter-spacing:-0.05em">31</div><div style="font-size:32px;font-weight:700;color:#acb1bb;margin-top:6px">개 기업</div></div>
  <div style="display:flex;flex-direction:column;gap:18px">
    <div class="pill">지역으로 찾기</div><div class="pill">분야로 찾기</div><div class="pill">관심 기업 담기</div>
  </div>
</div>
<p style="margin-top:36px;font-size:24px;color:#8d939f;line-height:1.4">2026-12-19 기준 등록 기업 수 · 등록 기업은 어썸me의 제휴사가 아니에요.<br>신청은 각 기업 페이지에서 진행돼요.</p>`));

// 7 · CTA (L9) + 저장 유도
slides.push(shell(7, `
<div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:120px">
  <div style="display:flex;align-items:center;gap:14px;font-size:64px;font-weight:800;letter-spacing:-0.02em">어썸<img src="../badge.png" style="width:72px;height:72px"></div>
  <h1 style="margin-top:56px">내 이력서,<br><span class="g">링크 하나로</span> 딸깍!</h1>
  <p class="sub">이력서 정리할 때 꺼내 볼 수 있게 저장해 두세요.</p>
  <div style="margin-top:64px;display:flex;gap:20px;align-items:center">
    <div style="height:96px;padding:0 56px;border-radius:999px;background:#2563eb;display:flex;align-items:center;font-size:36px;font-weight:700;box-shadow:0 18px 40px rgba(37,99,235,.35)">무료로 만들기</div>
  </div>
</div>`, { next: false }));

(async () => {
await BRAND.writeBadge(path.join(DIR, "badge.png"), B);
fs.mkdirSync(path.join(DIR, "html"), { recursive: true });
slides.forEach((html, i) => {
  const f = path.join(DIR, "html", `card-0${i + 1}.html`);
  fs.writeFileSync(f, BRAND.apply(html, B));
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1080,1350",
    `--screenshot=${path.join(DIR, "..", `card-0${i + 1}.png`)}`, "file://" + f], { stdio: "ignore" });
});
console.log("ok", slides.length);
})();
