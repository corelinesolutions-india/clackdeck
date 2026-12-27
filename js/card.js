// 1200x630 PNG Result Card generator (all text >= 24px inside exported PNG)

const DECK_ROWS = [
  ["q","w","e","r","t","y","u","i","o","p"],
  ["a","s","d","f","g","h","j","k","l",";"],
  ["z","x","c","v","b","n","m",",","."],
];

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderResultCardCanvas(canvas, result) {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch {}
  }

  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Powder-blue anodized deck canvas
  ctx.fillStyle = "#C5DDF0";
  ctx.fillRect(0, 0, W, H);

  // Subtle machined outer frame
  drawRoundRect(ctx, 28, 28, W - 56, H - 56, 20);
  ctx.fillStyle = "#F8FBFC";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#5B7385";
  ctx.stroke();

  // Top dark anodized header band
  drawRoundRect(ctx, 48, 48, W - 96, 84, 14);
  ctx.fillStyle = "#17242F";
  ctx.fill();

  // Brand + title (>= 24px)
  ctx.fillStyle = "#F4F8FA";
  ctx.font = '700 34px "Chakra Petch", sans-serif';
  ctx.textBaseline = "middle";
  ctx.fillText("CLACKDECK", 76, 90);

  ctx.fillStyle = "#C5DDF0";
  ctx.font = '500 24px "Karla", sans-serif';
  const modeTitle = (result.label || "1 min typing test").toUpperCase();
  ctx.fillText(modeTitle, 330, 91);

  const dateText = result.dateLabel || new Date().toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
  ctx.textAlign = "right";
  ctx.fillStyle = "#F4F8FA";
  ctx.font = '500 24px "Karla", sans-serif';
  ctx.fillText(dateText, W - 76, 91);
  ctx.textAlign = "left";

  // 3 Split-Flap Departure Readout Tiles
  const tiles = [
    { label: "NET WPM", value: String(result.netWpm ?? 0), accent: true },
    { label: "ACCURACY", value: (result.accuracy ?? 100) === 100 ? "100%" : `${Number(result.accuracy).toFixed(1)}%`, accent: false },
    { label: "RAW WPM", value: String(result.rawWpm ?? result.netWpm ?? 0), accent: false },
  ];

  const tileY = 158;
  const tileH = 172;
  const tileGap = 24;
  const tileW = Math.floor((W - 96 - tileGap * 2) / 3);

  tiles.forEach((tile, i) => {
    const tx = 48 + i * (tileW + tileGap);
    drawRoundRect(ctx, tx, tileY, tileW, tileH, 14);
    ctx.fillStyle = tile.accent ? "#0B4F8A" : "#17242F";
    ctx.fill();

    // Split-flap horizontal seam
    ctx.strokeStyle = tile.accent ? "#07355E" : "#0D171F";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx + 12, tileY + 104);
    ctx.lineTo(tx + tileW - 12, tileY + 104);
    ctx.stroke();

    // Label (>= 24px)
    ctx.fillStyle = "#C5DDF0";
    ctx.font = '700 24px "Karla", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(tile.label, tx + tileW / 2, tileY + 34);

    // Big split-flap numeral
    ctx.fillStyle = "#F4F8FA";
    ctx.font = '700 76px "Chakra Petch", sans-serif';
    ctx.fillText(tile.value, tx + tileW / 2, tileY + 110);
  });
  ctx.textAlign = "left";

  // Bottom section: Mini Weak-Key Deck Heatmap (left) + Summary text (right)
  const botY = 356;
  drawRoundRect(ctx, 48, botY, 640, 178, 14);
  ctx.fillStyle = "#C5DDF0";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#5B7385";
  ctx.stroke();

  const weakSet = new Set((result.weakKeys || []).map((k) => String(k).toLowerCase()));
  const keyMap = result.keyMap || {};

  DECK_ROWS.forEach((row, rIdx) => {
    const kw = 54;
    const kh = 46;
    const kg = 6;
    const rowW = row.length * kw + (row.length - 1) * kg;
    const startX = 48 + Math.floor((640 - rowW) / 2);
    const ky = botY + 14 + rIdx * (kh + 7);
    row.forEach((k, cIdx) => {
      const kx = startX + cIdx * (kw + kg);
      const isWeak = weakSet.has(k) || (keyMap[k] && keyMap[k].level === "high");
      const isMid = !isWeak && keyMap[k] && keyMap[k].level === "mid";
      drawRoundRect(ctx, kx, ky, kw, kh, 7);
      ctx.fillStyle = isWeak ? "#8A3B00" : isMid ? "#0B4F8A" : "#24384A";
      ctx.fill();
      ctx.fillStyle = "#F4F8FA";
      ctx.font = '700 24px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(k.toUpperCase(), kx + kw / 2, ky + kh / 2 + 1);
    });
  });
  ctx.textAlign = "left";

  // Right summary box
  drawRoundRect(ctx, 712, botY, W - 760, 178, 14);
  ctx.fillStyle = "#E9F3FA";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#5B7385";
  ctx.stroke();

  ctx.fillStyle = "#12263A";
  ctx.font = '700 26px "Chakra Petch", sans-serif';
  ctx.fillText("SESSION BREAKDOWN", 736, botY + 38);

  ctx.font = '500 24px "Karla", sans-serif';
  ctx.fillStyle = "#12263A";
  const charsLine = `Correct: ${result.correctChars ?? 0}  •  Errors: ${result.errorCount ?? 0}`;
  ctx.fillText(charsLine, 736, botY + 86);

  const weakText = result.weakKeys && result.weakKeys.length
    ? `Weak keys: ${result.weakKeys.map((k) => k.toUpperCase()).join(", ")}`
    : "Weak keys: None (clean run)";
  ctx.fillStyle = result.weakKeys && result.weakKeys.length ? "#8A3B00" : "#0F5A3C";
  ctx.font = '700 24px "Karla", sans-serif';
  ctx.fillText(weakText, 736, botY + 134);

  // Footer strip (>= 24px)
  ctx.fillStyle = "#3D5566";
  ctx.font = '700 24px "Karla", sans-serif';
  ctx.fillText("clackdeck.vercel.app", 54, H - 56);
  ctx.textAlign = "right";
  ctx.font = '500 24px "Karla", sans-serif';
  ctx.fillText("Free browser typing test · Zero sign-up", W - 54, H - 56);
  ctx.textAlign = "left";

  return canvas;
}

export async function downloadResultCardPng(canvas, result) {
  await renderResultCardCanvas(canvas, result);
  const wpm = Math.max(0, Math.round(result.netWpm ?? 0));
  const filename = `clackdeck-result-${wpm}wpm.png`;
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve(false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      resolve(true);
    }, "image/png");
  });
}
