import assert from "node:assert/strict";
import {
  computeMetrics,
  analyzeWeakKeys,
  encodeShareHash,
  decodeShareHash,
  readStorage,
  saveRunResult,
  STORAGE_KEY,
} from "../js/engine.js";
import { buildPassage } from "../js/passages.js";

// 1. WPM & accuracy formula check
// 300 correct chars in 60000 ms (1 min) => (300/5)/1 = 60 net WPM
// 320 total keystrokes, 304 correct keystrokes => 95.0% accuracy, 64 raw WPM
const m1 = computeMetrics({ correctChars: 300, totalKeystrokes: 320, correctKeystrokes: 304, elapsedMs: 60000 });
assert.equal(m1.netWpm, 60);
assert.equal(m1.rawWpm, 64);
assert.equal(m1.accuracy, 95);

// 2. 30-second sprint: 125 correct chars in 30000 ms (0.5 min) => (125/5)/0.5 = 50 WPM
const m2 = computeMetrics({ correctChars: 125, totalKeystrokes: 125, correctKeystrokes: 125, elapsedMs: 30000 });
assert.equal(m2.netWpm, 50);
assert.equal(m2.accuracy, 100);

// 3. Weak-key detection (misses + slow keys > 1.5x median)
const wk = analyzeWeakKeys({
  a: { hits: 10, misses: 0, intervals: [120, 125, 118, 122] },
  e: { hits: 12, misses: 0, intervals: [115, 120, 130] },
  r: { hits: 4, misses: 3, intervals: [140, 150, 145] },
  p: { hits: 5, misses: 0, intervals: [320, 340, 310] }, // slow > 1.5x median
});
assert.ok(wk.weakKeys.includes("r"), "Expected 'r' in weak keys");
assert.ok(wk.weakKeys.includes("p"), "Expected slow key 'p' in weak keys");
assert.equal(wk.map.r.level, "high");
assert.equal(wk.map.p.isSlow, true);

// 4. Share hash encode / decode / damaged-hash fallback
const hash = encodeShareHash({ durationSec: 300, mode: "timed", punctuation: true });
assert.equal(hash, "#s=d:300,m:timed,p:1");
const decOk = decodeShareHash(hash);
assert.equal(decOk.ok, true);
assert.deepEqual(decOk.config, { durationSec: 300, mode: "timed", punctuation: true });

const decBad = decodeShareHash("#s=broken:999,m:hack");
assert.equal(decBad.present, true);
assert.equal(decBad.ok, false);
assert.ok(decBad.error.length > 10);

// 5. Storage contract (mock localStorage)
const mem = new Map();
const mockStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
};
assert.equal(readStorage(mockStorage), null);
assert.equal(mem.size, 0, "readStorage must never write");

saveRunResult({ netWpm: 62, rawWpm: 65, accuracy: 96.5, mode: "timed", durationSec: 60, weakKeys: ["r", "p"], date: "2026-12-27" }, mockStorage);
assert.equal(mem.size, 1);
const saved = readStorage(mockStorage);
assert.equal(saved.bests["60s"].wpm, 62);
assert.deepEqual(saved.weakKeys, ["r", "p"]);

// 6. Passage builder
const p1 = buildPassage({ mode: "timed", durationSec: 60, punctuation: false });
assert.ok(p1.split(" ").length >= 100, "1 min timed passage should have >= 100 words");
const pHome = buildPassage({ mode: "homerow" });
assert.ok(pHome.includes("asdf"), "Home row drill should include asdf");
const pWeak = buildPassage({ mode: "weak", weakKeys: ["r", "t"] });
assert.ok(pWeak.split(" ").length >= 40, "Weak-key drill should have >= 40 words");

console.log("ALL 6 UNIT TEST SUITES PASSED");
