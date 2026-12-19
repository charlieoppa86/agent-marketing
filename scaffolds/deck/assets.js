// Brand raster assets: gradient logo badge, glow backgrounds (pptxgenjs can't do gradient fills)
const sharp = require("sharp");
const BRAND = require("./brand.js");
const B = BRAND.loadBrand(__dirname);

const fs = require("fs");

const GRAD = `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="${B.colors.gradient[0]}"/><stop offset="0.5" stop-color="${B.colors.gradient[1]}"/><stop offset="1" stop-color="${B.colors.gradient[2]}"/></linearGradient>`;

async function badge(file) {
  await BRAND.writeBadge(file, B);
}

async function glow(file, w, h, variant) {
  // OG reference: near-black with violet glow top-right, navy glow bottom-left
  const a = variant === "cover"
    ? { x1: w * 0.85, y1: h * 0.05, r1: w * 0.42, x2: w * 0.05, y2: h * 1.0, r2: w * 0.38 }
    : { x1: w * 0.95, y1: h * 0.95, r1: w * 0.40, x2: w * 0.0, y2: h * 0.0, r2: w * 0.30 };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs>
   <radialGradient id="v" cx="${a.x1}" cy="${a.y1}" r="${a.r1}" gradientUnits="userSpaceOnUse">
     <stop offset="0" stop-color="${B.colors.gradient[1]}" stop-opacity="0.38"/><stop offset="1" stop-color="${B.colors.gradient[1]}" stop-opacity="0"/></radialGradient>
   <radialGradient id="n" cx="${a.x2}" cy="${a.y2}" r="${a.r2}" gradientUnits="userSpaceOnUse">
     <stop offset="0" stop-color="${B.colors.accent}" stop-opacity="0.55"/><stop offset="1" stop-color="${B.colors.accent}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="${B.colors.bg}"/>
  <rect width="${w}" height="${h}" fill="url(#v)"/>
  <rect width="${w}" height="${h}" fill="url(#n)"/>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 92 }).toFile(file);
}

(async () => {
  fs.mkdirSync("assets", { recursive: true });
  await badge("assets/badge.png");
  await glow("assets/glow_cover.jpg", 2666, 1500, "cover");
  await glow("assets/glow_end.jpg", 2666, 1500, "end");
  console.log("assets ok");
})();
