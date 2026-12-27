// Clackdeck pure typing engine, WPM/accuracy formulas, weak-key stats, share-hash & storage

export const STORAGE_KEY = "clackdeck:v1";

export const VALID_DURATIONS = [30, 60, 180, 300, 600];
export const VALID_MODES = ["timed", "words", "paragraph", "practice", "homerow", "weak"];

export function computeMetrics({ correctChars, totalKeystrokes, correctKeystrokes, elapsedMs }) {
  const safeMs = Math.max(elapsedMs, 100);
  const minutes = safeMs / 60000;
  const netWpm = Math.max(0, Math.round((correctChars / 5) / minutes));
  const rawWpm = Math.max(0, Math.round((totalKeystrokes / 5) / minutes));
  const accuracy = totalKeystrokes > 0
    ? Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 1000) / 10))
    : 100;
  return { netWpm, rawWpm, accuracy, minutes };
}

export function analyzeWeakKeys(keyStats) {
  // keyStats: { [key]: { hits, misses, totalMs, intervals } }
  const entries = Object.entries(keyStats || {}).filter(([k]) => /^[a-z;,.'0-9]$/.test(k));
  if (entries.length === 0) return { weakKeys: [], map: {} };

  const allIntervals = [];
  for (const [, st] of entries) {
    if (st.intervals && st.intervals.length) {
      for (const ms of st.intervals) allIntervals.push(ms);
    }
  }
  allIntervals.sort((a, b) => a - b);
  const medianMs = allIntervals.length
    ? allIntervals[Math.floor(allIntervals.length / 2)]
    : 200;

  const map = {};
  const scored = [];
  for (const [k, st] of entries) {
    const total = (st.hits || 0) + (st.misses || 0);
    if (total === 0) continue;
    const missRate = (st.misses || 0) / total;
    const avgMs = st.intervals && st.intervals.length
      ? st.intervals.reduce((a, b) => a + b, 0) / st.intervals.length
      : medianMs;
    const isSlow = st.intervals && st.intervals.length >= 2 && avgMs > medianMs * 1.5;
    const score = missRate * 100 + (st.misses || 0) * 12 + (isSlow ? 10 : 0);
    map[k] = {
      hits: st.hits || 0,
      misses: st.misses || 0,
      total,
      missRate,
      avgMs: Math.round(avgMs),
      isSlow,
      level: missRate >= 0.25 || (st.misses || 0) >= 3 ? "high"
        : (st.misses || 0) >= 1 || isSlow ? "mid"
        : "ok",
    };
    if ((st.misses || 0) >= 1 || isSlow) {
      scored.push({ key: k, score, misses: st.misses || 0, isSlow });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.key.localeCompare(b.key));
  const weakKeys = scored.slice(0, 6).map((s) => s.key);
  return { weakKeys, map, medianMs: Math.round(medianMs) };
}

export function encodeShareHash({ durationSec = 60, mode = "timed", punctuation = false }) {
  const d = VALID_DURATIONS.includes(Number(durationSec)) ? Number(durationSec) : 60;
  const m = VALID_MODES.includes(mode) ? mode : "timed";
  const p = punctuation ? 1 : 0;
  return `#s=d:${d},m:${m},p:${p}`;
}

export function decodeShareHash(hash) {
  if (!hash || !hash.startsWith("#s=")) return { present: false, ok: true, config: null };
  const body = hash.slice(3).trim();
  if (!body || body.length > 80) {
    return { present: true, ok: false, error: "Shared link settings could not be read; using page defaults." };
  }
  const parts = body.split(",");
  const parsed = {};
  for (const part of parts) {
    const [k, v] = part.split(":");
    if (!k || v === undefined) {
      return { present: true, ok: false, error: "Shared link settings could not be read; using page defaults." };
    }
    parsed[k] = v;
  }
  const d = Number(parsed.d);
  const m = parsed.m;
  const p = parsed.p;
  if (!VALID_DURATIONS.includes(d) || !VALID_MODES.includes(m) || (p !== "0" && p !== "1")) {
    return { present: true, ok: false, error: "Shared link settings could not be read; using page defaults." };
  }
  return {
    present: true,
    ok: true,
    config: { durationSec: d, mode: m, punctuation: p === "1" },
  };
}

export function readStorage(storage = globalThis.localStorage) {
  try {
    if (!storage) return null;
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return {
      bests: data.bests && typeof data.bests === "object" ? data.bests : {},
      history: Array.isArray(data.history) ? data.history.slice(0, 10) : [],
      weakKeys: Array.isArray(data.weakKeys) ? data.weakKeys.slice(0, 8) : [],
    };
  } catch {
    return null;
  }
}

export function saveRunResult(run, storage = globalThis.localStorage) {
  // Writes ONLY when called after a completed test
  try {
    if (!storage) return null;
    const existing = readStorage(storage) || { bests: {}, history: [], weakKeys: [] };
    const bucket = run.mode === "timed" ? `${run.durationSec}s` : run.mode;
    const prevBest = existing.bests[bucket];
    if (!prevBest || run.netWpm > prevBest.wpm || (run.netWpm === prevBest.wpm && run.accuracy > prevBest.accuracy)) {
      existing.bests[bucket] = {
        wpm: run.netWpm,
        accuracy: run.accuracy,
        date: run.date,
      };
    }
    existing.history = [
      {
        wpm: run.netWpm,
        rawWpm: run.rawWpm,
        accuracy: run.accuracy,
        mode: run.mode,
        durationSec: run.durationSec,
        weakKeys: (run.weakKeys || []).slice(0, 6),
        date: run.date,
      },
      ...existing.history,
    ].slice(0, 10);

    if (run.weakKeys && run.weakKeys.length) {
      const merged = [...run.weakKeys, ...existing.weakKeys.filter((k) => !run.weakKeys.includes(k))];
      existing.weakKeys = merged.slice(0, 6);
    }

    storage.setItem(STORAGE_KEY, JSON.stringify(existing));
    return existing;
  } catch {
    return null;
  }
}

export function formatDurationLabel(durationSec, mode) {
  if (mode === "words") return "50 words";
  if (mode === "practice") return "Practice";
  if (mode === "homerow") return "Home row";
  if (mode === "weak") return "Weak-key drill";
  if (durationSec < 60) return `${durationSec} sec`;
  const m = Math.round(durationSec / 60);
  return `${m} min`;
}

export function formatTimeClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, "0")}`;
}
