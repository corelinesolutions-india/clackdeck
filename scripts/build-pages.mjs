import fs from "node:fs";
import path from "node:path";

const REPO = "/workspace/tier1-portfolio/repos/clackdeck";
const BASE = "https://clackdeck.vercel.app";
const GSC_CONTENT = "tOJptyvaE9GlFDanRX7YAf15_Y9Ti-y9KfUM5iKymT0";
const TODAY = "2026-12-27";

const NAV_LINKS = [
  { href: "/", label: "Typing test" },
  { href: "/1-minute-typing-test", label: "1 min" },
  { href: "/5-minute-typing-test", label: "5 min" },
  { href: "/typing-practice", label: "Practice" },
  { href: "/touch-typing", label: "Touch typing" },
  { href: "/typing-test-paragraph", label: "Paragraph" },
  { href: "/about", label: "About" },
];

const FOOTER_LINKS = [
  { href: "/", label: "Free typing test" },
  { href: "/typing-speed-test", label: "Typing speed test" },
  { href: "/1-minute-typing-test", label: "1 min test" },
  { href: "/5-minute-typing-test", label: "5 min test" },
  { href: "/10-minute-typing-test", label: "10 min test" },
  { href: "/wpm-test", label: "WPM test" },
  { href: "/typing-practice", label: "Typing practice" },
  { href: "/touch-typing", label: "Touch typing" },
  { href: "/typing-test-paragraph", label: "Paragraph test" },
  { href: "/typing-test-mobile", label: "Mobile test" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
];

const WPM_BANDS_TABLE = {
  caption: "General typing speed guide bands (net WPM, not official exam standards)",
  headers: ["Band", "Net WPM", "Typical profile"],
  rows: [
    ["Beginner", "Under 20", "Hunting for keys or learning home-row positions"],
    ["Developing", "20–39", "Building steady rhythm and reducing backspaces"],
    ["Average", "40–59", "Comfortable everyday office, school, and email typing"],
    ["Fast", "60–79", "Confident touch typing with low error rates"],
    ["Very fast", "80+", "High-fluency typing for heavy drafting or transcription"],
  ],
};

const WPM_FORMULA_TABLE = {
  caption: "Standard WPM and accuracy formulas used by Clackdeck",
  headers: ["Metric", "Formula", "How it works"],
  rows: [
    ["Net WPM", "(correct characters ÷ 5) ÷ minutes", "Counts every five correct characters as one standard word"],
    ["Raw WPM", "(total keystrokes ÷ 5) ÷ minutes", "Measures overall typing pace before accuracy deductions"],
    ["Accuracy", "(correct keystrokes ÷ total keystrokes) × 100", "Corrected typos still count toward total keystrokes"],
    ["Weak keys", "Misses or interval > 1.5× median", "Flags letters that caused errors or hesitation on the deck"],
  ],
};

const TOOL_PAGES = [
  {
    slug: "",
    file: "index.html",
    title: "Free Typing Test: Check Your WPM Online | Clackdeck",
    description: "Take a free 1 minute typing test, see your WPM and accuracy on a split-flap readout, and download a PNG result card. Runs in your browser, no sign-up.",
    h1: "Free typing test",
    sub: "Preloaded 1 minute English word passage on a live mechanical keycap deck. Runs in your browser with zero sign-up.",
    preset: { duration: 60, mode: "timed", punctuation: false, fingerZones: false, mobileLarge: false, showFormula: false },
    aeo: "A typing test measures how fast and accurately you type, reported in words per minute (WPM). Clackdeck starts timing on your first keystroke and counts every five correct characters as one word. Most adults type around 40 WPM, and short daily practice steadily raises both pace and accuracy. When you finish, your result card downloads as a PNG.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "How is WPM calculated on Clackdeck?", a: "Every five correct characters count as one standard word. Clackdeck divides correct characters by five, then divides by elapsed minutes to compute net WPM alongside raw WPM and accuracy." },
      { q: "What is a good typing speed?", a: "As a general guide, 40 to 59 WPM is comfortable for everyday office and school work, while 60 WPM and above with 95%+ accuracy is fast." },
      { q: "Does this typing test work on a phone?", a: "Yes. Tap Start typing or the passage strip to open your phone keyboard. You can also use our dedicated mobile typing test preset with larger text." },
      { q: "Is my typing saved or uploaded anywhere?", a: "Nothing is uploaded. Your personal best and weak keys are saved only in this browser's localStorage after you complete a test, never on a fresh page load." },
    ],
    related: [
      { href: "/1-minute-typing-test", label: "1 minute typing test" },
      { href: "/typing-speed-test", label: "Typing speed test" },
      { href: "/typing-practice", label: "Weak-key typing practice" },
      { href: "/typing-test-paragraph", label: "Paragraph typing test" },
    ],
  },
  {
    slug: "typing-speed-test",
    file: "typing-speed-test.html",
    title: "Typing Speed Test Online, Free WPM Check | Clackdeck",
    description: "Check your typing speed online with a 1 minute WPM test, split-flap readout, weak-key map, and PNG result card. Runs in your browser, no sign-up.",
    h1: "Typing speed test",
    sub: "Start typing to measure live net WPM, raw pace, accuracy, and weak keys on the mechanical deck.",
    preset: { duration: 60, mode: "timed", punctuation: false, fingerZones: false, mobileLarge: false, showFormula: false },
    aeo: "An online typing speed test checks both how many words per minute you type and how cleanly you hit each key. Clackdeck preloads a fresh English word list, begins timing on your first letter, and highlights missed or hesitant letters on the keycap deck afterward. Everything runs locally in your browser with no account and a free PNG card.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "What is the difference between net WPM and raw WPM?", a: "Raw WPM reflects all keystrokes divided by five per minute, while net WPM counts only correct characters so speed is always balanced against accuracy." },
      { q: "Can I use Backspace during the speed test?", a: "Yes. You can backspace to fix typos as you go, and Clackdeck still records the original miss in your accuracy percentage and weak-key heatmap." },
      { q: "How do I share my typing speed result?", a: "After finishing, click Download result card (PNG) for a crisp 1200×630 image showing your WPM, accuracy, and weak keys, or click Copy result for plain text." },
    ],
    related: [
      { href: "/wpm-test", label: "WPM test & formula" },
      { href: "/1-minute-typing-test", label: "1 minute typing test" },
      { href: "/5-minute-typing-test", label: "5 minute typing test" },
      { href: "/touch-typing", label: "Touch typing drills" },
    ],
  },
  {
    slug: "1-minute-typing-test",
    file: "1-minute-typing-test.html",
    title: "1 Minute Typing Test: Free WPM Check | Clackdeck",
    description: "Run a quick 1 minute typing test pre-set to 60 seconds with live WPM, accuracy, weak-key heatmap, and PNG card export. Runs in your browser, no sign-up.",
    h1: "1 minute typing test",
    sub: "Pre-set to 60 seconds for a fast benchmark of your WPM, accuracy, and weak keys.",
    preset: { duration: 60, mode: "timed", punctuation: false, fingerZones: false, mobileLarge: false, showFormula: false },
    aeo: "A 1 minute typing test gives you a fast, repeatable WPM snapshot in sixty seconds. Clackdeck starts the countdown on your first keystroke, tracks every hit and miss in real time, and stops cleanly at zero. Because one minute is short enough to repeat daily, it is the easiest way to spot weak keys and watch steady gains.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "Is a 1 minute typing test accurate enough to measure WPM?", a: "Yes for a quick daily check. For exam endurance or sustained office speed, pair it with a 5 minute or 10 minute test to see if your pace holds." },
      { q: "When does the 60 second timer begin?", a: "The timer waits at 1:00 until you press the first character of the passage, so you can settle your hands on the home row before starting." },
      { q: "Does Clackdeck save my 1 minute personal best?", a: "Yes, once you finish a 1 minute test, your personal best for 1 min is stored locally in your browser so you can compare future runs." },
    ],
    related: [
      { href: "/5-minute-typing-test", label: "5 minute typing test" },
      { href: "/10-minute-typing-test", label: "10 minute typing test" },
      { href: "/wpm-test", label: "WPM test" },
      { href: "/typing-test-mobile", label: "Mobile 30 sec test" },
    ],
  },
  {
    slug: "5-minute-typing-test",
    file: "5-minute-typing-test.html",
    title: "5 Minute Typing Test Online, Free | Clackdeck",
    description: "Take a free 5 minute typing test to build stamina, measure sustained WPM and accuracy, and export a PNG card. Runs in your browser, no sign-up.",
    h1: "5 minute typing test",
    sub: "Pre-set to 5 minutes to measure sustained pace, accuracy under fatigue, and weak keys.",
    preset: { duration: 300, mode: "timed", punctuation: false, fingerZones: false, mobileLarge: false, showFormula: false },
    aeo: "A 5 minute typing test measures sustained typing stamina rather than a short sprint. Over five minutes, hand fatigue and rushed rhythms quickly expose accuracy drops, making it ideal for clerical prep and office benchmarks. Clackdeck preloads a generous passage, tracks your live net WPM on the split-flap display, and maps weak keys on the deck when time expires.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "Why take a 5 minute typing test instead of 1 minute?", a: "Five minutes reveals your true working speed after the initial burst wears off, which is closer to real writing, transcription, and administrative typing tasks." },
      { q: "Will I run out of words during a 5 minute test?", a: "No. Clackdeck preloads over 500 words for 5 minute sessions so even very fast typists stay in flow until the timer reaches zero." },
      { q: "How should I pace a 5 minute test?", a: "Aim slightly below your top 1 minute sprint speed for the first minute, keep your accuracy above 96%, and let a calm rhythm carry you through." },
    ],
    related: [
      { href: "/10-minute-typing-test", label: "10 minute typing test" },
      { href: "/1-minute-typing-test", label: "1 minute typing test" },
      { href: "/typing-test-paragraph", label: "Paragraph typing test" },
      { href: "/typing-practice", label: "Weak-key practice" },
    ],
  },
  {
    slug: "10-minute-typing-test",
    file: "10-minute-typing-test.html",
    title: "10 Minute Typing Test for Practice | Clackdeck",
    description: "Practice exam-style endurance with a free 10 minute typing test, split-flap WPM readout, weak-key map, and PNG card. Runs in your browser, no sign-up.",
    h1: "10 minute typing test",
    sub: "Pre-set to 10 minutes for exam-style endurance practice and sustained accuracy.",
    preset: { duration: 600, mode: "timed", punctuation: false, fingerZones: false, mobileLarge: false, showFormula: false },
    aeo: "A 10 minute typing test trains the endurance needed for competitive clerical exams, data-entry assessments, and long drafting sessions. Clackdeck preloads a full ten-minute passage, counts down smoothly from 10:00 on your first keystroke, and reports net WPM, raw WPM, accuracy, and weak keys locally in your browser with a downloadable PNG result card.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "Who uses a 10 minute typing test?", a: "Candidates preparing for clerical, government, and administrative typing exams often practice 10 minute sessions to build finger stamina and consistent accuracy." },
      { q: "Can I add punctuation to my 10 minute practice?", a: "Yes. Toggle the Punctuation chip before typing or switch to Paragraph mode to practice capitals, commas, and periods across the full ten minutes." },
      { q: "Does the page stay responsive during a long 10 minute run?", a: "Yes. Clackdeck runs lightweight vanilla JavaScript locally in your browser with zero ads or background network calls, keeping keystroke feedback crisp." },
    ],
    related: [
      { href: "/5-minute-typing-test", label: "5 minute typing test" },
      { href: "/typing-test-paragraph", label: "Paragraph typing test" },
      { href: "/typing-practice", label: "Typing practice" },
      { href: "/wpm-test", label: "WPM test" },
    ],
  },
  {
    slug: "wpm-test",
    file: "wpm-test.html",
    title: "WPM Test: Measure Your Typing Speed | Clackdeck",
    description: "Measure your words per minute with a free 1 minute WPM test, WPM formula breakdown, weak-key map, and PNG card. Runs in your browser, no sign-up.",
    h1: "WPM test",
    sub: "Pre-set to 1 minute with the exact net WPM formula shown directly under your result.",
    preset: { duration: 60, mode: "timed", punctuation: false, fingerZones: false, mobileLarge: false, showFormula: true },
    aeo: "A WPM test calculates words per minute by dividing your total correct characters by five and then dividing by elapsed minutes. Clackdeck displays live net WPM, accuracy, and remaining time on a split-flap readout, then prints the exact formula with your own numbers below the result so you can verify every figure without sign-up.",
    table: WPM_FORMULA_TABLE,
    faqs: [
      { q: "Why does WPM divide characters by five?", a: "Five characters (including spaces) is the standard word unit used across typing tests so short words and long words can be compared fairly." },
      { q: "Do spaces count as characters in WPM?", a: "Yes. Every correctly typed space between words counts as one correct character toward your five-character word total." },
      { q: "Why is my net WPM lower than my raw WPM?", a: "Raw WPM counts every keystroke you pressed, including mistakes and backspaced characters, while net WPM counts only the correct characters in the finished text." },
    ],
    related: [
      { href: "/typing-speed-test", label: "Typing speed test" },
      { href: "/1-minute-typing-test", label: "1 minute typing test" },
      { href: "/5-minute-typing-test", label: "5 minute typing test" },
      { href: "/typing-practice", label: "Weak-key practice" },
    ],
  },
  {
    slug: "typing-practice",
    file: "typing-practice.html",
    title: "Typing Practice Online with Weak-Key Drills | Clackdeck",
    description: "Build speed with untimed online typing practice, a live mechanical keycap deck, and automatic weak-key drills. Runs in your browser, no sign-up.",
    h1: "Typing practice",
    sub: "Untimed practice passage with automatic weak-key tracking and targeted follow-up drills.",
    preset: { duration: 60, mode: "practice", punctuation: true, fingerZones: false, mobileLarge: false, showFormula: false },
    aeo: "Untimed typing practice lets you focus on clean finger movement and rhythm without a countdown clock pushing you into errors. Clackdeck tracks which letters cause misses or slow pauses, highlights them on the mechanical keycap deck when you finish, and offers a one-click weak-key drill tailored to those exact letters right in your browser.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "How does the weak-key drill work?", a: "After you finish a passage, Clackdeck flags letters with misses or intervals above 1.5× your median pace, then builds a custom word drill packed with those letters." },
      { q: "Should I practice for speed or accuracy first?", a: "Focus on accuracy first. Keeping errors below 3% trains clean muscle memory, and speed rises naturally once you stop pausing to backspace." },
      { q: "How long should I practice typing each day?", a: "Ten to fifteen minutes of focused daily practice is usually more effective than occasional long sessions when hands are tired." },
    ],
    related: [
      { href: "/touch-typing", label: "Touch typing home-row drills" },
      { href: "/typing-test-paragraph", label: "Paragraph typing test" },
      { href: "/1-minute-typing-test", label: "1 minute typing test" },
      { href: "/5-minute-typing-test", label: "5 minute typing test" },
    ],
  },
  {
    slug: "touch-typing",
    file: "touch-typing.html",
    title: "Touch Typing Practice: Home Row Drills | Clackdeck",
    description: "Practice touch typing on the home row (A S D F J K L ;) with color-coded finger zones on a live mechanical keycap deck. Runs in your browser, no sign-up.",
    h1: "Touch typing practice",
    sub: "Home-row passage (A S D F J K L ;) with finger-zone cues on the mechanical keycap deck.",
    preset: { duration: 60, mode: "homerow", punctuation: false, fingerZones: true, mobileLarge: false, showFormula: false },
    aeo: "Touch typing means typing without looking down at the keyboard by anchoring your fingers on the home row keys: A, S, D, F for the left hand and J, K, L, semicolon for the right. Clackdeck loads home-row drills, marks finger zones on the deck, and lights up each expected key so your eyes stay on the passage.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "Where do my fingers rest in touch typing?", a: "Place your left fingers on A, S, D, F and your right fingers on J, K, L, semicolon, with both thumbs resting lightly above the space bar." },
      { q: "How do I find the home row without looking?", a: "Feel for the small raised tactile bumps on the F and J keys with your index fingers—every standard keyboard includes them as landmarks." },
      { q: "How long does it take to learn touch typing?", a: "With ten minutes of daily home-row and weak-key practice, many learners stop looking at the keyboard within two to four weeks." },
    ],
    related: [
      { href: "/typing-practice", label: "Weak-key typing practice" },
      { href: "/1-minute-typing-test", label: "1 minute typing test" },
      { href: "/typing-test-paragraph", label: "Paragraph typing test" },
      { href: "/wpm-test", label: "WPM test" },
    ],
  },
  {
    slug: "typing-test-paragraph",
    file: "typing-test-paragraph.html",
    title: "Paragraph Typing Test Online, Free | Clackdeck",
    description: "Take a free paragraph typing test with natural sentences, capitals, and punctuation on a mechanical deck with PNG export. Runs in your browser, no sign-up.",
    h1: "Paragraph typing test",
    sub: "Full natural English paragraphs with capitals and punctuation enabled for real-world typing.",
    preset: { duration: 60, mode: "paragraph", punctuation: true, fingerZones: false, mobileLarge: false, showFormula: false },
    aeo: "A paragraph typing test uses complete sentences with capital letters, commas, and periods instead of random lowercase words. That matches real emails, essays, and workplace documents much more closely. Clackdeck preloads bundled natural English paragraphs, tracks punctuation and shift accuracy on the deck, and exports a 1200×630 PNG result card directly in your browser.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "Why is my paragraph WPM slightly lower than my random-word WPM?", a: "Capital letters, commas, periods, and varied word lengths add realistic hand reaches, so paragraph scores reflect everyday writing speed more accurately." },
      { q: "Can I load a fresh paragraph without reloading the page?", a: "Yes. Click Restart at any time to cycle through Clackdeck's bundled library of forty natural English paragraphs." },
      { q: "Are paste shortcuts blocked in paragraph mode?", a: "Yes. Clackdeck ignores paste events in the typing input so scores always reflect genuine keystrokes." },
    ],
    related: [
      { href: "/5-minute-typing-test", label: "5 minute typing test" },
      { href: "/10-minute-typing-test", label: "10 minute typing test" },
      { href: "/typing-practice", label: "Typing practice" },
      { href: "/typing-speed-test", label: "Typing speed test" },
    ],
  },
  {
    slug: "typing-test-mobile",
    file: "typing-test-mobile.html",
    title: "Typing Test for Mobile and Phone | Clackdeck",
    description: "Check your phone typing speed with a 30 second mobile typing test, larger readable passage text, and PNG result card. Runs in your browser, no sign-up.",
    h1: "Typing test on mobile",
    sub: "Pre-set to 30 seconds with larger passage type built for thumb typing on phones.",
    preset: { duration: 30, mode: "timed", punctuation: false, fingerZones: false, mobileLarge: true, showFormula: false },
    aeo: "A mobile typing test measures how fast and accurately you type using your phone's on-screen keyboard. Clackdeck pre-sets this page to a crisp 30 second sprint with larger passage text, disables autocorrect so your real accuracy counts, and never pops up your keyboard until you tap Start typing. Everything runs locally with a saveable PNG card.",
    table: WPM_BANDS_TABLE,
    faqs: [
      { q: "What is a normal phone typing speed?", a: "Many two-thumb phone typists average around 30 to 45 WPM, while practiced mobile typists can reach 50 to 60 WPM with high accuracy." },
      { q: "Why does Clackdeck turn off autocorrect during the mobile test?", a: "Turning off autocorrect and autocapitalize ensures the test measures your actual thumb accuracy rather than letting the phone rewrite mistakes." },
      { q: "Does the page zoom in when I tap Start typing on iOS?", a: "No. Clackdeck sets the typing input font size to 16 px so mobile browsers keep the viewport steady without unwanted auto-zoom." },
    ],
    related: [
      { href: "/", label: "Free typing test (1 min)" },
      { href: "/1-minute-typing-test", label: "1 minute typing test" },
      { href: "/wpm-test", label: "WPM test" },
      { href: "/typing-practice", label: "Typing practice" },
    ],
  },
];

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wordCount(str) {
  return str.trim().split(/\s+/).filter(Boolean).length;
}

function renderHeader(currentPath) {
  const links = NAV_LINKS.map((l) => {
    const aria = l.href === currentPath ? ' aria-current="page"' : "";
    return `<a href="${l.href}"${aria}>${esc(l.label)}</a>`;
  }).join("");

  return `<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="/">
      <svg class="brand-mark" viewBox="0 0 64 64" width="30" height="30" aria-hidden="true">
        <rect x="4" y="6" width="56" height="52" rx="11" fill="#17242F"/>
        <rect x="9" y="9" width="46" height="40" rx="7" fill="#24384A" stroke="#5B7385" stroke-width="2"/>
        <rect x="14" y="15" width="36" height="26" rx="4" fill="#17242F"/>
        <line x1="14" y1="28" x2="50" y2="28" stroke="#0B4F8A" stroke-width="2.5"/>
        <path d="M26 19h12v3.5h-8.5v9H38V35H26a3 3 0 0 1-3-3V22a3 3 0 0 1 3-3z" fill="#F4F8FA"/>
      </svg>
      <span>Clackdeck</span>
    </a>
    <button type="button" id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="site-nav">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
        <line x1="4" y1="7" x2="20" y2="7"/>
        <line x1="4" y1="12" x2="20" y2="12"/>
        <line x1="4" y1="17" x2="20" y2="17"/>
      </svg>
      <span>Menu</span>
    </button>
    <nav id="site-nav" class="site-nav" aria-label="Primary">
      ${links}
    </nav>
  </div>
</header>`;
}

function renderFooter() {
  const links = FOOTER_LINKS.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join("");
  return `<footer class="site-footer">
  <div class="footer-inner">
    <div><strong>Clackdeck</strong> — Browser typing speed test &amp; touch-typing deck. Runs 100% locally, no sign-up.</div>
    <nav class="footer-links" aria-label="Footer">${links}</nav>
  </div>
</footer>`;
}

function renderKeycapDeck(showFingerLegend) {
  const row1 = [
    ["q","lp"],["w","lr"],["e","lm"],["r","li"],["t","li"],["y","ri"],["u","ri"],["i","rm"],["o","rr"],["p","rp"]
  ];
  const row2 = [
    ["a","lp"],["s","lr"],["d","lm"],["f","li"],["g","li"],["h","ri"],["j","ri"],["k","rm"],["l","rr"],[";","rp"]
  ];
  const row3 = [
    ["z","lp"],["x","lr"],["c","lm"],["v","li"],["b","li"],["n","ri"],["m","ri"],[",","rm"],[".","rr"],["/","rp"]
  ];
  const mkRow = (keys, cls) => `<div class="deck-row ${cls}">${keys.map(([k, f]) => `<span class="keycap" data-key="${esc(k)}" data-finger="${f}">${esc(k.toUpperCase())}</span>`).join("")}</div>`;

  return `<div id="keycap-deck" class="deck-frame" aria-hidden="true">
  <div class="deck-header">
    <span>MECHANICAL KEYCAP DECK</span>
    <span>Live keystroke &amp; weak-key map</span>
  </div>
  <div class="next-key-compact">
    <span>Next expected key</span>
    <span id="next-key-tile" class="next-key-badge">A</span>
  </div>
  <div class="deck-rows">
    ${mkRow(row1, "deck-row-top")}
    ${mkRow(row2, "deck-row-home")}
    ${mkRow(row3, "deck-row-bot")}
    <div class="deck-row deck-row-space">
      <span class="keycap keycap-space" data-key="space">SPACE</span>
    </div>
  </div>
  ${showFingerLegend ? `<div class="finger-legend">
    <span><strong>Finger zones:</strong></span>
    <span>Pinky (Q A Z / P ; /)</span>
    <span>Ring (W S X / O L .)</span>
    <span>Middle (E D C / I K ,)</span>
    <span>Index (R T F G V B / Y U H J N M)</span>
  </div>` : ""}
</div>`;
}

function renderHead({ title, description, canonical, jsonLd }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="google-site-verification" content="${GSC_CONTENT}">
  <meta name="theme-color" content="#0B4F8A">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="preload" href="/fonts/chakra-petch-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/karla-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/styles.css">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Clackdeck">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${BASE}/og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${BASE}/og.jpg">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>`;
}

function buildToolPage(p) {
  const wc = wordCount(p.aeo);
  if (wc < 48 || wc > 64) {
    throw new Error(`AEO word count out of range on /${p.slug}: ${wc} words`);
  }
  if (p.title.length > 60) {
    throw new Error(`Title > 60 chars on /${p.slug}: "${p.title}" (${p.title.length})`);
  }
  if (p.description.length > 155) {
    throw new Error(`Description too long on /${p.slug}: ${p.description.length}`);
  }

  const pagePath = p.slug ? `/${p.slug}` : "/";
  const canonical = p.slug ? `${BASE}/${p.slug}` : `${BASE}/`;

  const graph = [
    ...(p.slug === "" ? [{
      "@type": "WebSite",
      "name": "Clackdeck",
      "url": `${BASE}/`,
    }] : []),
    {
      "@type": "WebApplication",
      "name": `Clackdeck — ${p.h1}`,
      "url": canonical,
      "applicationCategory": "EducationalApplication",
      "operatingSystem": "Any",
      "browserRequirements": "Requires JavaScript",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Clackdeck", "item": `${BASE}/` },
        ...(p.slug ? [{ "@type": "ListItem", "position": 2, "name": p.h1, "item": canonical }] : []),
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": p.faqs.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ];

  const jsonLd = { "@context": "https://schema.org", "@graph": graph };
  const initialTime = p.preset.mode === "timed"
    ? `${Math.floor(p.preset.duration / 60)}:${String(p.preset.duration % 60).padStart(2, "0")}`
    : "0:00";

  const html = `${renderHead({ title: p.title, description: p.description, canonical, jsonLd })}
<body>
  <a class="skip-link" href="#main-content">Skip to typing deck</a>
  ${renderHeader(pagePath)}
  <main id="main-content" class="page-main">
    <div id="clackdeck-app"
      class="workspace-grid ${p.preset.mobileLarge ? "is-mobile-large" : ""}"
      data-duration="${p.preset.duration}"
      data-mode="${p.preset.mode}"
      data-punctuation="${p.preset.punctuation}"
      data-finger-zones="${p.preset.fingerZones}"
      data-show-formula="${p.preset.showFormula}">

      <section class="area-controls" aria-label="Test controls">
        <div class="hero-head">
          <h1>${esc(p.h1)}</h1>
          <p class="hero-sub">${esc(p.sub)}</p>
        </div>

        <div class="chip-row" role="group" aria-label="Test duration and mode">
          <button type="button" class="chip-btn" data-chip-duration="30" aria-pressed="${p.preset.mode === "timed" && p.preset.duration === 30}">30s</button>
          <button type="button" class="chip-btn" data-chip-duration="60" aria-pressed="${p.preset.mode === "timed" && p.preset.duration === 60}">1 min</button>
          <button type="button" class="chip-btn" data-chip-duration="300" aria-pressed="${p.preset.mode === "timed" && p.preset.duration === 300}">5 min</button>
          <button type="button" class="chip-btn" data-chip-duration="600" aria-pressed="${p.preset.mode === "timed" && p.preset.duration === 600}">10 min</button>
          <button type="button" class="chip-btn" data-chip-mode="words" aria-pressed="${p.preset.mode === "words"}">50 words</button>
          <button type="button" class="chip-btn" data-chip-mode="paragraph" aria-pressed="${p.preset.mode === "paragraph"}">Paragraph</button>
          <button type="button" class="chip-btn" data-chip-punct="true" aria-pressed="${p.preset.punctuation}">Punctuation</button>
        </div>

        <div class="action-row">
          <button type="button" id="primary-cta" class="btn-primary" data-state="start">Start typing</button>
          <button type="button" id="restart-btn" class="btn-secondary">Restart</button>
          <button type="button" id="sound-btn" class="btn-secondary" aria-pressed="false">Click sound: Off</button>
          <button type="button" id="copy-link-btn" class="btn-secondary">Share setup</button>
          <button type="button" id="weak-drill-btn" class="btn-secondary" hidden>Practise weak keys</button>
        </div>

        <p id="hash-notice" class="hash-notice" role="status" hidden></p>

        <div class="meta-strip">
          <span id="status-line" aria-live="polite">Press Start typing or type the first letter to begin.</span>
          <span id="best-badge" class="best-badge" hidden></span>
        </div>
      </section>

      <aside class="area-readout" aria-label="Live split-flap readout">
        <div class="flap-board">
          <p class="flap-board-title">Split-flap readout</p>
          <div class="flap-grid">
            <div class="flap-tile">
              <span class="flap-label">WPM</span>
              <span id="flap-wpm" class="flap-value">—</span>
            </div>
            <div class="flap-tile">
              <span class="flap-label">ACC</span>
              <span id="flap-acc" class="flap-value">—</span>
            </div>
            <div class="flap-tile">
              <span class="flap-label">TIME</span>
              <span id="flap-time" class="flap-value">${initialTime}</span>
            </div>
          </div>
        </div>
        <div class="trust-strip">
          <strong>Runs in your browser</strong> — zero uploads, zero sign-up, free 1200×630 PNG result card.
        </div>
      </aside>

      <section class="area-deck" aria-label="Typing passage and mechanical keycap deck">
        <div class="passage-shell">
          <input id="typing-input" class="typing-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="text" aria-label="Type the passage shown here">
          <div id="passage-box" class="passage-box" aria-live="off">
            <div id="passage-display"></div>
          </div>
        </div>
        ${renderKeycapDeck(p.preset.fingerZones)}
      </section>

      <section id="result-panel" class="area-result result-panel" aria-label="Test result card" hidden>
        <h2>Session result</h2>
        <p id="result-summary" class="result-summary"></p>
        <p id="weak-keys-text" class="weak-keys-text"></p>
        <p id="result-formula" class="result-formula" hidden></p>
        <canvas id="result-card-canvas" class="result-card-preview" width="1200" height="630" aria-label="Downloadable typing test result card preview"></canvas>
        <div class="result-actions">
          <button type="button" id="download-card-btn" class="btn-primary">Download result card (PNG)</button>
          <button type="button" id="try-again-btn" class="btn-secondary">Try again</button>
          <button type="button" id="copy-result-btn" class="btn-secondary">Copy result</button>
          <button type="button" id="result-weak-btn" class="btn-secondary" hidden>Practise weak keys</button>
        </div>
        <p id="offline-hint" class="offline-hint" hidden>Works offline — add Clackdeck to your home screen for quick daily typing practice.</p>
      </section>

    </div>

    <section class="read-section" aria-label="Guide and reference">
      <h2>How this ${esc(p.h1.toLowerCase())} works</h2>
      <p class="aeo-answer">${esc(p.aeo)}</p>

      <h2>${esc(p.table.caption)}</h2>
      <div class="table-wrap">
        <table class="ref-table">
          <thead>
            <tr>${p.table.headers.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${p.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>

      <h2>Frequently asked questions</h2>
      <div class="faq-list">
        ${p.faqs.map((f) => `<article class="faq-item"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></article>`).join("")}
      </div>

      <h2>Next typing modes</h2>
      <div class="related-row">
        ${p.related.map((r) => `<a href="${r.href}">${esc(r.label)}</a>`).join("")}
      </div>
    </section>
  </main>
  ${renderFooter()}
  <script type="module" src="/js/app.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(REPO, p.file), html, "utf8");
  return { path: pagePath, wc, titleLen: p.title.length, descLen: p.description.length };
}

function buildInfoPage({ slug, file, title, description, h1, bodyHtml }) {
  const canonical = slug === "404" ? `${BASE}/404` : `${BASE}/${slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Clackdeck", "item": `${BASE}/` },
      { "@type": "ListItem", "position": 2, "name": h1, "item": canonical },
    ],
  };
  const html = `${renderHead({ title, description, canonical, jsonLd })}
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  ${renderHeader(`/${slug}`)}
  <main id="main-content" class="page-main">
    <article class="prose-card">
      <h1>${esc(h1)}</h1>
      ${bodyHtml}
    </article>
  </main>
  ${renderFooter()}
  <script type="module" src="/js/app.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(REPO, file), html, "utf8");
}

// Build all 10 tool pages
const stats = TOOL_PAGES.map(buildToolPage);

// Build /about, /privacy, /404
buildInfoPage({
  slug: "about",
  file: "about.html",
  title: "About Clackdeck | Clackdeck",
  description: "Learn how Clackdeck measures net WPM, accuracy, and weak keys locally in your browser with zero sign-up or uploads.",
  h1: "About Clackdeck",
  bodyHtml: `
    <p><strong>Clackdeck</strong> is a free, browser-side typing speed test and touch-typing practice deck. It opens with a passage ready to type, lights up each keystroke on a mechanical keycap deck, flips a split-flap WPM readout in real time, and lets you download a 1200×630 PNG result card without creating an account.</p>
    <h2>How Clackdeck calculates scores</h2>
    <p>Net WPM follows the standard five-character word unit: <strong>(correct characters ÷ 5) ÷ elapsed minutes</strong>. Raw WPM divides all keystrokes by five per minute. Accuracy is <strong>correct keystrokes ÷ total keystrokes</strong>, so backspaced typos still count honestly toward your error rate.</p>
    <h2>Weak-key heatmaps</h2>
    <p>Every keystroke is timed locally in your browser. Letters with misses or intervals above 1.5× your median keystroke pace are highlighted on the deck after you finish and listed in plain text so you can launch a targeted weak-key drill in one click.</p>
    <h2>Built to stay fast and quiet</h2>
    <p>All word lists, forty English paragraphs, fonts, and canvas card rendering are self-hosted with zero third-party CDNs, zero pop-ups, and zero ads.</p>
    <div class="related-row">
      <a href="/">Start a 1 minute typing test</a>
      <a href="/touch-typing">Try touch typing drills</a>
      <a href="/privacy">Read our privacy policy</a>
    </div>
  `,
});

buildInfoPage({
  slug: "privacy",
  file: "privacy.html",
  title: "Privacy | Clackdeck",
  description: "Clackdeck runs typing tests 100% in your browser. Your keystrokes are never uploaded, and local storage is written only when you finish a test.",
  h1: "Privacy",
  bodyHtml: `
    <p>Clackdeck is designed to run completely in your browser without accounts, logins, or server uploads.</p>
    <h2>What stays on your device</h2>
    <p>Your keystrokes, passage progress, weak-key stats, and downloaded PNG result cards are processed strictly inside your browser tab. Nothing you type is ever transmitted to a server.</p>
    <h2>Local storage behavior</h2>
    <p>Opening a Clackdeck page writes <strong>zero</strong> keys to <code>localStorage</code>. Only after you finish a typing test does Clackdeck save your personal best WPM per duration, your last 10 local runs, and your recent weak keys under the browser key <code>clackdeck:v1</code>. You can clear your browser site data at any time to remove it.</p>
    <h2>Shareable setup links</h2>
    <p>Clicking <strong>Share setup</strong> encodes only your test settings (duration, mode, punctuation) in the URL hash (<code>#s=...</code>). Opening a shared link applies those settings without overwriting your saved personal bests.</p>
    <h2>Basic page analytics</h2>
    <p>Clackdeck uses privacy-friendly Vercel Web Analytics (<code>/_vercel/insights/script.js</code>) for aggregate page-view counts without cookies or personal profiles.</p>
    <div class="related-row">
      <a href="/">Return to Clackdeck</a>
      <a href="/about">About Clackdeck</a>
    </div>
  `,
});

buildInfoPage({
  slug: "404",
  file: "404.html",
  title: "Page Not Found | Clackdeck",
  description: "This Clackdeck page could not be found. Return to the free typing speed test or choose a preset mode.",
  h1: "Page not found",
  bodyHtml: `
    <p>The typing test page you requested does not exist on Clackdeck. Pick a preset below to start typing right away.</p>
    <div class="related-row">
      <a href="/">Free typing test</a>
      <a href="/1-minute-typing-test">1 minute test</a>
      <a href="/5-minute-typing-test">5 minute test</a>
      <a href="/typing-practice">Typing practice</a>
    </div>
  `,
});

// Build sitemap.xml (exact 12 URLs)
const sitemapUrls = [
  ...TOOL_PAGES.map((p) => (p.slug ? `${BASE}/${p.slug}` : `${BASE}/`)),
  `${BASE}/about`,
  `${BASE}/privacy`,
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(REPO, "sitemap.xml"), sitemapXml, "utf8");

console.log("Generated 12 pages + 404.html + sitemap.xml");
console.table(stats);
