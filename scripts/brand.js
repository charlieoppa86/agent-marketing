// agent-marketing 공용 도우미: 브랜드 설정(_context/brand.json) 읽기, 색·로고 치환, Chrome 찾기, 로고 배지 생성
// 스캐폴드와 같은 폴더(source/)로 복사해서 require("./brand.js")로 쓴다.
const fs = require("fs");
const path = require("path");

// 스캐폴드가 기본으로 쓰는 팔레트 (예시 브랜드 어썸me의 다크 테마). brand.json이 이 값을 덮어쓴다.
const DEFAULT = {
  name: "Brand",
  url: "https://example.com",
  operator: "",
  lang: "ko",
  font: "Pretendard",
  logo: { text: "Brand", badge: "", image: "" },
  colors: {
    bg: "#0c0d11", surface: "#14161b", line: "#252830", ring: "#343843",
    title: "#f1f2f5", body: "#e2e4e9", sub: "#acb1bb", mute: "#8d939f",
    accent: "#2563eb", accentLight: "#3b82f6",
    gradient: ["#3b82f6", "#8b5cf6", "#d946ef"],
  },
  capture: { pages: [["home", "/"]] },
};
const BASE_COLORS = DEFAULT.colors;

function findBrandFile(start = process.cwd()) {
  if (process.env.BRAND_JSON && fs.existsSync(process.env.BRAND_JSON)) return process.env.BRAND_JSON;
  let dir = path.resolve(start);
  for (;;) {
    const f = path.join(dir, "_context", "brand.json");
    if (fs.existsSync(f)) return f;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function loadBrand(start) {
  const file = findBrandFile(start);
  const user = file ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const b = { ...DEFAULT, ...user, logo: { ...DEFAULT.logo, ...(user.logo || {}) }, colors: { ...DEFAULT.colors, ...(user.colors || {}) }, capture: { ...DEFAULT.capture, ...(user.capture || {}) } };
  b.file = file;
  b.root = file ? path.dirname(path.dirname(file)) : process.cwd();
  return b;
}

function findChrome() {
  const c = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium",
  ].filter(Boolean);
  const hit = c.find((p) => fs.existsSync(p));
  if (!hit) throw new Error("Chrome/Chromium을 찾지 못했어요. CHROME_PATH 환경 변수로 경로를 알려 주세요.");
  return hit;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// HTML 문자열의 기본 팔레트를 브랜드 팔레트로 바꾼다 (그라데이션 → 단색 순서).
function applyPalette(html, b) {
  const [g0, g1, g2] = b.colors.gradient;
  const [d0, d1, d2] = BASE_COLORS.gradient;
  html = html.replace(new RegExp(`${esc(d0)}(\\s*,\\s*)${esc(d1)}(\\s*\\d*%?\\s*,\\s*)${esc(d2)}`, "gi"), `${g0}$1${g1}$2${g2}`);
  for (const k of ["bg", "surface", "line", "ring", "title", "body", "sub", "mute", "accent", "accentLight"]) {
    if (b.colors[k] && b.colors[k].toLowerCase() !== BASE_COLORS[k].toLowerCase()) {
      html = html.replace(new RegExp(esc(BASE_COLORS[k]), "gi"), b.colors[k]);
    }
  }
  // 보조 톤 (카드 강조면·테두리)
  html = html.replace(/#1b1d24/gi, b.colors.surface).replace(/#151b2e/gi, b.colors.surface).replace(/#1e3a8a/gi, b.colors.accent);
  // rgba() 글로우·그림자: 바이올렛 글로우 → gradient[1], 남색 글로우·블루 그림자 → accent
  const rgb = (h) => { const n = parseInt(h.replace("#", ""), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
  html = html.replace(/rgba\(\s*139\s*,\s*92\s*,\s*246\s*,/g, `rgba(${rgb(b.colors.gradient[1])},`)
    .replace(/rgba\(\s*30\s*,\s*58\s*,\s*138\s*,/g, `rgba(${rgb(b.colors.accent)},`)
    .replace(/rgba\(\s*37\s*,\s*99\s*,\s*235\s*,/g, `rgba(${rgb(b.colors.accent)},`);
  return html.replace(/font-family:\s*"Pretendard"/g, `font-family: "${b.font}"`);
}

// 스캐폴드의 워드마크(예시: 어썸 + me 배지)를 브랜드 로고로 바꾼다.
function applyLogo(html, b) {
  const text = b.logo.image ? "" : (b.logo.text || b.name);
  return html.replace(/어썸(<img src="\.\.\/badge\.png")/g, `${text}$1`);
}

const apply = (html, b) => applyLogo(applyPalette(html, b), b);

// 로고 배지 PNG: brand.logo.image가 있으면 복사, 없으면 그라데이션 사각형 + badge 글자로 생성
async function writeBadge(dest, b) {
  if (b.logo.image) {
    const src = path.isAbsolute(b.logo.image) ? b.logo.image : path.join(b.root, b.logo.image);
    fs.copyFileSync(src, dest);
    return dest;
  }
  const sharp = require("sharp");
  const [g0, g1, g2] = b.colors.gradient;
  const t = (b.logo.badge || "").replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g0}"/><stop offset="0.5" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient></defs>
  <rect width="512" height="512" rx="112" fill="url(#g)"/>
  ${t ? `<text x="256" y="338" text-anchor="middle" font-family="Helvetica Neue, Arial" font-style="italic" font-weight="800" font-size="${t.length > 2 ? 180 : 250}" fill="#ffffff">${t}</text>` : ""}
  </svg>`;
  await sharp(Buffer.from(svg)).png().toFile(dest);
  return dest;
}

module.exports = { DEFAULT, loadBrand, findChrome, applyPalette, applyLogo, apply, writeBadge };
