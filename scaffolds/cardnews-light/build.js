// 어썸me 카드뉴스 #1 B안 — 라이트 에디토리얼 + 큰 타이포 + 알약 단어(L8)
// Usage: node build.js   (writes source/html-b/*.html, ../card-0N.png) — 라이트 B안, 사용자가 요청할 때만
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
body { font-family: "Pretendard", sans-serif; color: #171717; background: #fafafa; position: relative; overflow: hidden;
  letter-spacing: -0.03em; word-break: keep-all; -webkit-font-smoothing: antialiased; }
.frame { position: absolute; inset: 80px; display: flex; flex-direction: column; }
.top { display: flex; justify-content: space-between; align-items: center; font-size: 24px; color: #737373; letter-spacing: 0.01em; }
.top .series { color: #171717; font-weight: 700; }
.bottom { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; align-items: center; }
.mark { display: flex; align-items: center; gap: 8px; font-size: 30px; font-weight: 800; letter-spacing: -0.02em; }
.mark img { width: 34px; height: 34px; }
.next { font-size: 24px; color: #525252; display: flex; align-items: center; gap: 10px; }
.next b { display: inline-flex; width: 44px; height: 44px; border-radius: 999px; background: #171717; color: #fafafa; align-items: center; justify-content: center; font-weight: 400; }
.mega { font-size: 132px; font-weight: 900; line-height: 1.0; letter-spacing: -0.055em; }
h2 { font-size: 76px; font-weight: 800; line-height: 1.08; letter-spacing: -0.045em; }
.sub { font-size: 34px; color: #525252; line-height: 1.35; margin-top: 28px; letter-spacing: -0.02em; }
.g { background: linear-gradient(90deg, #3b82f6, #8b5cf6 55%, #d946ef); -webkit-background-clip: text; background-clip: text; color: transparent; }
.pill { display: inline-flex; align-items: center; gap: 14px; border-radius: 999px; height: 92px; padding: 0 40px; font-size: 44px; font-weight: 800; letter-spacing: -0.03em; }
.pk { background: #171717; color: #fafafa; }
.pw { background: #fff; color: #171717; border: 3px solid #171717; }
.pb { background: #2563eb; color: #fff; }
.row { display: flex; flex-wrap: wrap; gap: 16px; }
.kicker { font-size: 26px; font-weight: 800; color: #2563eb; margin-bottom: 20px; letter-spacing: 0; }
.mono { font-family: ui-monospace, Menlo, monospace; letter-spacing: -0.02em; }
.body { flex: 1; display: flex; flex-direction: column; justify-content: center; padding-bottom: 90px; }
.body > :first-child { margin-top: 0 !important; }
`;

const shell = (n, body, { next = true } = {}) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="frame">
<div class="top"><span class="series">PDF vs 웹 이력서</span><span><b style="color:#171717">${n}</b> / ${TOTAL}</span></div>
<div class="body">${body}</div>
<div class="bottom"><div class="mark">어썸<img src="../badge.png" alt=""></div>${next ? `<div class="next">넘겨 보기 <b>→</b></div>` : `<div class="next">링크는 프로필에 있어요</div>`}</div>
</div></body></html>`;

const sticker = (t, x, y, rot, cls = "pw", size = 30) =>
  `<div class="pill ${cls} mono" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);height:70px;font-size:${size}px;font-weight:600;padding:0 30px">${t}</div>`;

const slides = [];

// 1 · 훅 — 초대형 타이포 + 파일명 스티커
slides.push(shell(1, `
<div style="position:relative;height:330px;margin-top:40px">
  ${sticker("이력서_최종.pdf", 0, 40, -5)}
  ${sticker("이력서_최종_수정.pdf", 360, 0, 4)}
  ${sticker("이력서_진짜최종.pdf", 260, 170, -3, "pk")}
</div>
<div style="margin-top:60px">
  <div class="mega">이력서 PDF,<br><span class="g">아직도</span><br>첨부하세요?</div>
  <p class="sub">링크 하나로 끝내는 방법을 알려드릴게요.</p>
</div>`));

// 2 · 공감 — 파일명을 알약 단어로 쪼개기 (L8)
slides.push(shell(2, `
<div style="margin-top:150px" class="row">
  <span class="pill pw mono">이력서</span><span class="pill pk mono">_최종</span>
  <span class="pill pw mono">_수정</span><span class="pill pb mono">_진짜최종</span><span class="pill pw mono">.pdf</span>
</div>
<h2 style="margin-top:120px">고칠 때마다<br>다시 보내는 이력서,<br><span class="g">지겹지 않으세요?</span></h2>
<p class="sub">파일은 보낸 순간부터 옛날 버전이 돼요.</p>`));

// 3 · 팁① — PDF vs LINK 대형 대비
const cmp = [["열어 봐야 보여요", "누르면 바로 보여요"], ["고치면 다시 보내야 해요", "고친 내용은 원할 때 반영돼요"], ["모바일에선 작게 보여요", "모바일 화면까지 맞춰져요"], ["첨부할 곳이 정해져 있어요", "지원서·커피챗·프로필 어디든"]];
slides.push(shell(3, `
<div style="margin-top:60px"><div class="kicker">TIP 1</div><h2>같은 이력서,<br><span class="g">다른 첫인상</span></h2></div>
<div style="display:grid;grid-template-columns:1fr 1fr;column-gap:40px;margin-top:56px">
  <div style="font-size:120px;font-weight:900;letter-spacing:-0.06em;color:#d4d4d4;line-height:1">PDF</div>
  <div style="font-size:120px;font-weight:900;letter-spacing:-0.06em;color:#2563eb;line-height:1">LINK</div>
  ${cmp.map(([a, b]) => `<div style="border-top:3px solid #e5e5e5;padding:32px 0;font-size:34px;color:#a3a3a3;text-decoration:line-through;text-decoration-thickness:2px">${a}</div>
  <div style="border-top:3px solid #171717;padding:32px 0;font-size:34px;font-weight:700">${b}</div>`).join("")}
</div>`));

// 4 · 팁② — 거대 숫자 + 알약 단계
slides.push(shell(4, `
<div style="margin-top:40px;display:flex;align-items:flex-end;gap:10px">
  <div style="font-size:440px;font-weight:900;line-height:.78;letter-spacing:-0.07em;color:transparent;-webkit-text-stroke:5px #171717">3</div>
  <h2 style="padding-bottom:20px">단계면<br><span class="g">충분해요</span></h2>
</div>
<div style="margin-top:110px;display:flex;flex-direction:column;gap:22px">
  ${[["올리기", "PDF·Word·URL을 올리면 AI가 초안을 만들어요", "pw"], ["고르기", "템플릿과 강조색을 고르고 모바일 화면도 확인해요", "pk"], ["공유하기", "배포 버튼 한 번이면 공유 링크가 생겨요", "pb"]].map(([h, d, c], i) => `
  <div style="display:flex;align-items:center;gap:28px"><span class="pill ${c}" style="flex:none;min-width:290px;justify-content:center">${String(i + 1).padStart(2, "0")} ${h}</span><span style="font-size:31px;color:#404040;line-height:1.3">${d}</span></div>`).join("")}
</div>`));

// 5 · 팁③ — 큰 체크 리스트
const checks = [["AI 초안 내용 확인하기", "AI가 정리한 초안은 틀릴 수 있어요"], ["연락처 공개 범위 정하기", "보여줄 연락처는 직접 골라요"], ["검색엔진 노출 고르기", "검색에 나올지 말지 선택해요"], ["모바일 화면 확인하기", "폰에서 어떻게 보이는지 미리 봐요"]];
slides.push(shell(5, `
<div style="margin-top:60px"><div class="kicker">TIP 3</div><h2>링크 보내기 전,<br><span class="g">이것만</span> 확인해요</h2></div>
<div style="margin-top:64px">
${checks.map(([h, d]) => `<div style="display:flex;gap:30px;align-items:flex-start;border-top:3px solid #171717;padding:30px 0">
  <div style="flex:none;width:60px;height:60px;border-radius:16px;background:#2563eb;display:flex;align-items:center;justify-content:center">
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>
  <div><div style="font-size:40px;font-weight:800">${h}</div><div style="font-size:28px;color:#525252;margin-top:8px">${d}</div></div></div>`).join("")}
</div>`));

// 6 · 어썸me 연결 — 템플릿 이름 알약 클라우드
slides.push(shell(6, `
<div style="margin-top:60px"><h2>템플릿 9가지,<br><span class="g">고르기만</span> 하세요</h2>
<p class="sub">어썸me에 이력서를 올리면 웹 이력서 초안이 만들어져요.<br>분위기는 템플릿과 강조색으로 바꿔요.</p></div>
<div class="row" style="margin-top:80px;gap:18px">
  ${TEMPLATES.map(([n, c], i) => `<span class="pill ${i % 3 === 1 ? "pk" : "pw"}" style="height:96px;font-size:42px"><span style="width:30px;height:30px;border-radius:50%;background:${c};flex:none;${i % 3 === 1 ? "" : "box-shadow:0 0 0 2px #171717 inset"}"></span>${n}</span>`).join("")}
</div>`));

// 7 · CTA — 알약 문장
slides.push(shell(7, `
<div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:110px">
  <div class="row" style="gap:18px">
    <span class="pill pw" style="height:120px;font-size:62px;padding:0 50px">내</span>
    <span class="pill pk" style="height:120px;font-size:62px;padding:0 50px">이력서,</span>
    <span class="pill pk" style="height:120px;font-size:62px;padding:0 50px">링크</span>
    <span class="pill pw" style="height:120px;font-size:62px;padding:0 50px">하나로</span>
    <span class="pill pw" style="height:120px;font-size:62px;padding:0 50px"><span class="g">딸깍!</span></span>
  </div>
  <p class="sub" style="margin-top:56px">PDF·Word·URL 무엇이든 올리면 시작돼요.</p>
  <div style="margin-top:56px;display:flex;gap:24px;align-items:center">
    <div style="height:100px;padding:0 60px;border-radius:999px;background:#2563eb;color:#fff;display:flex;align-items:center;font-size:38px;font-weight:800;box-shadow:0 18px 40px rgba(37,99,235,.30)">무료로 만들기 ↗</div>
    <div style="font-size:30px;color:#525252;line-height:1.3">프로필 링크에서<br>바로 시작해 보세요</div>
  </div>
</div>`, { next: false }));

(async () => {
await BRAND.writeBadge(path.join(DIR, "badge.png"), B);
fs.mkdirSync(path.join(DIR, "html-b"), { recursive: true });
slides.forEach((html, i) => {
  const f = path.join(DIR, "html-b", `card-0${i + 1}.html`);
  fs.writeFileSync(f, BRAND.apply(html, B));
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1080,1350",
    `--screenshot=${path.join(DIR, "..", `card-0${i + 1}.png`)}`, "file://" + f], { stdio: "ignore" });
});
console.log("ok", slides.length);
})();
