// 어썸me 서비스 소개서 — pptxgenjs structured deck
// Usage: node build.js <out.pptx>
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const lu = require("react-icons/lu");
// apply_theme.js comes from the pptx skill; render.sh finds it and passes APPLY_THEME
const { applyTheme } = require(process.env.APPLY_THEME);

const OUT = process.argv[2] || "deck.pptx";
const TOTAL = 12;

// ---- Theme: _context/design-style-guide.md 2장 (다크 테마) ----
// 브랜드 설정 (_context/brand.json) — 같은 폴더의 brand.js가 찾는다
const BRAND = require("./brand.js");
const B = BRAND.loadBrand(__dirname);
const hx = (c) => c.replace("#", "").toUpperCase();
const THEME = {
  name: "aweso-me Dark",
  headFontFace: B.font,
  bodyFontFace: B.font,
  colors: {
    dk1: hx(B.colors.bg), // 페이지 배경 neutral-50
    lt1: hx(B.colors.title), // 제목 텍스트 neutral-900
    dk2: hx(B.colors.surface), // surface (카드)
    lt2: hx(B.colors.sub), // 서브카피 neutral-600
    accent1: hx(B.colors.accent), // Primary Action
    accent2: hx(B.colors.gradient[1]), // Brand Violet
    accent3: hx(B.colors.gradient[2]), // Brand Fuchsia
    accent4: hx(B.colors.accentLight), // Brand Blue
    accent5: hx(B.colors.ring), // 테두리 neutral-300
    accent6: hx(B.colors.mute), // 보조 텍스트 neutral-500
    hlink: hx(B.colors.accentLight),
    folHlink: hx(B.colors.gradient[1]),
  },
};
const HEX = THEME.colors;
const GRAD_TEXT = "8B5CF7"; // sentinel → post-processed into the brand gradient (text only)
const DIVIDER = hx(B.colors.line);
const BODY = hx(B.colors.body);

// 템플릿 9종 기본 강조색 (design-style-guide 2.4) — 데이터 색이라 hex 그대로 사용
const TEMPLATES = [
  ["Spotlight", "FACC15"], ["Minimal", "0F766E"], ["Swiss", "E5322D"],
  ["Brutal", "FF5FA2"], ["Bento", "2563EB"], ["Dark Timeline", "8B5CF6"],
  ["Noir", "C6F432"], ["Aurora", "A855F7"], ["Terminal", "22C55E"],
];

const UTM = "utm_source=deck&utm_medium=presentation&utm_campaign=service-intro";
const SITE = B.url.replace(/\/$/, "");
const URL_HOME = `${SITE}/?${UTM}`;
const URL_EXAMPLE = `${SITE}/example?${UTM}`; // 예시 브랜드의 페이지 — 브랜드에 맞게 바꾸기
const URL_LOUNGE = `${SITE}/coffee-chat?${UTM}`; // 예시 브랜드의 페이지 — 브랜드에 맞게 바꾸기

async function icon(Comp, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = "어썸me 서비스 소개서";
  pres.author = B.operator || B.name;
  pres.company = (B.operator || B.name).replace(/&/g, "&amp;");
  const C = pres.SchemeColor;

  // ---------- Layouts ----------
  const header = [
    { text: { text: `${B.name} — 서비스 소개서`, options: { x: 0.6, y: 0.32, w: 3.5, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, charSpacing: 1 } } },
  ];

  pres.defineSlideMaster({
    title: "AWE_COVER",
    background: { path: "assets/glow_cover.jpg" },
    objects: [],
  });
  pres.defineSlideMaster({
    title: "AWE_CONTENT",
    background: { color: HEX.dk1 },
    objects: [
      ...header,
      { placeholder: { options: { name: "label", type: "body", x: 5.17, y: 0.32, w: 3.0, h: 0.3, fontSize: 10, color: C.accent4, align: "center", margin: 0, bold: true }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.95, w: 6.6, h: 1.55, fontSize: 36, bold: true, color: C.background1, align: "left", valign: "top", margin: 0, lineSpacingMultiple: 1.05 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "AWE_END",
    background: { path: "assets/glow_end.jpg" },
    objects: [...header],
  });

  // ---------- helpers ----------
  const T = (s, opts = {}) => ({ text: s, options: opts });
  const G = (s) => ({ text: s, options: { color: GRAD_TEXT } }); // brand-gradient run
  let n = 0;
  const nm = (k) => `${k}-${++n}`;

  function card(slide, x, y, w, h, { fill = C.text2, line = C.accent5, r = 0.18, name = "card" } = {}) {
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: r, fill: { color: fill }, line: line ? { color: line, width: 0.75 } : { type: "none" }, objectName: nm(name) });
  }
  function pill(slide, x, y, w, h, text, { fill = null, line = C.accent5, color = C.background2, size = 11, bold = false, link = null, name = "chip" } = {}) {
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: h / 2, fill: fill ? { color: fill } : { type: "none" }, line: line ? { color: line, width: 0.75 } : { type: "none" }, objectName: nm(name + "-bg") });
    const opts = { x, y, w, h, fontSize: size, color, bold, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: nm(name) };
    if (link) opts.hyperlink = { url: link };
    slide.addText(text, opts);
  }
  function rule(slide, x, y, w, color = DIVIDER) {
    slide.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: 0.75 }, objectName: nm("divider") });
  }
  // mini resume preview (design guide: "템플릿이 주인공")
  function mockResume(slide, x, y, w, h, accent, { bg = C.text2, line = C.accent5, r = 0.14, light = false } = {}) {
    card(slide, x, y, w, h, { fill: bg, line, r, name: "resume-mock" });
    const p = Math.min(w, h) * 0.12;
    const av = Math.min(w, h) * 0.22;
    const bar = light ? "D4D4D8" : DIVIDER;
    slide.addShape(pres.shapes.OVAL, { x: x + p, y: y + p, w: av, h: av, fill: { color: accent }, line: { type: "none" }, objectName: nm("mock-avatar") });
    const tx = x + p + av + p * 0.7;
    const tw = w - (tx - x) - p;
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx, y: y + p + av * 0.12, w: tw * 0.8, h: av * 0.3, rectRadius: av * 0.15, fill: { color: light ? "27272A" : HEX.lt1 }, line: { type: "none" }, objectName: nm("mock-name") });
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: tx, y: y + p + av * 0.58, w: tw * 0.5, h: av * 0.22, rectRadius: av * 0.11, fill: { color: accent }, line: { type: "none" }, objectName: nm("mock-role") });
    const ly0 = y + p * 2 + av;
    const lh = Math.max(0.05, h * 0.045);
    const rows = Math.max(2, Math.floor((y + h - p - ly0) / (lh * 2.6)));
    for (let i = 0; i < rows; i++) {
      const wf = [0.92, 0.78, 0.86, 0.6, 0.82, 0.7][i % 6];
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + p, y: ly0 + i * lh * 2.6, w: (w - 2 * p) * wf, h: lh, rectRadius: lh / 2, fill: { color: bar }, line: { type: "none" }, objectName: nm("mock-line") });
    }
  }
  function iconCircle(slide, data, x, y, d, { fill = C.text2, line = C.accent5 } = {}) {
    slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: line ? { color: line, width: 0.75 } : { type: "none" }, objectName: nm("icon-bg") });
    const s = d * 0.5;
    slide.addImage({ data, x: x + (d - s) / 2, y: y + (d - s) / 2, w: s, h: s, objectName: nm("icon") });
  }
  let page = 1;
  const pageNo = (s) => {
    page += 1;
    s.addText([T(String(page).padStart(2, "0"), { color: C.background1 }), T(` / ${String(TOTAL).padStart(2, "0")}`, { color: C.accent6 })], { x: 11.73, y: 0.32, w: 1.0, h: 0.3, fontSize: 10, align: "right", margin: 0, isTextBox: true, objectName: "page-no" });
  };
  const content = (section, label) => {
    const s = pres.addSlide({ masterName: "AWE_CONTENT", sectionTitle: section });
    s.addText(label, { placeholder: "label" });
    pageNo(s);
    return s;
  };
  // invisible click target so link text isn't underlined
  const linkArea = (s, x, y, w, h, url) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: HEX.dk1, transparency: 100 }, line: { type: "none" }, hyperlink: { url }, objectName: nm("link-area") });

  // icons
  const I = {
    upload: await icon(lu.LuUpload, HEX.lt1),
    layout: await icon(lu.LuLayoutTemplate, HEX.lt1),
    link: await icon(lu.LuLink, HEX.lt1),
    coffee: await icon(lu.LuCoffee, HEX.lt1),
    files: await icon(lu.LuFiles, HEX.lt1),
    clock: await icon(lu.LuClock, HEX.lt1),
    send: await icon(lu.LuSend, HEX.lt1),
    info: await icon(lu.LuInfo, HEX.accent4),
    shield: await icon(lu.LuShieldCheck, HEX.accent4),
    brief: await icon(lu.LuBriefcase, HEX.lt1),
    palette: await icon(lu.LuPalette, HEX.lt1),
    code: await icon(lu.LuCode, HEX.lt1),
    grad: await icon(lu.LuGraduationCap, HEX.lt1),
    arrow: await icon(lu.LuArrowRight, HEX.accent6),
    arrowUR: await icon(lu.LuArrowUpRight, HEX.lt1),
    file: await icon(lu.LuFileText, HEX.accent6),
  };

  // ======================= 01 표지 =======================
  pres.addSection({ title: "표지" });
  {
    const s = pres.addSlide({ masterName: "AWE_COVER", sectionTitle: "표지" });
    // logo: 어썸 + me badge
    s.addText(B.logo.image ? "" : (B.logo.text || B.name), { x: 0.6, y: 0.48, w: 0.75, h: 0.46, fontSize: 22, bold: true, color: C.background1, margin: 0, valign: "middle", isTextBox: true, objectName: "logo-text" });
    s.addImage({ path: "assets/badge.png", x: 1.2, y: 0.5, w: 0.42, h: 0.42, altText: "어썸me 로고 배지", objectName: "logo-badge" });
    s.addText("SERVICE INTRODUCTION  ·  2026.12", { x: 8.73, y: 0.58, w: 4.0, h: 0.3, fontSize: 10, color: C.accent6, align: "right", margin: 0, charSpacing: 1, isTextBox: true, objectName: "cover-meta" });

    s.addText("웹 이력서 빌더 · 서비스 소개서", { x: 0.6, y: 2.05, w: 6, h: 0.35, fontSize: 14, bold: true, color: C.accent4, margin: 0, isTextBox: true, objectName: "cover-kicker" });
    s.addText([T("PDF부터 링크까지,", { breakLine: true }), G("웹 이력서로"), T(" 딸깍!")], {
      x: 0.6, y: 2.5, w: 7.6, h: 2.1, fontSize: 54, bold: true, color: C.background1, margin: 0, valign: "top", lineSpacingMultiple: 1.08, isTextBox: true, objectName: "cover-headline",
    });
    s.addText("PDF·Word·URL 이력서를 올리면, 링크로 공유하는 웹 이력서가 돼요.", { x: 0.6, y: 4.75, w: 6.8, h: 0.7, fontSize: 16, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: "cover-sub" });

    const tags = ["업로드 → AI 초안", "템플릿 9종", "링크 공유", "커피챗 라운지"];
    let tx = 0.6;
    tags.forEach((t) => { const w = 0.28 + t.length * 0.135; pill(s, tx, 5.85, w, 0.38, t, { size: 11, name: "cover-tag" }); tx += w + 0.15; });
    s.addText(B.operator ? `운영 ${B.operator}` : "", { x: 0.6, y: 6.78, w: 3, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, isTextBox: true, objectName: "cover-operator" });

    // template previews: desktop + mobile
    mockResume(s, 8.25, 1.55, 4.45, 3.35, HEX.accent2);
    pill(s, 8.45, 4.38, 1.35, 0.32, "Dark Timeline", { size: 9, color: C.background1, line: C.accent5, fill: C.text1 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 11.0, y: 3.35, w: 1.75, h: 3.45, rectRadius: 0.3, fill: { color: "000000" }, line: { color: C.accent5, width: 1 }, objectName: "phone-frame" });
    mockResume(s, 11.1, 3.5, 1.55, 3.15, "C6F432", { r: 0.22, bg: C.text2, line: null });
    pill(s, 9.1, 5.35, 1.6, 0.32, "모바일 미리보기", { size: 9, color: C.background2 });
    s.addNotes("표지. 슬로건 'PDF부터 링크까지, 웹 이력서로 딸깍!'은 사이트 히어로 카피 그대로입니다. 오른쪽은 실제 화면이 아닌 템플릿 미리보기 일러스트(데스크톱 + 모바일)입니다. 실제 캡처로 바꿀 때는 예시 이력서(가상 인물)임을 표기하세요.");
  }

  // ======================= 02 한눈에 보기 =======================
  pres.addSection({ title: "소개" });
  {
    const s = content("소개", "01 — 한눈에 보기");
    s.addText([T("내 이력서를 링크 하나로", { breakLine: true }), G("눈에 띄게"), T(" 보여줘요")], { placeholder: "title" });
    s.addText("어썸me는 PDF·Word·URL 이력서를 웹 이력서로 바꿔 주는 웹 이력서 빌더예요. 기업 커피챗 신청 링크를 모은 커피챗 라운지도 함께 운영해요.", {
      x: 0.6, y: 2.65, w: 5.9, h: 0.95, fontSize: 15, color: C.background2, margin: 0, valign: "top", lineSpacingMultiple: 1.2, isTextBox: true, objectName: "overview-body",
    });
    const items = [
      ["01", "웹 이력서 빌더", "올리면 웹 이력서가 돼요"],
      ["02", "AI 초안", "항목별로 정리해 줘요"],
      ["03", "템플릿 9종", "강조색·다크 모드까지"],
      ["04", "커피챗 라운지", "기업 신청 링크를 모았어요"],
    ];
    items.forEach(([no, h, d], i) => {
      const x = 0.6 + (i % 2) * 3.05, y = 4.05 + Math.floor(i / 2) * 1.35;
      rule(s, x, y, 2.8);
      s.addText(no, { x, y: y + 0.15, w: 0.5, h: 0.3, fontSize: 11, color: C.accent4, bold: true, margin: 0, isTextBox: true, objectName: nm("ov-no") });
      s.addText(h, { x: x + 0.5, y: y + 0.12, w: 2.3, h: 0.36, fontSize: 16, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("ov-head") });
      s.addText(d, { x: x + 0.5, y: y + 0.52, w: 2.3, h: 0.6, fontSize: 12, color: C.accent6, margin: 0, valign: "top", isTextBox: true, objectName: nm("ov-desc") });
    });
    // browser mock with share link
    card(s, 7.35, 0.95, 5.38, 5.6, { fill: C.text2, r: 0.22, name: "browser" });
    [0, 1, 2].forEach((i) => s.addShape(pres.shapes.OVAL, { x: 7.6 + i * 0.22, y: 1.2, w: 0.13, h: 0.13, fill: { color: C.accent5 }, line: { type: "none" }, objectName: nm("browser-dot") }));
    pill(s, 8.45, 1.1, 3.3, 0.34, "aweso.me/r/me", { size: 11, color: C.background1, fill: C.text1, line: C.accent5, name: "url" });
    mockResume(s, 7.6, 1.7, 4.88, 4.6, HEX.accent1, { bg: C.text1 });
    s.addText("FIG. 01  공유 링크 형식 예시 (일러스트)", { x: 7.35, y: 6.7, w: 5.38, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, isTextBox: true, objectName: "fig-caption" });
    s.addNotes("핵심 약속: 내 이력서를 링크 하나로, 눈에 띄게. (brand-guidelines 6장) 공유 링크는 사이트 안내 형식 aweso.me/r/... 를 따랐습니다. 정식 도메인 사용 여부는 확인 필요 항목입니다.");
  }

  // ======================= 03 문제 =======================
  {
    const s = content("소개", "02 — 문제");
    s.addText([T("이력서를 보내는 일,", { breakLine: true }), G("생각보다"), T(" 번거로워요")], { placeholder: "title" });
    const probs = [
      [I.files, "01  뻔해요", "PDF·Word 이력서는 다 비슷해 보여요. 눈에 띄기 어려워요."],
      [I.clock, "02  번거로워요", "웹 이력서나 포트폴리오 사이트를 직접 만들기엔 시간이 많이 들어요."],
      [I.send, "03  공유가 불편해요", "고칠 때마다 새 파일을 다시 보내야 해요. 제출용 PDF와 따로 공유할 방법이 필요해요."],
    ];
    probs.forEach(([ic, h, d], i) => {
      const y = 2.85 + i * 1.3;
      rule(s, 0.6, y, 6.3);
      iconCircle(s, ic, 0.6, y + 0.22, 0.7);
      s.addText(h, { x: 1.55, y: y + 0.2, w: 5.3, h: 0.38, fontSize: 17, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("prob-head") });
      s.addText(d, { x: 1.55, y: y + 0.6, w: 5.3, h: 0.55, fontSize: 14, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: nm("prob-desc") });
    });
    // file pile visual
    const files = ["이력서_최종.pdf", "이력서_최종_수정.pdf", "이력서_진짜최종.docx"];
    files.forEach((f, i) => {
      const x = 7.4 + i * 0.55, y = 1.35 + i * 1.25;
      card(s, x, y, 4.2, 2.05, { fill: i === 2 ? hx(B.colors.surface) : C.text2, line: C.accent5, r: 0.16, name: "file" });
      s.addImage({ data: I.file, x: x + 0.3, y: y + 0.3, w: 0.45, h: 0.45, objectName: nm("file-icon") });
      s.addText(f, { x: x + 0.9, y: y + 0.32, w: 3.1, h: 0.4, fontSize: 14, color: C.background1, margin: 0, isTextBox: true, objectName: nm("file-name") });
      [0.92, 0.7, 0.82].forEach((wf, k) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: y + 1.0 + k * 0.28, w: 3.6 * wf, h: 0.1, rectRadius: 0.05, fill: { color: DIVIDER }, line: { type: "none" }, objectName: nm("file-line") }));
    });
    s.addNotes("근거: business-context 2장 '해결하는 문제'. 파일명은 버전 관리 문제를 보여 주는 일러스트이며 실제 사용자 파일이 아닙니다.");
  }

  // ======================= 04 해결 (허브) =======================
  pres.addSection({ title: "제품" });
  {
    const s = content("제품", "03 — 해결");
    s.addText([T("이력서부터 커피챗 기업까지", { breakLine: true }), G("한곳에서"), T(" 해요")], { placeholder: "title" });
    s.addText("빌더로 이력서를 만들고, 라운지에서 기업이 공개한 신청 링크를 찾아요.", { x: 8.13, y: 1.0, w: 4.6, h: 0.7, fontSize: 14, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: "hub-lead" });
    // cross lines through center
    const cx = 6.67, cy = 4.55;
    s.addShape(pres.shapes.LINE, { x: 2.0, y: cy, w: 9.33, h: 0, line: { color: C.accent5, width: 0.75 }, objectName: "hub-h" });
    s.addShape(pres.shapes.LINE, { x: cx, y: 2.65, w: 0, h: 3.9, line: { color: C.accent5, width: 0.75 }, objectName: "hub-v" });
    const boxes = [
      [0.6, 2.75, "01", "업로드 → AI 초안", "PDF·DOCX·URL을 올리면 초안이 만들어져요", I.upload, false],
      [8.73, 2.75, "02", "템플릿 9종 + 강조색", "라이트/다크, 데스크톱·모바일 미리보기", I.layout, false],
      [0.6, 4.95, "03", "링크 공유 + 연락 요청", "배포 한 번으로 공유 링크가 생겨요", I.link, false],
      [8.73, 4.95, "04", "커피챗 라운지", "기업이 공개한 신청 링크를 모았어요", I.coffee, true],
    ];
    boxes.forEach(([x, y, no, h, d, ic, hi]) => {
      card(s, x, y, 4.0, 1.6, { fill: hi ? C.accent1 : C.text2, line: hi ? null : C.accent5, r: 0.18, name: "hub-box" });
      s.addImage({ data: ic, x: x + 0.3, y: y + 0.3, w: 0.38, h: 0.38, objectName: nm("hub-icon") });
      s.addText(no, { x: x + 3.3, y: y + 0.3, w: 0.45, h: 0.35, fontSize: 14, bold: true, color: hi ? C.background1 : C.accent4, align: "right", margin: 0, isTextBox: true, objectName: nm("hub-no") });
      s.addText(h, { x: x + 0.3, y: y + 0.78, w: 3.5, h: 0.36, fontSize: 16, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("hub-head") });
      s.addText(d, { x: x + 0.3, y: y + 1.12, w: 3.5, h: 0.35, fontSize: 12, color: hi ? C.background1 : C.background2, margin: 0, isTextBox: true, objectName: nm("hub-desc") });
    });
    // core
    const d = 2.3;
    s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: C.text1 }, line: { color: C.accent1, width: 6 }, objectName: "hub-core" });
    s.addText([T("THE CORE", { fontSize: 9, color: C.accent6, breakLine: true }), T("내 이력서", { fontSize: 20, bold: true, color: C.background1, breakLine: true }), T("링크 하나", { fontSize: 20, bold: true, color: C.background1 })], {
      x: cx - d / 2, y: cy - d / 2, w: d, h: d, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "hub-core-text",
    });
    s.addNotes("두 개의 유입 엔진(business-context 5장): 빌더로 만든 링크가 확산되고, 커피챗 라운지에서 기업을 찾던 구직자가 빌더로 넘어옵니다. 커피챗 라운지 기업은 제휴사가 아닙니다.");
  }

  // ======================= 05 작동 방식 =======================
  {
    const s = content("제품", "04 — 작동 방식");
    s.addText([G("세 단계"), T("면", { breakLine: true }), T("충분해요")], { placeholder: "title" });
    s.addText("로그인 없이도 만들어 볼 수 있어요. 배포하고 어디서든 관리하려면 구글 계정으로 로그인해요.", { x: 7.53, y: 1.0, w: 5.2, h: 0.7, fontSize: 14, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: "how-lead" });
    const steps = [
      ["01", "STEP · UPLOAD", "올리기", "PDF·DOCX 파일이나 URL을 올리면 AI가 항목별로 정리해 이력서 초안을 만들어요."],
      ["02", "STEP · DESIGN", "고르기", "템플릿 9종과 강조색, 라이트/다크를 고르고 데스크톱·모바일 화면을 바로 확인해요."],
      ["03", "STEP · SHARE", "공유하기", "배포 버튼 한 번이면 공유 링크가 생겨요. 지원서·커피챗·SNS 프로필에 붙여요."],
    ];
    const lineY = 4.0;
    s.addShape(pres.shapes.LINE, { x: 0.6, y: lineY, w: 12.13, h: 0, line: { color: C.accent5, width: 1 }, objectName: "how-line" });
    steps.forEach(([no, k, h, d], i) => {
      const x = 0.6 + i * 4.15;
      s.addText(k, { x, y: 2.75, w: 3.6, h: 0.25, fontSize: 9, color: C.accent6, margin: 0, charSpacing: 1, isTextBox: true, objectName: nm("how-kicker") });
      s.addText(no, { x, y: 3.0, w: 2, h: 0.8, fontSize: 48, bold: true, color: C.background1, margin: 0, valign: "bottom", isTextBox: true, objectName: nm("how-no") });
      s.addShape(pres.shapes.OVAL, { x, y: lineY - 0.12, w: 0.24, h: 0.24, fill: { color: i === 2 ? C.accent1 : C.text1 }, line: { color: i === 2 ? C.accent1 : C.background2, width: 1.25 }, objectName: nm("how-dot") });
      s.addText(h, { x, y: 4.35, w: 3.7, h: 0.4, fontSize: 18, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("how-head") });
      s.addText(d, { x, y: 4.85, w: 3.7, h: 1.0, fontSize: 14, color: C.background2, margin: 0, valign: "top", lineSpacingMultiple: 1.15, isTextBox: true, objectName: nm("how-desc") });
    });
    card(s, 0.6, 6.15, 12.13, 0.7, { fill: C.text2, line: C.accent5, r: 0.35, name: "how-note" });
    s.addImage({ data: I.info, x: 0.85, y: 6.33, w: 0.34, h: 0.34, objectName: "how-note-icon" });
    s.addText("AI가 만든 건 초안이에요. 공개하기 전에 내용을 한 번 확인해 주세요.", { x: 1.35, y: 6.15, w: 11.0, h: 0.7, fontSize: 14, color: C.background1, margin: 0, valign: "middle", isTextBox: true, objectName: "how-note-text" });
    s.addNotes("사이트 카피 '세 단계면 충분해요'. AI 가져오기는 초안을 만들며, 약관상 정확성을 보장하지 않으므로 공개 전 확인 안내를 꼭 함께 말합니다.");
  }

  // ======================= 06 템플릿 9종 =======================
  {
    const s = content("제품", "05 — 템플릿");
    s.addText([T("이력서 분위기,", { breakLine: true }), G("아홉 가지"), T(" 중에 골라요")], { placeholder: "title" });
    s.addText("템플릿을 고르면 데스크톱과 모바일 화면을 바로 보여드려요. 강조색은 직접 바꿀 수 있어요.", { x: 0.6, y: 2.65, w: 4.7, h: 1.0, fontSize: 15, color: C.background2, margin: 0, valign: "top", lineSpacingMultiple: 1.2, isTextBox: true, objectName: "tpl-body" });
    [["강조색 직접 선택", 1.9], ["라이트 / 다크", 1.55], ["데스크톱·모바일 미리보기", 2.55]].forEach(([t, w], i) => pill(s, 0.6, 4.0 + i * 0.55, w, 0.4, t, { size: 12, color: C.background1, name: "tpl-chip" }));
    s.addText("미리보기는 각 템플릿의 기본 강조색으로 표시했어요.", { x: 0.6, y: 6.55, w: 4.7, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, isTextBox: true, objectName: "tpl-caption" });
    const gx = 5.6, gy = 0.95, cw = 2.18, ch = 1.82, gap = 0.3;
    TEMPLATES.forEach(([name, col], i) => {
      const x = gx + (i % 3) * (cw + gap), y = gy + Math.floor(i / 3) * (ch + gap);
      mockResume(s, x, y, cw, ch - 0.42, col, { r: 0.12 });
      s.addShape(pres.shapes.OVAL, { x, y: y + ch - 0.27, w: 0.14, h: 0.14, fill: { color: col }, line: { type: "none" }, objectName: nm("tpl-swatch") });
      s.addText(name, { x: x + 0.22, y: y + ch - 0.33, w: 1.3, h: 0.26, fontSize: 12, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("tpl-name") });
      s.addText("#" + col, { x: x + 1.38, y: y + ch - 0.33, w: 0.8, h: 0.26, fontSize: 9, color: C.accent6, margin: 0, align: "right", fontFace: "Menlo", isTextBox: true, objectName: nm("tpl-hex") });
    });
    s.addNotes("템플릿 9종: Spotlight, Minimal, Swiss, Brutal, Bento, Dark Timeline, Noir, Aurora, Terminal. 썸네일은 실제 디자인이 아닌 강조색 일러스트입니다. 실제 템플릿 캡처로 교체하면 더 좋습니다(예시 이력서는 가상 인물임을 표기).");
  }

  // ======================= 07 공유와 신뢰 =======================
  {
    const s = content("제품", "06 — 공유와 신뢰");
    s.addText([G("공개 범위"), T("는", { breakLine: true }), T("내가 정해요")], { placeholder: "title" });
    s.addText("링크로 넓게 공유하되, 무엇을 누구에게 보여줄지는 이력서 주인이 정해요.", { x: 0.6, y: 2.65, w: 4.9, h: 0.95, fontSize: 15, color: C.background2, margin: 0, valign: "top", lineSpacingMultiple: 1.2, isTextBox: true, objectName: "trust-body" });
    card(s, 0.6, 4.25, 4.9, 2.6, { fill: C.text2, line: C.accent5, r: 0.18, name: "trust-data" });
    s.addImage({ data: I.shield, x: 0.9, y: 4.55, w: 0.42, h: 0.42, objectName: "trust-shield" });
    s.addText("데이터 처리", { x: 1.45, y: 4.55, w: 3.5, h: 0.42, fontSize: 14, bold: true, color: C.background1, margin: 0, valign: "middle", isTextBox: true, objectName: "trust-data-head" });
    s.addText([
      T("업로드한 원본 파일은 저장하지 않아요.", { bullet: true, breakLine: true }),
      T("AI 처리 내용은 학습에 쓰이지 않아요.", { bullet: true, breakLine: true }),
      T("이력서의 권리는 사용자에게 있어요.", { bullet: true }),
    ], { x: 0.9, y: 5.15, w: 4.4, h: 1.5, fontSize: 13, color: C.background2, margin: 0, valign: "top", paraSpaceAfter: 6, isTextBox: true, objectName: "trust-data-list" });

    const dims = [
      ["01", "링크 배포", "배포 버튼 한 번이면 나만의 공개 주소가 생겨요.", true],
      ["02", "원할 때만 반영", "고친 내용은 원할 때만 공개 이력서에 업데이트돼요.", false],
      ["03", "공개 범위 선택", "검색엔진 노출과 연락처 공개 범위를 직접 골라요.", false],
      ["04", "연락 요청", "연락 요청을 수락할 때만 연락처가 전달돼요.", false],
    ];
    dims.forEach(([no, h, d, hi], i) => {
      const x = 6.0 + (i % 2) * 3.44, y = 0.95 + Math.floor(i / 2) * 3.0;
      card(s, x, y, 3.29, 2.85, { fill: hi ? C.accent1 : C.text2, line: hi ? null : C.accent5, r: 0.18, name: "trust-card" });
      s.addText(no, { x: x + 0.3, y: y + 0.3, w: 1, h: 0.55, fontSize: 28, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("trust-no") });
      s.addText(h, { x: x + 0.3, y: y + 1.05, w: 2.7, h: 0.4, fontSize: 17, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("trust-head") });
      s.addText(d, { x: x + 0.3, y: y + 1.55, w: 2.7, h: 1.05, fontSize: 13, color: hi ? C.background1 : C.background2, margin: 0, valign: "top", lineSpacingMultiple: 1.15, isTextBox: true, objectName: nm("trust-desc") });
    });
    s.addNotes("근거: business-context 3.1, 7장. 개인정보 처리 표현은 방침과 맞춰야 합니다(Google Firebase·Vercel 서울 리전, Anthropic AI 처리 국외 이전 고지). '완벽', '100% 안전' 같은 표현은 쓰지 않습니다.");
  }

  // ======================= 08 커피챗 라운지 =======================
  pres.addSection({ title: "커피챗 라운지" });
  {
    const s = content("커피챗 라운지", "07 — 커피챗 라운지");
    s.addText([T("지원 전에,", { breakLine: true }), G("커피 한 잔 먼저"), T(" 나눠요")], { placeholder: "title" });
    s.addText("커피챗 라운지는 기업이 공개한 커피챗 신청 링크를 한곳에 모은 디렉터리예요. 지역과 분야로 찾고, 관심 기업을 담아 둘 수 있어요.", {
      x: 0.6, y: 2.65, w: 6.3, h: 1.0, fontSize: 15, color: C.background2, margin: 0, valign: "top", lineSpacingMultiple: 1.2, isTextBox: true, objectName: "cc-body",
    });
    const flow = ["라운지에서 기업 찾기", "기업 페이지에서 직접 신청", "웹 이력서 링크 함께 남기기"];
    flow.forEach((t, i) => {
      const y = 4.0 + i * 0.75;
      s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.5, h: 0.5, fill: { color: i === 2 ? C.accent1 : C.text2 }, line: i === 2 ? { type: "none" } : { color: C.accent5, width: 0.75 }, objectName: nm("cc-step-dot") });
      s.addText(String(i + 1), { x: 0.6, y, w: 0.5, h: 0.5, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: nm("cc-step-no") });
      s.addText(t, { x: 1.3, y, w: 5.2, h: 0.5, fontSize: 15, color: C.background1, margin: 0, valign: "middle", isTextBox: true, objectName: nm("cc-step") });
    });
    s.addText("등록 기업은 어썸me의 제휴사가 아니에요. 신청은 각 기업 페이지에서 진행되고, 정보는 기업이 공개한 내용을 기준으로 해요.", {
      x: 0.6, y: 6.35, w: 7.0, h: 0.55, fontSize: 10, color: C.accent6, margin: 0, valign: "top", isTextBox: true, objectName: "cc-disclaimer",
    });
    // stat ring (presentation_2 style, brand blue)
    const rx = 8.45, ry = 1.25, rd = 3.4;
    s.addShape(pres.shapes.OVAL, { x: rx, y: ry, w: rd, h: rd, fill: { color: C.text2 }, line: { color: C.accent1, width: 8 }, objectName: "cc-ring" });
    s.addText([T("31", { fontSize: 72, bold: true, color: C.background1, breakLine: true }), T("개 기업", { fontSize: 16, bold: true, color: C.background2 })], {
      x: rx, y: ry, w: rd, h: rd, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "cc-stat",
    });
    s.addText("커피챗 라운지 등록 기업 수 · 2026-12-19 기준", { x: 7.5, y: 4.85, w: 5.3, h: 0.3, fontSize: 11, color: C.accent6, align: "center", margin: 0, isTextBox: true, objectName: "cc-stat-caption" });
    const fil = [["지역", "강남 · 성수 · 구로 등"], ["분야", "AI · 커머스 · 핀테크 · 콘텐츠 등"]];
    fil.forEach(([k, v], i) => {
      const y = 5.45 + i * 0.6;
      pill(s, 7.75, y, 0.9, 0.42, k, { size: 12, bold: true, color: C.background1, fill: C.text2, name: "cc-filter-key" });
      s.addText(v, { x: 8.85, y, w: 3.9, h: 0.42, fontSize: 13, color: C.background2, margin: 0, valign: "middle", isTextBox: true, objectName: nm("cc-filter-val") });
    });
    s.addNotes("등록 기업 수 31개는 2026-12-19에 /coffee-chat에서 확인한 값입니다. 발표 전 다시 확인하세요. 기업 이름·로고를 파트너처럼 나열하지 않습니다(약관 8조). 어썸me는 커피챗을 주선·보장하지 않습니다.");
  }

  // ======================= 09 이런 분께 =======================
  pres.addSection({ title: "시장" });
  {
    const s = content("시장", "08 — 타깃");
    s.addText([T("이런 분께", { breakLine: true }), G("잘 맞아요")], { placeholder: "title" });
    const ps = [
      [I.brief, "이직 준비 직장인", "빠르고 세련되게 나를 보여줄 때", [["AI 초안", null], ["링크 공유", null], ["커피챗 라운지", null]]],
      [I.palette, "디자이너·PM·마케터", "프로젝트를 돋보이게 할 때", [["Spotlight", "FACC15"], ["Bento", "2563EB"], ["Aurora", "A855F7"]]],
      [I.code, "개발자", "개발자답게 보여줄 때", [["Terminal", "22C55E"], ["Noir", "C6F432"], ["Swiss", "E5322D"]]],
      [I.grad, "취준생 · 신입", "처음이라 쉽게 시작할 때", [["무료로 만들기", null], ["템플릿", null], ["기업 탐색", null]]],
    ];
    const cw = 2.85, gap = 0.243;
    ps.forEach(([ic, h, d, chips], i) => {
      const x = 0.6 + i * (cw + gap), y = 2.75;
      card(s, x, y, cw, 4.1, { fill: C.text2, line: C.accent5, r: 0.18, name: "persona" });
      iconCircle(s, ic, x + 0.3, y + 0.3, 0.75, { fill: i === 0 ? C.accent1 : C.text1, line: i === 0 ? null : C.accent5 });
      s.addText(String(i + 1).padStart(2, "0"), { x: x + cw - 0.8, y: y + 0.35, w: 0.5, h: 0.3, fontSize: 12, bold: true, color: C.accent4, align: "right", margin: 0, isTextBox: true, objectName: nm("persona-no") });
      s.addText(h, { x: x + 0.3, y: y + 1.3, w: cw - 0.6, h: 0.4, fontSize: 17, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("persona-head") });
      s.addText(d, { x: x + 0.3, y: y + 1.75, w: cw - 0.6, h: 0.75, fontSize: 13, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: nm("persona-desc") });
      rule(s, x + 0.3, y + 2.6, cw - 0.6);
      chips.forEach(([t, col], k) => {
        const cy = y + 2.8 + k * 0.4;
        if (col) s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: cy + 0.1, w: 0.13, h: 0.13, fill: { color: col }, line: { type: "none" }, objectName: nm("persona-swatch") });
        else s.addImage({ data: I.arrow, x: x + 0.27, y: cy + 0.06, w: 0.2, h: 0.2, objectName: nm("persona-arrow") });
        s.addText(t, { x: x + 0.55, y: cy, w: cw - 0.85, h: 0.33, fontSize: 12, color: C.background1, margin: 0, valign: "middle", isTextBox: true, objectName: nm("persona-chip") });
      });
    });
    s.addText("추천 템플릿은 직군 특성에 맞춘 제안이에요. 지금은 모든 템플릿을 누구나 쓸 수 있어요(2026-12-19 기준).", { x: 7.13, y: 1.0, w: 5.6, h: 0.7, fontSize: 13, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: "persona-lead" });
    s.addNotes("타깃 세그먼트는 business-context 4장의 [추정]입니다. 주력 세그먼트 우선순위는 운영자 확인이 필요합니다.");
  }

  // ======================= 10 차별점 =======================
  {
    const s = content("시장", "09 — 차별점");
    s.addText([T("파일도, 플랫폼도 아닌", { breakLine: true }), G("내 링크"), T("예요")], { placeholder: "title" });
    s.addText("비교 대상은 특정 서비스가 아니라 유형이에요.", { x: 7.53, y: 1.0, w: 5.2, h: 0.4, fontSize: 13, color: C.background2, margin: 0, isTextBox: true, objectName: "diff-lead" });
    const hd = (t, hi) => ({ text: t, options: { bold: true, fontSize: 12, color: hi ? HEX.lt1 : HEX.accent6, fill: { color: hi ? HEX.accent1 : HEX.dk1 }, valign: "middle", margin: [0.05, 0.18, 0.05, 0.18] } });
    const c0 = (t) => ({ text: t, options: { bold: true, fontSize: 14, color: HEX.lt1, fill: { color: HEX.dk1 }, valign: "middle", margin: [0.05, 0.18, 0.05, 0.18] } });
    const c1 = (t) => ({ text: t, options: { fontSize: 13, color: HEX.lt2, fill: { color: HEX.dk1 }, valign: "middle", margin: [0.05, 0.18, 0.05, 0.18] } });
    const c2 = (t) => ({ text: t, options: { fontSize: 13, color: HEX.lt1, bold: true, fill: { color: hx(B.colors.surface) }, valign: "middle", margin: [0.05, 0.18, 0.05, 0.18] } });
    const rows = [
      [hd("유형"), hd("보통은"), hd("어썸me는", true)],
      [c0("채용 플랫폼 이력서"), c1("플랫폼 안에서만 보이고 양식이 정해져 있어요"), c2("플랫폼 밖에서도 쓰는 내 링크, 디자인은 9가지 템플릿")],
      [c0("직접 만드는 개인 사이트"), c1("처음부터 직접 꾸며야 해요"), c2("있는 이력서를 올리면 초안부터 시작해요")],
      [c0("이력서 디자인 툴"), c1("결과물이 다시 PDF 파일이에요"), c2("모바일에서도 보이는 웹 링크, 연락 요청까지")],
      [c0("커피챗 매칭 서비스"), c1("서비스가 대화를 연결해요"), c2("기업이 공개한 신청 링크를 모으고 이력서와 연결해요")],
    ];
    s.addTable(rows, { x: 0.6, y: 2.75, w: 12.13, colW: [2.9, 4.33, 4.9], rowH: [0.5, 0.85, 0.85, 0.85, 0.85], border: { type: "solid", color: DIVIDER, pt: 0.75 }, fontFace: "Pretendard", objectName: "diff-table" });
    s.addNotes("근거: business-context 6장 [추정]. 외부 발표용이므로 경쟁사 이름 대신 유형으로 비교했습니다.");
  }

  // ======================= 11 숫자 =======================
  {
    const s = content("시장", "10 — 숫자로 보기");
    s.addText([T("업로드 3가지, 템플릿 9종으로", { breakLine: true }), G("바로 시작해요")], { placeholder: "title" });
    s.addText("모두 2026-12-19에 사이트에서 확인한 사실이에요.", { x: 7.53, y: 1.0, w: 5.2, h: 0.4, fontSize: 13, color: C.background2, margin: 0, isTextBox: true, objectName: "num-lead" });
    const stats = [
      ["3", "가지 업로드 방식", "PDF · DOCX · URL"],
      ["9", "가지 템플릿", "강조색 · 라이트/다크 선택"],
      ["31", "개 커피챗 라운지 기업", "기업이 공개한 신청 링크"],
      ["무료", "로 만들기", "2026-12-19 사이트 기준"],
    ];
    const cw = 2.85, gap = 0.243;
    stats.forEach(([big, unit, sub], i) => {
      const x = 0.6 + i * (cw + gap), y = 2.75;
      card(s, x, y, cw, 2.55, { fill: i === 2 ? C.accent1 : C.text2, line: i === 2 ? null : C.accent5, r: 0.18, name: "stat" });
      s.addText(big, { x: x + 0.3, y: y + 0.25, w: cw - 0.6, h: 1.05, fontSize: 60, bold: true, color: C.background1, margin: 0, valign: "bottom", isTextBox: true, objectName: nm("stat-big") });
      s.addText(unit, { x: x + 0.3, y: y + 1.42, w: cw - 0.6, h: 0.38, fontSize: 15, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: nm("stat-unit") });
      s.addText(sub, { x: x + 0.3, y: y + 1.85, w: cw - 0.6, h: 0.4, fontSize: 12, color: i === 2 ? C.background1 : C.accent6, margin: 0, isTextBox: true, objectName: nm("stat-sub") });
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 5.6, w: 12.13, h: 1.25, rectRadius: 0.18, fill: { type: "none" }, line: { color: C.accent6, width: 1, dashType: "dash" }, objectName: "num-tbd" });
    s.addText([
      T("성과 지표 자리", { bold: true, color: C.background1, fontSize: 14, breakLine: true }),
      T("{{확인 필요: 사용자 수 · 배포된 이력서 수 · 공개 이력서 조회 수 등 핵심 지표와 기준일}}", { color: C.accent6, fontSize: 13 }),
    ], { x: 0.9, y: 5.6, w: 11.6, h: 1.25, margin: 0, valign: "middle", isTextBox: true, objectName: "num-tbd-text" });
    s.addNotes("수치를 지어내지 않습니다. 성과 지표는 운영자가 확인한 값과 기준일을 받은 뒤 채웁니다. 확인 전에는 이 칸을 지우고 발표하세요. '무료'는 사이트 CTA '무료로 만들기' 기준이며 수익 모델은 미확인입니다.");
  }

  // ======================= 12 마무리 =======================
  pres.addSection({ title: "마무리" });
  {
    const s = pres.addSlide({ masterName: "AWE_END", sectionTitle: "마무리" });
    pageNo(s);
    s.addText("11 — 시작하기", { x: 5.17, y: 0.32, w: 3.0, h: 0.3, fontSize: 10, color: C.accent4, bold: true, align: "center", valign: "top", margin: 0, isTextBox: true, objectName: "end-label" });
    s.addText([T("지금 당신만의", { breakLine: true }), G("이력서"), T("를 만드세요.")], {
      x: 0.6, y: 1.6, w: 7.4, h: 2.1, fontSize: 50, bold: true, color: C.background1, margin: 0, valign: "top", lineSpacingMultiple: 1.08, isTextBox: true, objectName: "end-headline",
    });
    s.addText("웹 이력서 빌더, 어썸me로 시작하세요.", { x: 0.6, y: 3.85, w: 7, h: 0.45, fontSize: 18, color: C.background2, margin: 0, isTextBox: true, objectName: "end-sub" });
    // primary + secondary buttons
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 4.75, w: 2.45, h: 0.62, rectRadius: 0.31, fill: { color: C.accent1 }, line: { type: "none" }, shadow: { type: "outer", color: HEX.accent1, opacity: 0.35, blur: 12, offset: 3, angle: 90 }, objectName: "btn-primary-bg" });
    s.addText("무료로 만들기", { x: 0.6, y: 4.75, w: 2.45, h: 0.62, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "btn-primary" });
    linkArea(s, 0.6, 4.75, 2.45, 0.62, URL_HOME);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 3.25, y: 4.75, w: 2.1, h: 0.62, rectRadius: 0.31, fill: { type: "none" }, line: { color: C.accent5, width: 1 }, objectName: "btn-secondary-bg" });
    s.addText("예시 보기", { x: 3.25, y: 4.75, w: 1.75, h: 0.62, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "btn-secondary" });
    s.addImage({ data: I.arrowUR, x: 4.88, y: 4.93, w: 0.26, h: 0.26, objectName: "btn-secondary-icon" });
    linkArea(s, 3.25, 4.75, 2.1, 0.62, URL_EXAMPLE);

    // contact card
    card(s, 8.6, 1.3, 4.13, 5.0, { fill: C.text2, line: C.accent5, r: 0.22, name: "end-card" });
    s.addText(B.logo.image ? "" : (B.logo.text || B.name), { x: 8.95, y: 1.65, w: 0.75, h: 0.46, fontSize: 22, bold: true, color: C.background1, margin: 0, valign: "middle", isTextBox: true, objectName: "end-logo-text" });
    s.addImage({ path: "assets/badge.png", x: 9.55, y: 1.67, w: 0.42, h: 0.42, altText: "어썸me 로고 배지", objectName: "end-logo-badge" });
    const rowsC = [
      ["WEBSITE", SITE.replace(/^https?:\/\//, ""), URL_HOME],
      ["COFFEE CHAT", "aweso-me.vercel.app/coffee-chat", URL_LOUNGE],
      ["OPERATOR", B.operator || B.name, null],
      ["CONTACT", B.contact || "{{확인 필요: 문의 이메일}}", B.contact ? `mailto:${B.contact}` : null],
    ];
    rowsC.forEach(([k, v, url], i) => {
      const y = 2.5 + i * 0.88;
      rule(s, 8.95, y, 3.45, C.accent5);
      s.addText(k, { x: 8.95, y: y + 0.12, w: 3.45, h: 0.25, fontSize: 9, color: C.accent6, margin: 0, charSpacing: 1, isTextBox: true, objectName: nm("end-k") });
      const o = { x: 8.95, y: y + 0.38, w: 3.45, h: 0.35, fontSize: 13, color: C.background1, margin: 0, isTextBox: true, objectName: nm("end-v") };
      s.addText(v, o);
      if (url) linkArea(s, 8.95, y + 0.38, 3.45, 0.35, url);
    });
    s.addText("PDF부터 링크까지, 웹 이력서로.", { x: 0.6, y: 6.78, w: 6, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, isTextBox: true, objectName: "end-tagline" });
    s.addNotes(`마무리 CTA는 사이트 카피 그대로입니다. 버튼 링크에는 UTM(${UTM})이 붙어 있습니다. 정식 도메인(aweso.me) 사용 여부는 확인 후 교체하세요.`);
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
