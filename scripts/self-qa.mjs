import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/workspace/site10-research/enc/node_modules/playwright");

const BASE = "https://clackdeck.vercel.app";
const QA_DIR = "/workspace/tier1-portfolio/visual-qa/self/clackdeck-v1";
const INDEXNOW_KEY = "ee3dd36c5a670029dad8b8fea74a2bfa";

const TOOL_PATHS = [
  "/",
  "/typing-speed-test",
  "/1-minute-typing-test",
  "/5-minute-typing-test",
  "/10-minute-typing-test",
  "/wpm-test",
  "/typing-practice",
  "/touch-typing",
  "/typing-test-paragraph",
  "/typing-test-mobile",
];
const INFO_PATHS = ["/about", "/privacy"];
const ALL_PATHS = [...TOOL_PATHS, ...INFO_PATHS];

// 1. HTTP Status Checks
const httpChecks = [
  ...ALL_PATHS,
  "/robots.txt",
  "/sitemap.xml",
  "/googled280c06165bba41b.html",
  "/og.jpg",
  "/favicon.svg",
  "/manifest.webmanifest",
  "/sw.js",
  `/${INDEXNOW_KEY}.txt`,
  "/_vercel/insights/script.js",
  "/DESIGN.md",
];

const httpResults = {};
for (const p of httpChecks) {
  const res = await fetch(BASE + p);
  httpResults[p] = res.status;
}
console.log("HTTP_CHECKS:", JSON.stringify(httpResults));

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
try {
  // 2. Geometry, fold, 320px chip rows, text floor, console/network audit across ALL pages
  const viewports = [
    { name: "1440", width: 1440, height: 900, ctaMax: 880 },
    { name: "375", width: 375, height: 812, ctaMax: 790 },
    { name: "320", width: 320, height: 640, ctaMax: 620 },
  ];

  const ctaTable = [];
  const errors = [];

  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    for (const p of ALL_PATHS) {
      const pageConsoleErrors = [];
      const pageFailedReqs = [];
      const externalReqs = [];

      const onConsole = (msg) => {
        if (msg.type() === "error") pageConsoleErrors.push(msg.text());
      };
      const onPageError = (err) => pageConsoleErrors.push(String(err));
      const onReqFailed = (req) => pageFailedReqs.push(`${req.url()} (${req.failure()?.errorText})`);
      const onReq = (req) => {
        const u = req.url();
        if (u.startsWith("http") && !u.startsWith(BASE)) externalReqs.push(u);
      };

      page.on("console", onConsole);
      page.on("pageerror", onPageError);
      page.on("requestfailed", onReqFailed);
      page.on("request", onReq);

      await page.goto(BASE + p, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);

      const metrics = await page.evaluate(() => {
        const scrollW = document.documentElement.scrollWidth;
        const innerW = window.innerWidth;
        const lsCount = localStorage.length;
        const nativeControls = document.querySelectorAll("select, input[type='range'], input[type='color']").length;

        // Check min font size on visible elements with text
        let minFont = 999;
        let minFontEl = "";
        for (const el of document.querySelectorAll("*")) {
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const hasDirectText = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
          if (!hasDirectText) continue;
          const fs = parseFloat(style.fontSize);
          if (fs > 0 && fs < minFont) {
            minFont = fs;
            minFontEl = `${el.tagName}.${el.className}="${el.textContent.trim().slice(0,20)}"`;
          }
        }

        const cta = document.getElementById("primary-cta");
        const ctaBottom = cta ? Math.round(cta.getBoundingClientRect().bottom * 10) / 10 : null;

        // Chip rows & touch targets
        let maxChipRight = 0;
        let minChipHeight = 999;
        let badWrapRows = 0;
        for (const row of document.querySelectorAll(".chip-row, .action-row, .related-row")) {
          const st = getComputedStyle(row);
          if (st.flexWrap !== "wrap" || st.overflowX !== "visible") badWrapRows++;
          for (const btn of row.querySelectorAll("button, a")) {
            if (btn.hidden) continue;
            const r = btn.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.right > maxChipRight) maxChipRight = Math.round(r.right * 10) / 10;
            if (r.height < minChipHeight) minChipHeight = Math.round(r.height * 10) / 10;
          }
        }

        return { scrollW, innerW, lsCount, nativeControls, minFont, minFontEl, ctaBottom, maxChipRight, minChipHeight, badWrapRows };
      });

      // Test menu open overflow on 375 and 320
      let menuOpenScrollW = metrics.scrollW;
      if (vp.width <= 375) {
        const toggle = page.locator("#nav-toggle");
        if (await toggle.isVisible()) {
          await toggle.click();
          menuOpenScrollW = await page.evaluate(() => document.documentElement.scrollWidth);
          await toggle.click();
        }
      }

      if (TOOL_PATHS.includes(p)) {
        ctaTable.push({
          vp: vp.name,
          path: p,
          ctaBottom: metrics.ctaBottom,
          ctaOk: metrics.ctaBottom !== null && metrics.ctaBottom <= vp.ctaMax,
          maxChipRight: metrics.maxChipRight,
          minChipH: metrics.minChipHeight,
          scrollW: metrics.scrollW,
          menuOpenScrollW,
          minFont: metrics.minFont,
          lsCount: metrics.lsCount,
          badWrap: metrics.badWrapRows,
        });
      }

      if (metrics.scrollW > vp.width) errors.push(`OVERFLOW ${vp.name} ${p}: scrollW=${metrics.scrollW}`);
      if (menuOpenScrollW > vp.width) errors.push(`MENU_OVERFLOW ${vp.name} ${p}: scrollW=${menuOpenScrollW}`);
      if (metrics.minFont < 12) errors.push(`MIN_FONT ${vp.name} ${p}: ${metrics.minFont}px on ${metrics.minFontEl}`);
      if (metrics.nativeControls > 0) errors.push(`NATIVE_CTRL ${vp.name} ${p}: ${metrics.nativeControls}`);
      if (metrics.lsCount > 0) errors.push(`LS_WRITE_ON_LOAD ${vp.name} ${p}: ${metrics.lsCount}`);
      if (metrics.badWrapRows > 0) errors.push(`BAD_WRAP ${vp.name} ${p}: ${metrics.badWrapRows}`);
      if (TOOL_PATHS.includes(p) && metrics.ctaBottom > vp.ctaMax) errors.push(`CTA_FOLD ${vp.name} ${p}: ${metrics.ctaBottom} > ${vp.ctaMax}`);
      if (vp.width === 320 && metrics.maxChipRight > 320) errors.push(`CHIP_CLIP_320 ${p}: maxRight=${metrics.maxChipRight}`);
      if (pageConsoleErrors.length) errors.push(`CONSOLE ${vp.name} ${p}: ${pageConsoleErrors.join("; ")}`);
      if (pageFailedReqs.length) errors.push(`NET_FAIL ${vp.name} ${p}: ${pageFailedReqs.join("; ")}`);
      if (externalReqs.length) errors.push(`EXT_REQ ${vp.name} ${p}: ${externalReqs.join("; ")}`);

      // Capture required screenshots (home + 5-min + touch-typing + mobile)
      const shotSlug = p === "/" ? "home" : p.slice(1);
      if (["/", "/5-minute-typing-test", "/touch-typing", "/typing-test-mobile"].includes(p)) {
        await page.screenshot({ path: path.join(QA_DIR, `${shotSlug}-${vp.name}-fold.png`) });
        if (vp.name !== "320" && p === "/") {
          await page.screenshot({ path: path.join(QA_DIR, `${shotSlug}-${vp.name}-full.png`), fullPage: true });
        }
      }

      page.off("console", onConsole);
      page.off("pageerror", onPageError);
      page.off("requestfailed", onReqFailed);
      page.off("request", onReq);
    }
    await context.close();
  }

  // 3. Interactive end-to-end typing test, weak-key heatmap, PNG download, state & share-hash verification
  const iCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const iPage = await iCtx.newPage();
  await iPage.goto(BASE + "/", { waitUntil: "networkidle" });
  await iPage.evaluate(() => document.fonts.ready);

  const lsBefore = await iPage.evaluate(() => localStorage.length);
  // Switch to 50 words mode so we can complete a full passage deterministically in ~2 seconds
  await iPage.locator("[data-chip-mode='words']").click();
  const lsAfterChip = await iPage.evaluate(() => localStorage.length);

  await iPage.locator("#primary-cta").click();
  const passageText = await iPage.locator("#passage-display").innerText();

  // Test paste ignored
  await iPage.evaluate(() => {
    const inp = document.getElementById("typing-input");
    const ev = new Event("paste", { cancelable: true });
    inp.dispatchEvent(ev);
  });

  // Type first 10 chars, then 2 intentional wrong chars, backspace, then finish the entire passage
  const firstTen = passageText.slice(0, 10);
  await iPage.keyboard.type(firstTen, { delay: 12 });

  // Verify live keycap & split-flap readout updated
  const midFlaps = await iPage.evaluate(() => ({
    wpm: document.getElementById("flap-wpm")?.textContent,
    acc: document.getElementById("flap-acc")?.textContent,
    time: document.getElementById("flap-time")?.textContent,
  }));

  // Intentional typo on char 10
  const wrongChar = passageText[10] === "z" ? "x" : "z";
  await iPage.keyboard.type(wrongChar, { delay: 15 });
  await iPage.keyboard.press("Backspace");

  // Type remainder of passage to complete the test
  await iPage.keyboard.type(passageText.slice(10), { delay: 5 });
  await iPage.waitForSelector("#result-panel:not([hidden])", { timeout: 10000 });

  const endState = await iPage.evaluate(() => ({
    ctaText: document.getElementById("primary-cta")?.textContent,
    summary: document.getElementById("result-summary")?.textContent,
    weakText: document.getElementById("weak-keys-text")?.textContent,
    weakKeycaps: document.querySelectorAll(".keycap.is-weak-high, .keycap.is-weak-mid").length,
    lsData: localStorage.getItem("clackdeck:v1"),
  }));

  // Screenshot finished state with result card + weak-key heatmap
  await iPage.screenshot({ path: path.join(QA_DIR, "home-1440-result.png") });

  // Download 1200x630 PNG result card
  const [download] = await Promise.all([
    iPage.waitForEvent("download"),
    iPage.locator("#primary-cta").click(),
  ]);
  const dlPath = path.join(QA_DIR, "result-card.png");
  await download.saveAs(dlPath);
  const pngBuf = fs.readFileSync(dlPath);
  // Read PNG width/height from IHDR chunk (bytes 16..24)
  const pngW = pngBuf.readUInt32BE(16);
  const pngH = pngBuf.readUInt32BE(20);

  // Reload and verify "Your best" appears
  await iPage.reload({ waitUntil: "networkidle" });
  await iPage.locator("[data-chip-mode='words']").click();
  const bestTextAfterReload = await iPage.locator("#best-badge").textContent();
  const weakBtnVisible = await iPage.locator("#weak-drill-btn").isVisible();

  // Share link test (#s=d:300,m:timed,p:1) without overwriting saved bests
  const lsBeforeHash = await iPage.evaluate(() => localStorage.getItem("clackdeck:v1"));
  await iPage.goto(BASE + "/#s=d:300,m:timed,p:1", { waitUntil: "networkidle" });
  const shareOk = await iPage.evaluate(() => ({
    min5Pressed: document.querySelector("[data-chip-duration='300']")?.getAttribute("aria-pressed"),
    punctPressed: document.querySelector("[data-chip-punct]")?.getAttribute("aria-pressed"),
    notice: document.getElementById("hash-notice")?.textContent,
    
  }));
  const lsAfterGoodHash = await iPage.evaluate(() => localStorage.getItem("clackdeck:v1"));

  // Damaged hash test
  await iPage.goto(BASE + "/#s=corrupt:xyz", { waitUntil: "networkidle" });
  const damagedHash = await iPage.evaluate(() => ({
    notice: document.getElementById("hash-notice")?.textContent,
    noticeVisible: !document.getElementById("hash-notice")?.hidden,
    lsAfterBadHash: localStorage.getItem("clackdeck:v1"),
  }));

  await iCtx.close();

  console.log("CTA_TABLE:", JSON.stringify(ctaTable));
  console.log("INTERACTIVE:", JSON.stringify({
    lsBefore,
    lsAfterChip,
    midFlaps,
    endState: { ...endState, lsSaved: Boolean(endState.lsData) },
    pngDimensions: { width: pngW, height: pngH, bytes: pngBuf.length },
    bestTextAfterReload,
    weakBtnVisible,
    shareLinkOk: shareOk.min5Pressed === "true" && shareOk.punctPressed === "true" && lsAfterGoodHash === lsBeforeHash,
    damagedHashOk: damagedHash.noticeVisible && damagedHash.lsAfterBadHash === lsBeforeHash,
    damagedNotice: damagedHash.notice,
  }));
  console.log("ERRORS_COUNT:", errors.length);
  if (errors.length) console.log("ERRORS:", errors.join("\n"));
} finally {
  await browser.close();
}
