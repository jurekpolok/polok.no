// Makes the cover image for a project that has both a desktop and a phone view: the app's icon, name and a short line
// on the left, and on the right a desktop screenshot on a tilted screen with a phone screenshot in front of it.
//
//   npm run cover -- <slug>
//
// Reads content/covers/<slug>/cover.json and the screenshots next to it, and writes
// public/assets/img/projects/<slug>/cover-<lang>-1440.webp and -720.webp for each language. Then list
// "/assets/img/projects/<slug>/cover-{lang}-1440.webp" first in the project's images and run the project build.
// It needs Google Chrome installed (Playwright drives it).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("..", import.meta.url));
const slug = process.argv[2];
if (!slug) throw new Error("Usage: npm run cover -- <slug>");
const dir = `${root}content/covers/${slug}`;
const config = JSON.parse(await readFile(`${dir}/cover.json`, "utf8"));
const languages = ["nb", "en"];

// A screenshot path may contain {lang} for one per language; otherwise both languages share it.
async function dataUrl(path, lang) {
  const file = `${dir}/${path.replaceAll("{lang}", lang)}`;
  if (!existsSync(file)) throw new Error(`Missing screenshot: ${file}`);
  const type = file.endsWith(".webp") ? "webp" : file.endsWith(".jpg") || file.endsWith(".jpeg") ? "jpeg" : "png";
  return `data:image/${type};base64,${(await readFile(file)).toString("base64")}`;
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function page({ name, tagline, icon, iconText, background, iconBackground, statusBar, screenBackground, desktop, phone }) {
  const bg = background ?? "#0e3f37";
  const tile = iconBackground ?? `color-mix(in srgb, ${bg} 70%, #ffffff 12%)`;
  const dark = statusBar === "dark";
  const mark = icon
    ? `<svg viewBox="0 0 24 24">${icon}</svg>`
    : `<span class="mark">${iconText ?? escape(name.slice(0, 1))}</span>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: 1440px; height: 900px; overflow: hidden; }
  body { position: relative; color: #f2efe6; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif;
    background: radial-gradient(70% 90% at 72% 40%, color-mix(in srgb, ${bg} 78%, #ffffff 10%) 0%, ${bg} 45%, color-mix(in srgb, ${bg} 70%, #000000) 100%); }
  body::after { content: ""; position: absolute; inset: 0; pointer-events: none;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.05) 1px, transparent 1.4px) 0 0 / 22px 22px;
    mask-image: radial-gradient(60% 70% at 70% 45%, #000, transparent); }
  .brand { position: absolute; left: 92px; top: 50%; translate: 0 -50%; width: 420px; }
  .icon { display: grid; place-items: center; width: 84px; height: 84px; border-radius: 22px; background: ${tile};
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12), 0 14px 30px rgba(0, 0, 0, 0.35); }
  .icon svg { width: 46px; height: 46px; fill: none; stroke: #f2efe6; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .mark { font-size: 44px; font-weight: 600; letter-spacing: -0.04em; }
  h1 { margin: 34px 0 18px; font-size: 92px; line-height: 0.95; letter-spacing: -0.045em; font-weight: 700; }
  p { margin: 0; font-size: 30px; line-height: 1.3; letter-spacing: -0.01em; color: rgba(242, 239, 230, 0.78); }
  .stage { position: absolute; left: 560px; top: 130px; width: 820px; height: 640px; perspective: 2200px; }
  .desk { position: absolute; left: 0; top: 40px; width: 780px; aspect-ratio: 16 / 10; border-radius: 18px; overflow: hidden;
    transform: rotateY(-16deg) rotateX(5deg) rotateZ(-1deg); transform-origin: 0 50%;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14), 0 50px 90px -20px rgba(0, 0, 0, 0.6), 0 18px 34px -12px rgba(0, 0, 0, 0.45); }
  .desk img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
  /* The phone: a Pro-style frame in burgundy, with the island and a status bar over the screenshot. */
  .phone { position: absolute; right: 18px; bottom: -6px; width: 248px; aspect-ratio: 340 / 716; padding: 8px; box-sizing: border-box; border-radius: 46px;
    transform: rotateY(-10deg) rotateZ(2deg);
    background: linear-gradient(135deg, #8a3343 0%, #5c1a27 38%, #74283a 62%, #4a1420 100%);
    box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.22), 0 50px 80px -20px rgba(0, 0, 0, 0.65), 0 14px 26px -10px rgba(0, 0, 0, 0.5); }
  .phone::before { content: ""; position: absolute; inset: 4.5px; border-radius: 42px; background: #0b0b0c; }
  .screen { position: relative; display: flex; flex-direction: column; height: 100%; border-radius: 38px; overflow: hidden; background: ${screenBackground ?? (dark ? "#111" : "#f6f6f6")}; }
  .status { flex: none; height: 34px; display: flex; align-items: center; padding: 0 24px; font: 600 11px -apple-system, sans-serif;
    background: ${dark ? "transparent" : "#fff"}; color: ${dark ? "#f2efe6" : "#111"}; }
  .island { position: absolute; z-index: 2; top: 8px; left: 50%; translate: -50% 0; width: 76px; height: 22px; border-radius: 14px; background: #000; }
  .screen img { display: block; width: 100%; }
</style></head><body>
  <div class="brand">
    <div class="icon">${mark}</div>
    <h1>${name}</h1>
    <p>${tagline}</p>
  </div>
  <div class="stage">
    <div class="desk"><img src="${desktop}"></div>
    <div class="phone"><div class="screen"><div class="status">9:41</div><span class="island"></span><img src="${phone}"></div></div>
  </div>
</body></html>`;
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  const out = `${root}public/assets/img/projects/${slug}`;
  await mkdir(out, { recursive: true });
  const view = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const encoder = await browser.newPage();
  for (const lang of languages) {
    const pick = (value) => (typeof value === "object" && value !== null ? value[lang] : value);
    await view.setContent(page({
      ...config,
      name: pick(config.name),
      tagline: pick(config.tagline),
      desktop: await dataUrl(config.desktop, lang),
      phone: await dataUrl(config.phone, lang),
    }), { waitUntil: "load" });
    await view.evaluate(() => document.fonts.ready);
    const png = (await view.screenshot()).toString("base64");
    for (const width of [1440, 720]) {
      const webp = await encoder.evaluate(async ([png, width]) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = Math.round(image.height * width / image.width);
        const context = canvas.getContext("2d");
        context.imageSmoothingQuality = "high";
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let text = "";
        for (const byte of bytes) text += String.fromCharCode(byte);
        return btoa(text);
      }, [png, width]);
      await writeFile(`${out}/cover-${lang}-${width}.webp`, Buffer.from(webp, "base64"));
    }
    console.log(`Wrote public/assets/img/projects/${slug}/cover-${lang}-1440.webp and -720.webp`);
  }
} finally {
  await browser.close();
}
