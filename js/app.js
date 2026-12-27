import { buildPassage } from "./passages.js";
import {
  computeMetrics,
  analyzeWeakKeys,
  encodeShareHash,
  decodeShareHash,
  readStorage,
  saveRunResult,
  formatDurationLabel,
  formatTimeClock,
} from "./engine.js";
import { renderResultCardCanvas, downloadResultCardPng } from "./card.js";

// Mobile nav drawer toggle (works on all 12 pages including /about and /privacy)
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("site-nav");
if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!open));
    navMenu.classList.toggle("is-open", !open);
  });
}

// Register service worker quietly
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

// Typing tool bootstrap (only on tool pages)
const root = document.getElementById("clackdeck-app");
if (root) {
  initDeck(root);
}

function createSwitchSound() {
  let ctx = null;
  return function playClick(isError = false) {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isError ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(isError ? 170 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(isError ? 90 : 140, now + 0.035);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    } catch {}
  };
}

function initDeck(appEl) {
  const defaultDuration = Number(appEl.dataset.duration || 60);
  const defaultMode = appEl.dataset.mode || "timed";
  const defaultPunctuation = appEl.dataset.punctuation === "true";
  const fingerZones = appEl.dataset.fingerZones === "true";
  const showFormula = appEl.dataset.showFormula === "true";

  const state = {
    durationSec: defaultDuration,
    mode: defaultMode,
    punctuation: defaultPunctuation,
    soundOn: false,
    seedIndex: 0,
    passage: "",
    typed: "",
    started: false,
    finished: false,
    startTime: 0,
    endTime: 0,
    lastKeyTime: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    errorCount: 0,
    keyStats: {},
    timerId: null,
    lastResult: null,
    composing: false,
    activeWeakDrill: false,
  };

  // DOM refs
  const inputEl = document.getElementById("typing-input");
  const passageEl = document.getElementById("passage-display");
  const passageBox = document.getElementById("passage-box");
  const primaryCta = document.getElementById("primary-cta");
  const restartBtn = document.getElementById("restart-btn");
  const soundBtn = document.getElementById("sound-btn");
  const copyLinkBtn = document.getElementById("copy-link-btn");
  const statusLine = document.getElementById("status-line");
  const hashNotice = document.getElementById("hash-notice");
  const bestBadge = document.getElementById("best-badge");
  const weakDrillBtn = document.getElementById("weak-drill-btn");
  const deckEl = document.getElementById("keycap-deck");
  const nextKeyTile = document.getElementById("next-key-tile");

  // Split-flap tiles
  const flapWpm = document.getElementById("flap-wpm");
  const flapAcc = document.getElementById("flap-acc");
  const flapTime = document.getElementById("flap-time");

  // Result panel
  const resultPanel = document.getElementById("result-panel");
  const resultSummary = document.getElementById("result-summary");
  const weakKeysText = document.getElementById("weak-keys-text");
  const formulaNote = document.getElementById("result-formula");
  const cardCanvas = document.getElementById("result-card-canvas");
  const downloadCardBtn = document.getElementById("download-card-btn");
  const copyResultBtn = document.getElementById("copy-result-btn");
  const tryAgainBtn = document.getElementById("try-again-btn");
  const resultWeakBtn = document.getElementById("result-weak-btn");
  const offlineHint = document.getElementById("offline-hint");

  const durationChips = Array.from(appEl.querySelectorAll("[data-chip-duration]"));
  const modeChips = Array.from(appEl.querySelectorAll("[data-chip-mode]"));
  const punctChip = appEl.querySelector("[data-chip-punct]");

  const playClick = createSwitchSound();

  // Map physical/character keys to visual keycap elements
  const keycapMap = new Map();
  if (deckEl) {
    deckEl.querySelectorAll("[data-key]").forEach((el) => {
      keycapMap.set(el.dataset.key.toLowerCase(), el);
    });
  }

  // Apply share hash if present (never writes to localStorage)
  function applyShareHash(shouldReset = false) {
    const hashDecoded = decodeShareHash(window.location.hash);
    if (!hashDecoded.present) {
      if (hashNotice) hashNotice.hidden = true;
      return;
    }
    if (hashDecoded.ok && hashDecoded.config) {
      state.durationSec = hashDecoded.config.durationSec;
      state.mode = hashDecoded.config.mode;
      state.punctuation = hashDecoded.config.punctuation;
      if (hashNotice) {
        hashNotice.textContent = "Loaded shared test setup.";
        hashNotice.hidden = false;
      }
      if (shouldReset) resetTest({ nextSeed: false });
    } else if (hashNotice) {
      hashNotice.textContent = hashDecoded.error;
      hashNotice.hidden = false;
    }
  }
  applyShareHash(false);
  window.addEventListener("hashchange", () => applyShareHash(true));

  // Read existing storage (read-only on load; 0 writes!)
  let stored = readStorage();
  renderStoredBadges();

  function renderStoredBadges() {
    stored = readStorage();
    if (!bestBadge) return;
    const bucket = state.mode === "timed" ? `${state.durationSec}s` : state.mode;
    const best = stored && stored.bests ? stored.bests[bucket] : null;
    if (best) {
      bestBadge.textContent = `Your best: ${best.wpm} WPM (${formatDurationLabel(state.durationSec, state.mode)})`;
      bestBadge.hidden = false;
    } else {
      bestBadge.hidden = true;
    }
    if (weakDrillBtn) {
      const hasWeak = stored && stored.weakKeys && stored.weakKeys.length > 0;
      weakDrillBtn.hidden = !hasWeak;
    }
  }

  function syncChips() {
    durationChips.forEach((btn) => {
      const d = Number(btn.dataset.chipDuration);
      const active = state.mode === "timed" && state.durationSec === d;
      btn.setAttribute("aria-pressed", String(active));
    });
    modeChips.forEach((btn) => {
      const m = btn.dataset.chipMode;
      const active = state.mode === m;
      btn.setAttribute("aria-pressed", String(active));
    });
    if (punctChip) {
      punctChip.setAttribute("aria-pressed", String(state.punctuation));
    }
    renderStoredBadges();
  }

  function setFlap(el, nextText) {
    if (!el || el.textContent === nextText) return;
    el.textContent = nextText;
    el.classList.remove("is-flipping");
    void el.offsetWidth;
    el.classList.add("is-flipping");
  }

  function updateNextKeyVisual() {
    keycapMap.forEach((el) => el.classList.remove("is-next"));
    if (state.finished || state.typed.length >= state.passage.length) {
      if (nextKeyTile) nextKeyTile.textContent = "DONE";
      return;
    }
    const nextChar = state.passage[state.typed.length];
    const norm = nextChar === " " ? "space" : nextChar.toLowerCase();
    const el = keycapMap.get(norm);
    if (el) el.classList.add("is-next");
    if (nextKeyTile) {
      nextKeyTile.textContent = nextChar === " " ? "SPACE" : nextChar.toUpperCase();
    }
  }

  function clearHeatmap() {
    keycapMap.forEach((el) => {
      el.classList.remove("is-weak-high", "is-weak-mid", "is-pressed", "is-wrong");
    });
  }

  function applyHeatmap(keyMap) {
    clearHeatmap();
    for (const [k, info] of Object.entries(keyMap || {})) {
      const el = keycapMap.get(k);
      if (!el) continue;
      if (info.level === "high") el.classList.add("is-weak-high");
      else if (info.level === "mid") el.classList.add("is-weak-mid");
    }
  }

  function flashKeycap(char, isCorrect) {
    const norm = char === " " ? "space" : String(char).toLowerCase();
    const el = keycapMap.get(norm);
    if (!el) return;
    const cls = isCorrect ? "is-pressed" : "is-wrong";
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 130);
  }

  let charSpans = [];

  function renderPassageInitial() {
    if (!passageEl) return;
    passageEl.innerHTML = "";
    const frag = document.createDocumentFragment();
    charSpans = new Array(state.passage.length);
    for (let i = 0; i < state.passage.length; i++) {
      const sp = document.createElement("span");
      sp.textContent = state.passage[i];
      sp.className = i === 0 ? "ch ch-cur" : "ch ch-pend";
      charSpans[i] = sp;
      frag.appendChild(sp);
    }
    passageEl.appendChild(frag);
    if (passageBox) passageBox.scrollTop = 0;
  }

  function updatePassageDisplay() {
    const len = state.typed.length;
    for (let i = 0; i < charSpans.length; i++) {
      const sp = charSpans[i];
      if (i < len) {
        sp.className = state.typed[i] === state.passage[i] ? "ch ch-ok" : "ch ch-miss";
      } else if (i === len) {
        sp.className = "ch ch-cur";
      } else {
        sp.className = "ch ch-pend";
      }
    }
    // Keep current cursor comfortably visible inside passage box without scrolling window
    const cur = charSpans[len];
    if (cur && passageBox) {
      const top = cur.offsetTop;
      const boxH = passageBox.clientHeight;
      if (top - passageBox.scrollTop > boxH * 0.62) {
        passageBox.scrollTop = Math.max(0, top - 28);
      } else if (top < passageBox.scrollTop) {
        passageBox.scrollTop = Math.max(0, top - 16);
      }
    }
  }

  function countCorrectChars() {
    let correct = 0;
    const len = Math.min(state.typed.length, state.passage.length);
    for (let i = 0; i < len; i++) {
      if (state.typed[i] === state.passage[i]) correct++;
    }
    return correct;
  }

  function updateReadoutLive() {
    if (!state.started) {
      setFlap(flapWpm, "—");
      setFlap(flapAcc, "—");
      const timeLabel = state.mode === "timed" ? formatTimeClock(state.durationSec) : "0:00";
      setFlap(flapTime, timeLabel);
      return;
    }
    const now = state.finished ? state.endTime : performance.now();
    const elapsedMs = Math.max(100, now - state.startTime);
    const correctChars = countCorrectChars();
    const m = computeMetrics({
      correctChars,
      totalKeystrokes: state.totalKeystrokes,
      correctKeystrokes: state.correctKeystrokes,
      elapsedMs,
    });
    setFlap(flapWpm, String(m.netWpm));
    setFlap(flapAcc, m.accuracy === 100 ? "100%" : `${m.accuracy.toFixed(1)}%`);
    if (state.mode === "timed") {
      const remaining = Math.max(0, state.durationSec - elapsedMs / 1000);
      setFlap(flapTime, formatTimeClock(remaining));
    } else {
      setFlap(flapTime, formatTimeClock(elapsedMs / 1000));
    }
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function resetTest({ nextSeed = false } = {}) {
    stopTimer();
    if (nextSeed) state.seedIndex += 1;
    state.typed = "";
    state.started = false;
    state.finished = false;
    state.startTime = 0;
    state.endTime = 0;
    state.lastKeyTime = 0;
    state.totalKeystrokes = 0;
    state.correctKeystrokes = 0;
    state.errorCount = 0;
    state.keyStats = {};
    state.lastResult = null;

    const weakList = stored && stored.weakKeys ? stored.weakKeys : [];
    state.passage = buildPassage({
      mode: state.mode,
      durationSec: state.durationSec,
      wordCount: 50,
      punctuation: state.punctuation,
      weakKeys: weakList,
      seedIndex: state.seedIndex,
    });

    if (inputEl) inputEl.value = "";
    clearHeatmap();
    renderPassageInitial();
    updateNextKeyVisual();
    updateReadoutLive();
    syncChips();

    if (primaryCta) {
      primaryCta.textContent = "Start typing";
      primaryCta.dataset.state = "start";
    }
    if (resultPanel) resultPanel.hidden = true;
    if (statusLine) {
      statusLine.textContent = "Press Start typing or type the first letter to begin.";
    }
  }

  async function finishTest() {
    if (state.finished) return;
    stopTimer();
    state.finished = true;
    state.endTime = performance.now();

    const elapsedMs = state.mode === "timed"
      ? Math.min(state.durationSec * 1000, Math.max(100, state.endTime - state.startTime))
      : Math.max(100, state.endTime - state.startTime);

    const correctChars = countCorrectChars();
    const metrics = computeMetrics({
      correctChars,
      totalKeystrokes: state.totalKeystrokes,
      correctKeystrokes: state.correctKeystrokes,
      elapsedMs,
    });
    const { weakKeys, map } = analyzeWeakKeys(state.keyStats);

    const result = {
      netWpm: metrics.netWpm,
      rawWpm: metrics.rawWpm,
      accuracy: metrics.accuracy,
      correctChars,
      errorCount: state.errorCount,
      totalKeystrokes: state.totalKeystrokes,
      durationSec: state.durationSec,
      mode: state.mode,
      label: `${formatDurationLabel(state.durationSec, state.mode)} typing test`,
      weakKeys,
      keyMap: map,
      date: new Date().toISOString().slice(0, 10),
      dateLabel: new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
    };
    state.lastResult = result;

    // Persist to localStorage ONLY on test finish
    saveRunResult(result);
    renderStoredBadges();

    // Update UI readouts & weak-key heatmap on the deck
    setFlap(flapWpm, String(result.netWpm));
    setFlap(flapAcc, result.accuracy === 100 ? "100%" : `${result.accuracy.toFixed(1)}%`);
    if (state.mode === "timed") setFlap(flapTime, "0:00");
    applyHeatmap(map);
    updateNextKeyVisual();

    if (primaryCta) {
      primaryCta.textContent = "Download result card (PNG)";
      primaryCta.dataset.state = "download";
    }
    if (statusLine) {
      statusLine.textContent = `Test complete: ${result.netWpm} WPM at ${result.accuracy}% accuracy.`;
    }
    if (resultSummary) {
      resultSummary.textContent = `${result.netWpm} WPM net · ${result.rawWpm} WPM raw · ${result.accuracy}% accuracy · ${result.correctChars} correct chars · ${result.errorCount} errors`;
    }
    if (weakKeysText) {
      weakKeysText.textContent = weakKeys.length
        ? `Weak keys: ${weakKeys.map((k) => k.toUpperCase()).join(", ")}`
        : "Weak keys: None — clean run across all typed keys.";
    }
    if (formulaNote) {
      if (showFormula) {
        formulaNote.textContent = `Formula: (${result.correctChars} correct chars ÷ 5) ÷ ${(elapsedMs / 60000).toFixed(2)} min = ${result.netWpm} WPM`;
        formulaNote.hidden = false;
      } else {
        formulaNote.hidden = true;
      }
    }
    if (resultWeakBtn) {
      resultWeakBtn.hidden = weakKeys.length === 0;
    }
    if (offlineHint) {
      offlineHint.hidden = false;
    }
    if (resultPanel) {
      resultPanel.hidden = false;
    }
    if (cardCanvas) {
      await renderResultCardCanvas(cardCanvas, result);
    }
  }

  function startTimerIfNeeded() {
    if (state.started) return;
    state.started = true;
    state.startTime = performance.now();
    state.lastKeyTime = state.startTime;
    if (statusLine) statusLine.textContent = "Typing in progress…";
    state.timerId = setInterval(() => {
      const elapsedSec = (performance.now() - state.startTime) / 1000;
      if (state.mode === "timed" && elapsedSec >= state.durationSec) {
        finishTest();
      } else {
        updateReadoutLive();
      }
    }, 100);
  }

  function recordCharTyped(ch) {
    const idx = state.typed.length;
    if (idx >= state.passage.length) return;
    startTimerIfNeeded();

    const now = performance.now();
    const dt = Math.min(2000, Math.max(20, now - state.lastKeyTime));
    state.lastKeyTime = now;

    const expected = state.passage[idx];
    const isCorrect = ch === expected;
    state.typed += ch;
    state.totalKeystrokes += 1;
    if (isCorrect) {
      state.correctKeystrokes += 1;
    } else {
      state.errorCount += 1;
    }

    const normExpected = expected === " " ? "space" : expected.toLowerCase();
    if (!state.keyStats[normExpected]) {
      state.keyStats[normExpected] = { hits: 0, misses: 0, intervals: [] };
    }
    if (isCorrect) state.keyStats[normExpected].hits += 1;
    else state.keyStats[normExpected].misses += 1;
    state.keyStats[normExpected].intervals.push(dt);

    flashKeycap(ch, isCorrect);
    if (state.soundOn) playClick(!isCorrect);

    updatePassageDisplay();
    updateNextKeyVisual();
    updateReadoutLive();

    if (state.typed.length >= state.passage.length) {
      finishTest();
    }
  }

  function handleBackspace() {
    if (!state.started || state.finished || state.typed.length === 0) return;
    state.typed = state.typed.slice(0, -1);
    updatePassageDisplay();
    updateNextKeyVisual();
    updateReadoutLive();
  }

  // Input handlers (desktop physical keyboard + mobile virtual keyboard)
  if (inputEl) {
    inputEl.addEventListener("paste", (e) => {
      e.preventDefault();
      if (statusLine) statusLine.textContent = "Paste is disabled during typing tests.";
    });

    inputEl.addEventListener("compositionstart", () => {
      state.composing = true;
    });
    inputEl.addEventListener("compositionend", (e) => {
      state.composing = false;
      const text = e.data || "";
      if (text && !state.finished) {
        for (const ch of text) recordCharTyped(ch);
      }
      inputEl.value = "";
    });

    inputEl.addEventListener("keydown", (e) => {
      if (state.finished) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
        inputEl.value = "";
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        resetTest({ nextSeed: false });
        return;
      }
    });

    inputEl.addEventListener("input", () => {
      if (state.composing || state.finished) return;
      const val = inputEl.value;
      if (!val) return;
      for (const ch of val) {
        if (ch === "\n" || ch === "\r") continue;
        recordCharTyped(ch);
      }
      inputEl.value = "";
    });
  }

  // Clicking passage box focuses hidden input
  if (passageBox && inputEl) {
    passageBox.addEventListener("click", () => {
      inputEl.focus({ preventScroll: true });
    });
  }

  // Primary CTA
  if (primaryCta) {
    primaryCta.addEventListener("click", async () => {
      if (primaryCta.dataset.state === "download" && state.lastResult && cardCanvas) {
        await downloadResultCardPng(cardCanvas, state.lastResult);
        if (statusLine) statusLine.textContent = "Result card PNG downloaded.";
      } else if (inputEl) {
        inputEl.focus({ preventScroll: true });
        if (statusLine) statusLine.textContent = "Ready — type the first character to start.";
      }
    });
  }

  if (downloadCardBtn) {
    downloadCardBtn.addEventListener("click", async () => {
      if (state.lastResult && cardCanvas) {
        await downloadResultCardPng(cardCanvas, state.lastResult);
        if (statusLine) statusLine.textContent = "Result card PNG downloaded.";
      }
    });
  }

  if (copyResultBtn) {
    copyResultBtn.addEventListener("click", async () => {
      if (!state.lastResult) return;
      const r = state.lastResult;
      const text = `Clackdeck ${r.label}: ${r.netWpm} WPM (${r.accuracy}% accuracy, ${r.rawWpm} raw WPM) — https://clackdeck.vercel.app`;
      try {
        await navigator.clipboard.writeText(text);
        copyResultBtn.textContent = "Copied result";
        setTimeout(() => { copyResultBtn.textContent = "Copy result"; }, 1800);
      } catch {
        if (statusLine) statusLine.textContent = text;
      }
    });
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", async () => {
      const hash = encodeShareHash({
        durationSec: state.durationSec,
        mode: state.mode,
        punctuation: state.punctuation,
      });
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      try {
        await navigator.clipboard.writeText(url);
        copyLinkBtn.textContent = "Link copied";
        setTimeout(() => { copyLinkBtn.textContent = "Share setup"; }, 1800);
      } catch {
        window.location.hash = hash;
        copyLinkBtn.textContent = "Hash updated";
        setTimeout(() => { copyLinkBtn.textContent = "Share setup"; }, 1800);
      }
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      resetTest({ nextSeed: true });
      if (inputEl) inputEl.focus({ preventScroll: true });
    });
  }

  if (tryAgainBtn) {
    tryAgainBtn.addEventListener("click", () => {
      resetTest({ nextSeed: true });
      if (inputEl) inputEl.focus({ preventScroll: true });
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      soundBtn.setAttribute("aria-pressed", String(state.soundOn));
      soundBtn.textContent = state.soundOn ? "Click sound: On" : "Click sound: Off";
      if (state.soundOn) playClick(false);
    });
  }

  function startWeakDrill() {
    state.mode = "weak";
    state.activeWeakDrill = true;
    resetTest({ nextSeed: true });
    if (inputEl) inputEl.focus({ preventScroll: true });
    if (statusLine) statusLine.textContent = "Weak-key drill loaded. Type to start.";
  }

  if (weakDrillBtn) weakDrillBtn.addEventListener("click", startWeakDrill);
  if (resultWeakBtn) resultWeakBtn.addEventListener("click", startWeakDrill);

  // Chip listeners
  durationChips.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = "timed";
      state.durationSec = Number(btn.dataset.chipDuration);
      resetTest({ nextSeed: false });
    });
  });

  modeChips.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.chipMode;
      resetTest({ nextSeed: false });
    });
  });

  if (punctChip) {
    punctChip.addEventListener("click", () => {
      state.punctuation = !state.punctuation;
      resetTest({ nextSeed: false });
    });
  }

  if (fingerZones && deckEl) {
    deckEl.classList.add("show-finger-zones");
  }

  // Initial render (zero localStorage writes, zero scroll)
  resetTest({ nextSeed: false });
}
