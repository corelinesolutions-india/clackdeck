import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("/workspace/site10-research/enc/node_modules/playwright");

const REPO = "/workspace/tier1-portfolio/repos/clackdeck";
const chakraB64 = fs.readFileSync(path.join(REPO, "fonts/chakra-petch-latin-700-normal.woff2")).toString("base64");
const karla400B64 = fs.readFileSync(path.join(REPO, "fonts/karla-latin-400-normal.woff2")).toString("base64");
const karla700B64 = fs.readFileSync(path.join(REPO, "fonts/karla-latin-700-normal.woff2")).toString("base64");
const faviconSvg = fs.readFileSync(path.join(REPO, "favicon.svg"), "utf8");

const ogHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: "Chakra Petch"; src: url("data:font/woff2;base64,${chakraB64}") format("woff2"); font-weight: 700; }
  @font-face { font-family: "Karla"; src: url("data:font/woff2;base64,${karla400B64}") format("woff2"); font-weight: 400; }
  @font-face { font-family: "Karla"; src: url("data:font/woff2;base64,${karla700B64}") format("woff2"); font-weight: 700; }
  * { box-sizing: border-box; }
  body {
    margin: 0; width: 1200px; height: 630px; background: #C5DDF0; color: #12263A;
    font-family: "Karla", sans-serif; padding: 40px 48px; display: flex; flex-direction: column; justify-content: space-between;
  }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 32px; }
  .brand { font-family: "Chakra Petch", sans-serif; font-size: 30px; font-weight: 700; color: #0B4F8A; letter-spacing: 0.04em; margin-bottom: 12px; }
  h1 { margin: 0 0 12px; font-family: "Chakra Petch", sans-serif; font-size: 56px; line-height: 1.06; color: #12263A; }
  .sub { margin: 0; font-size: 25px; color: #3D5566; max-width: 600px; line-height: 1.35; }
  .flaps { background: #17242F; border-radius: 16px; padding: 20px; display: flex; gap: 14px; border: 2px solid #0D171F; }
  .tile { width: 142px; background: #0F1A23; border: 2px solid #2E4659; border-radius: 10px; padding: 14px 10px; text-align: center; position: relative; }
  .tile::after { content: ""; position: absolute; left: 8px; right: 8px; top: 60%; height: 2px; background: rgba(197,221,240,0.18); }
  .lbl { display: block; font-size: 18px; font-weight: 700; color: #C5DDF0; margin-bottom: 8px; }
  .val { display: block; font-family: "Chakra Petch", sans-serif; font-size: 52px; font-weight: 700; color: #F4F8FA; line-height: 1; }
  .deck { background: #B1CFE7; border: 3px solid #5B7385; border-radius: 18px; padding: 20px 24px; }
  .row { display: flex; justify-content: center; gap: 10px; margin-bottom: 10px; }
  .row:last-child { margin-bottom: 0; }
  .k {
    width: 82px; height: 56px; background: #24384A; color: #F4F8FA; border-radius: 9px;
    border: 2px solid #354E63; box-shadow: 0 5px 0 #16232F;
    display: flex; align-items: center; justify-content: center;
    font-family: "Chakra Petch", sans-serif; font-size: 24px; font-weight: 700;
  }
  .k.hit { background: #0B4F8A; transform: translateY(2px); box-shadow: 0 3px 0 #16232F; border-color: #F4F8FA; }
  .k.weak { background: #8A3B00; border-color: #F4F8FA; }
  .foot { display: flex; justify-content: space-between; font-size: 24px; font-weight: 700; color: #3D5566; }
</style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand">CLACKDECK</div>
      <h1>Free Typing Speed Test</h1>
      <p class="sub">Mechanical keycap deck, split-flap WPM readout, weak-key heatmap &amp; PNG result card.</p>
    </div>
    <div class="flaps">
      <div class="tile"><span class="lbl">WPM</span><span class="val">74</span></div>
      <div class="tile"><span class="lbl">ACC</span><span class="val">98%</span></div>
      <div class="tile"><span class="lbl">TIME</span><span class="val">1:00</span></div>
    </div>
  </div>
  <div class="deck">
    <div class="row">
      ${["Q","W","E","R","T","Y","U","I","O","P"].map((c) => `<div class="k ${c==="R"?"weak":c==="T"?"hit":""}">${c}</div>`).join("")}
    </div>
    <div class="row">
      ${["A","S","D","F","G","H","J","K","L",";"].map((c) => `<div class="k ${c==="F"||c==="J"?"hit":""}">${c}</div>`).join("")}
    </div>
  </div>
  <div class="foot">
    <span>clackdeck.vercel.app</span>
    <span>Runs 100% in your browser · Zero sign-up</span>
  </div>
</body>
</html>`;

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(ogHtml, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(REPO, "og.jpg"), type: "jpeg", quality: 90 });

  for (const size of [192, 512]) {
    const iconPage = await browser.newPage({ viewport: { width: size, height: size } });
    await iconPage.setContent(`<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:transparent;">${faviconSvg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`);
    await iconPage.screenshot({ path: path.join(REPO, `icon-${size}.png`), type: "png", omitBackground: true });
    await iconPage.close();
  }
} finally {
  await browser.close();
}
console.log("Generated og.jpg, icon-192.png, icon-512.png");
