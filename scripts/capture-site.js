// 브랜드 공개 페이지 캡처 → <프로젝트>/_assets/screens/ (데스크톱·모바일, 화면 + 전체 페이지)
// Usage (프로젝트 루트): NODE_PATH=<tooling>/node_modules node <플러그인>/scripts/capture-site.js [이름...]
// 사이트가 바뀌면 다시 실행해 갱신한다. 실제 사용자 페이지(/r/...)는 캡처하지 않는다.
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const BRAND = require("./brand.js");
const B = BRAND.loadBrand(process.cwd());
const BASE = B.url.replace(/\/$/, "");
const CHROME = BRAND.findChrome();
const OUT = path.join(B.root, "_assets", "screens");
// brand.json의 capture.pages: [["이름", "/경로"], ...] — 실제 사용자 개인 페이지는 넣지 않는다
const PAGES = B.capture.pages;
const VIEWPORTS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 2, isMobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const MOBILE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

(async () => {
  const only = process.argv.slice(2);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new" });
  const log = [];
  for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
    fs.mkdirSync(path.join(OUT, vpName), { recursive: true });
    for (const [name, url] of PAGES) {
      if (only.length && !only.includes(name)) continue;
      const page = await browser.newPage();
      await page.setViewport(vp);
      if (vp.isMobile) await page.setUserAgent(MOBILE_UA);
      await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }, { name: "prefers-reduced-motion", value: "reduce" }]);
      try {
        await page.goto(BASE + url, { waitUntil: "networkidle2", timeout: 45000 });
        await page.evaluate(() => document.fonts && document.fonts.ready);
        // 스크롤 진입 애니메이션·지연 로딩을 모두 띄운 뒤 맨 위로
        await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important;scroll-behavior:auto!important}" });
        await page.evaluate(async () => {
          const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
          for (let y = 0; y < document.body.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
          window.scrollTo(0, document.body.scrollHeight); await new Promise((r) => setTimeout(r, 400));
          window.scrollTo(0, 0);
        });
        // 스크롤 진입 애니메이션(framer-motion whileInView)이 헤드리스에서 opacity≈0으로 남는 문제 → 최종 상태로 고정
        await page.evaluate(() => {
          for (const el of document.querySelectorAll("[style]")) {
            const st = el.style;
            if (st.opacity !== "" && parseFloat(st.opacity) < 0.99) st.opacity = "1";
            if (st.transform && st.transform !== "none") st.transform = "none";
            if (st.filter && st.filter.includes("blur")) st.filter = "none";
            if (st.clipPath) st.clipPath = "none";
          }
        });
        // 템플릿 미리보기의 아래쪽 고정 전환 바(사이트 UI)는 숨긴다
        if (B.capture.hideBottomFixed) {
          await page.evaluate(() => {
            for (const el of document.querySelectorAll("body *")) {
              const cs = getComputedStyle(el);
              if ((cs.position === "fixed" || cs.position === "sticky") && el.getBoundingClientRect().top > window.innerHeight * 0.7) el.style.display = "none";
            }
          });
        }
        await new Promise((r) => setTimeout(r, 1500));
        const base = path.join(OUT, vpName, name);
        await page.screenshot({ path: `${base}.png` });
        await page.screenshot({ path: `${base}-full.png`, fullPage: true });
        log.push(`ok   ${vpName}/${name}`);
      } catch (e) {
        log.push(`FAIL ${vpName}/${name}: ${String(e).slice(0, 120)}`);
      }
      await page.close();
    }
  }
  await browser.close();
  console.log(log.join("\n"));
})();
