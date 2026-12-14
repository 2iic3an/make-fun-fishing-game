// GLOAMWATER interface: HUD, title, the catch card, the species log and
// pier shop, and the day's reckoning. Buttons are returned for the input layer.
import { VIEW, SPECIES, BAITS, RODS, LANTERN_PRICE, DAY_SECONDS, speciesById, rarityStars } from './config.js';
import { clamp, TAU } from './random.js';
import { basketValue, speciesFound, dayGrade, duskAmount } from './world.js';
import { drawFish } from './render.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Avenir Next", "Segoe UI", system-ui, sans-serif';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.save();
  ctx.shadowColor = 'rgba(4,10,24,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  roundRect(ctx, x, y, w, h, 20);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, `rgba(22,42,62,${alpha})`);
  grad.addColorStop(1, `rgba(13,28,46,${alpha})`);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(240,196,110,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 15);
  ctx.strokeStyle = 'rgba(240,196,110,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function button(ctx, buttons, id, x, y, w, h, label, opts = {}) {
  const { fill = '#c95f3c', text = '#fff6e6', font = 19, disabled = false } = opts;
  ctx.save();
  ctx.shadowColor = 'rgba(4,10,24,0.45)';
  ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 13);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, disabled ? '#5a6274' : fill);
  grad.addColorStop(1, disabled ? '#454c5e' : shade(fill));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,236,200,0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = disabled ? '#c9cede' : text;
  ctx.font = `700 ${font}px ${SANS}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  if (!disabled) buttons.push({ id, x, y, w, h });
}

function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (n >> 16) - 34), g = Math.max(0, ((n >> 8) & 255) - 30), b = Math.max(0, (n & 255) - 26);
  return `rgb(${r},${g},${b})`;
}

function pill(ctx, x, y, w, label, value, accent = '#ffd98a') {
  roundRect(ctx, x, y, w, 44, 22);
  ctx.fillStyle = 'rgba(10,24,42,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,196,110,0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(230,240,250,0.78)';
  ctx.font = `600 13px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 16, y + 23);
  ctx.fillStyle = accent;
  ctx.font = `800 20px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w - 15, y + 23);
}

export function drawUI(ctx, g) {
  const buttons = [];
  drawHud(ctx, g, buttons);
  if (g.mode === 'title') drawTitle(ctx, g, buttons);
  if (g.mode === 'aim') drawAimMeter(ctx, g);
  if (g.mode === 'fight') drawFightMeters(ctx, g);
  if (g.mode === 'catch' && g.lastCatch) drawCatchCard(ctx, g, buttons);
  if (g.mode === 'log') drawLogShop(ctx, g, buttons);
  if (g.mode === 'end') drawDayEnd(ctx, g, buttons);
  drawPrompt(ctx, g);
  return buttons;
}

function drawHud(ctx, g, buttons) {
  if (g.mode === 'title') return;
  pill(ctx, 18, 16, 158, 'COINS', `${g.coins}`, '#ffd76e');
  pill(ctx, 188, 16, 172, 'CAUGHT', `${g.totalCaught} fish`, '#a8e6ff');
  pill(ctx, 372, 16, 176, 'SPECIES', `${speciesFound(g)} / 12`, '#b8f0c8');
  pill(ctx, 560, 16, 196, 'BASKET', `${basketValue(g)} coins`, '#ffc4a3');

  // Day progress: a little sun travelling to the water.
  const dx = 786, dw = 218;
  roundRect(ctx, dx, 16, dw, 44, 22);
  ctx.fillStyle = 'rgba(10,24,42,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,196,110,0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  const t = duskAmount(g);
  const grad = ctx.createLinearGradient(dx + 14, 0, dx + dw - 14, 0);
  grad.addColorStop(0, '#ffd98a'); grad.addColorStop(0.7, '#ff9e5e'); grad.addColorStop(1, '#7a5aa8');
  roundRect(ctx, dx + 14, 33, dw - 28, 9, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  roundRect(ctx, dx + 14, 33, (dw - 28) * t, 9, 5);
  ctx.fillStyle = grad;
  ctx.fill();
  const sunX = dx + 14 + (dw - 28) * t;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, 37.5, 8.5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(230,240,250,0.9)';
  ctx.font = `700 13px ${SANS}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const mins = Math.max(0, Math.ceil(g.dayLeft));
  ctx.fillText(t > 0.82 ? 'GLOAMING' : `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')} of light`, dx + 16, 25);

  button(ctx, buttons, 'log', 1022, 16, 118, 44, '📖 Log · Shop', { fill: '#2e6e8c', font: 16 });
  button(ctx, buttons, 'sound', 1152, 16, 110, 44, g.muted ? '🔇 Muted' : '🔊 Sound', { fill: '#2e6e8c', font: 16 });
}

function promptText(g) {
  switch (g.mode) {
    case 'title': return 'ENTER or click Start — one day, twelve species, one old king.';
    case 'aim': return g.charging
      ? 'Release to cast!  ← → aim the rod'
      : 'HOLD mouse / SPACE / touch to charge — release to cast · ← → aim · L log & shop';
    case 'flying': return 'Away it goes…';
    case 'wait': return 'Watch the bobber. Nibbles tease — strike only on the BITE! · R reel in';
    case 'bite': return 'BITE! Press SPACE or click NOW!';
    case 'fight': return 'HOLD to reel · release when it surges · ← → steer against the run';
    case 'catch': return 'ENTER / click to cast again · L to open the log';
    case 'log': return 'Sell the basket, upgrade your gear · 1 sell · 2 bait · 3 rod · 4 lantern · ESC back';
    case 'end': return 'ENTER to fish another day';
    default: return '';
  }
}

function drawPrompt(ctx, g) {
  if (g.mode === 'log' || g.mode === 'end') return;
  const text = g.messageTimer > 0 && g.message ? g.message : promptText(g);
  if (!text) return;
  ctx.font = `700 20px ${SANS}`;
  const w = Math.min(1120, ctx.measureText(text).width + 52);
  const x = (VIEW.w - w) / 2, y = VIEW.h - 58;
  roundRect(ctx, x, y, w, 42, 21);
  ctx.fillStyle = g.mode === 'bite' ? 'rgba(150,52,20,0.92)' : 'rgba(10,24,42,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,196,110,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fff6e6';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.w / 2, y + 22);
}

function drawTitle(ctx, g, buttons) {
  // Title block over the sunset, scene still alive behind it.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(60,20,40,0.65)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fff6e6';
  ctx.font = `900 92px ${SERIF}`;
  ctx.fillText('GLOAMWATER', VIEW.w / 2 + 120, 128);
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffd98a';
  ctx.font = `italic 700 30px ${SERIF}`;
  ctx.fillText('— a lantern fishing day —', VIEW.w / 2 + 120, 172);
  ctx.restore();

  panel(ctx, 742, 196, 470, 196, 0.82);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = `600 20px ${SANS}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const lines = [
    '🎣  Hold to charge, release to cast.',
    '🐟  Strike on the BITE, then reel against',
    '      the tension — ease off on the surge.',
    '📖  Fill the log of 12 species, sell the',
    '      basket, upgrade bait, rod & lantern.',
    '🌇  One day of light. The king rises at dusk.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 776, 218 + i * 29));

  button(ctx, buttons, 'start', 842, 412, 270, 60, '▶  Start the Day', { fill: '#c95f3c', font: 24 });
  ctx.fillStyle = 'rgba(255,246,230,0.92)';
  ctx.font = `600 16px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('Keyboard · mouse · touch    ·    M sound    ·    works offline', 977, 492);
}

function drawAimMeter(ctx, g) {
  const x = 430, y = 96, w = 420, h = 30;
  panel(ctx, x - 18, y - 44, w + 36, 104, 0.78);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = `800 17px ${SANS}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(g.charging ? 'CAST POWER' : 'CAST — hold to charge', x, y - 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`${Math.round(g.charging ? g.power : 0)}%`, x + w, y - 22);
  roundRect(ctx, x, y, w, h, 15);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  if (g.charging && g.power > 0) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#7fd4a8'); grad.addColorStop(0.55, '#ffd76e'); grad.addColorStop(1, '#e0643c');
    roundRect(ctx, x + 3, y + 3, (w - 6) * g.power / 100, h - 6, 12);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  // Sweet-spot marker for deep water.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(x + w * 0.78, y - 4, 2.5, h + 8);
  ctx.font = `600 12px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('deep', x + w * 0.78, y + h + 13);
}

function drawFightMeters(ctx, g) {
  const f = g.hookFish, fight = g.fight;
  if (!f || !fight) return;
  const sp = speciesById(f.speciesId);
  const rod = RODS[g.rodTier];
  const x = 400, y = 84, w = 480;
  panel(ctx, x - 20, y - 16, w + 40, 138, 0.84);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6e6';
  ctx.font = `900 25px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(`🎣 ${sp.name}`, x, y + 12);
  ctx.fillStyle = '#ffd76e';
  ctx.font = `700 18px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(rarityStars(sp.rarity), x + w, y + 12);

  // Tension bar with the danger zone at the rod's limit.
  const tensionPct = clamp(fight.tension / rod.tensionCap, 0, 1);
  ctx.fillStyle = 'rgba(230,240,250,0.85)';
  ctx.font = `800 14px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(fight.warning > 0 ? '⚠ IT\'S ABOUT TO RUN…' : fight.surge > 0 ? '💥 SURGE — EASE OFF!' : 'LINE TENSION', x, y + 42);
  roundRect(ctx, x, y + 54, w, 22, 11);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  const tGrad = ctx.createLinearGradient(x, 0, x + w, 0);
  tGrad.addColorStop(0, '#7fd4a8'); tGrad.addColorStop(0.55, '#ffd76e'); tGrad.addColorStop(0.85, '#e0643c'); tGrad.addColorStop(1, '#c92e2e');
  roundRect(ctx, x + 3, y + 57, (w - 6) * tensionPct, 16, 8);
  ctx.fillStyle = tGrad;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w - 4, y + 50, 3, 30);

  // Distance bar: fish icon travels toward the pier.
  ctx.fillStyle = 'rgba(230,240,250,0.85)';
  ctx.fillText(`DISTANCE  ${Math.max(0, fight.dist).toFixed(0)} m`, x, y + 94);
  roundRect(ctx, x, y + 104, w, 14, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  const caught = clamp(1 - fight.dist / 80, 0, 1);
  roundRect(ctx, x + 3, y + 107, (w - 6) * caught, 8, 4);
  ctx.fillStyle = '#7fd4e8';
  ctx.fill();
  drawFish(ctx, { speciesId: sp.id, x: x + 14 + (w - 28) * (1 - caught), y: y + 111, dir: -1, scale: 0.42, phase: 2, state: 'swim' }, g.time, 1);
}

function drawCatchCard(ctx, g, buttons) {
  const c = g.lastCatch;
  const sp = speciesById(c.speciesId);
  const x = 372, y = 108, w = 536, h = 470;
  panel(ctx, x, y, w, h, 0.93);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 19px ${SANS}`;
  ctx.fillText(c.isNew ? '✦ NEW SPECIES FOR THE LOG ✦' : '✦ LANDED ✦', x + w / 2, y + 38);
  ctx.fillStyle = '#fff6e6';
  ctx.font = `900 44px ${SERIF}`;
  ctx.fillText(sp.name, x + w / 2, y + 82);
  ctx.fillStyle = '#ffd76e';
  ctx.font = `700 24px ${SANS}`;
  ctx.fillText(rarityStars(sp.rarity), x + w / 2, y + 118);

  // The fish, big, in a pool of light.
  const pool = ctx.createRadialGradient(x + w / 2, y + 222, 8, x + w / 2, y + 222, 215);
  pool.addColorStop(0, 'rgba(127,212,232,0.34)');
  pool.addColorStop(1, 'rgba(127,212,232,0)');
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 222, 228, 104, 0, 0, TAU); ctx.fill();
  drawFish(ctx, { speciesId: sp.id, x: x + w / 2, y: y + 222, dir: 1, scale: Math.min(2.65, Math.max(2.0, c.scale * 1.3)), phase: 1.2, state: 'swim' }, g.time, 1);

  ctx.fillStyle = '#eaf2fa';
  ctx.font = `800 27px ${SANS}`;
  ctx.fillText(`${c.kg.toFixed(2)} kg   ·   ${c.cm} cm   ·   ${c.value} coins`, x + w / 2, y + 338);
  ctx.fillStyle = 'rgba(230,240,250,0.82)';
  ctx.font = `italic 600 19px ${SERIF}`;
  ctx.fillText(`“${sp.blurb}”`, x + w / 2, y + 372);
  ctx.font = `700 18px ${SANS}`;
  ctx.fillStyle = '#b8f0c8';
  ctx.fillText(`Caught ${g.totalCaught} · Species ${speciesFound(g)}/12 · Basket ${basketValue(g)} coins${c.isBest && !c.isNew ? ' · ★ personal best!' : ''}`, x + w / 2, y + 404);
  button(ctx, buttons, 'continue', x + w / 2 - 150, y + h - 58, 300, 46, 'Cast Again  ▶', { fill: '#c95f3c', font: 20 });
}

function drawLogShop(ctx, g, buttons) {
  // Dim the lake behind the book.
  ctx.fillStyle = 'rgba(6,14,28,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 56, y = 40, w = 1168, h = 640;
  panel(ctx, x, y, w, h, 0.96);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6e6';
  ctx.font = `900 34px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('📖  Log & Pier Shop', x + 36, y + 44);
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 19px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${g.coins} coins · basket ${basketValue(g)} · caught ${g.totalCaught} · species ${speciesFound(g)}/12`, x + w - 36, y + 44);

  // Species grid: 4 × 3.
  const gx = x + 36, gy = y + 84, cw = 196, ch = 128, gap = 12;
  SPECIES.forEach((sp, i) => {
    const cx = gx + (i % 4) * (cw + gap);
    const cy = gy + Math.floor(i / 4) * (ch + gap);
    const entry = g.log[sp.id];
    const found = entry.count > 0;
    roundRect(ctx, cx, cy, cw, ch, 14);
    ctx.fillStyle = found ? 'rgba(46,110,140,0.4)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = found ? 'rgba(240,196,110,0.55)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (found) {
      drawFish(ctx, { speciesId: sp.id, x: cx + cw / 2, y: cy + 42, dir: 1, scale: 1.05, phase: i, state: 'swim' }, g.time, 1);
    } else {
      ctx.save();
      ctx.globalAlpha = 0.32;
      drawFish(ctx, { speciesId: sp.id, x: cx + cw / 2, y: cy + 42, dir: 1, scale: 1.05, phase: i, state: 'swim' }, g.time, 1);
      ctx.restore();
      ctx.fillStyle = 'rgba(230,240,250,0.75)';
      ctx.font = `900 30px ${SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillText('?', cx + cw / 2, cy + 42);
    }
    ctx.fillStyle = found ? '#fff6e6' : 'rgba(230,240,250,0.55)';
    ctx.font = `800 16.5px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(found ? sp.name : 'Undiscovered', cx + cw / 2, cy + 84);
    ctx.fillStyle = '#ffd76e';
    ctx.font = `700 13.5px ${SANS}`;
    ctx.fillText(found ? `${rarityStars(sp.rarity)}  ×${entry.count}  best ${entry.bestKg.toFixed(2)}kg` : rarityStars(sp.rarity), cx + cw / 2, cy + 106);
  });

  // Shop column.
  const sx = gx + 4 * (cw + gap) + 8, sw = x + w - sx - 36;
  let sy = gy;
  ctx.fillStyle = '#ffd98a';
  ctx.font = `900 23px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('Pier Shop', sx, sy + 12);
  sy += 36;
  button(ctx, buttons, 'sell', sx, sy, sw, 52, `🧺 Sell basket — ${basketValue(g)} coins`, { fill: '#3f8f5f', font: 18, disabled: basketValue(g) <= 0 });
  sy += 66;
  sy = shopRow(ctx, g, buttons, 'bait', sx, sy, sw, '🪱 Bait', BAITS[g.baitTier].name,
    g.baitTier < BAITS.length - 1 ? BAITS[g.baitTier + 1] : null, g.coins);
  sy = shopRow(ctx, g, buttons, 'rod', sx, sy, sw, '🎣 Rod', RODS[g.rodTier].name,
    g.rodTier < RODS.length - 1 ? RODS[g.rodTier + 1] : null, g.coins);
  // Lantern row.
  ctx.fillStyle = '#f4ecd8';
  ctx.font = `800 17px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('🏮 Pier lantern', sx, sy + 12);
  ctx.fillStyle = 'rgba(230,240,250,0.8)';
  ctx.font = `600 14.5px ${SANS}`;
  ctx.fillText(g.hasLantern ? 'Lit — rare fish gather.' : 'Rare fish gather to light.', sx, sy + 36);
  if (!g.hasLantern) {
    button(ctx, buttons, 'lantern', sx, sy + 50, sw, 44, `Buy — ${LANTERN_PRICE} coins`, { fill: '#b8862e', font: 17, disabled: g.coins < LANTERN_PRICE });
  } else {
    button(ctx, buttons, 'none', sx, sy + 50, sw, 44, '✓ Lit', { fill: '#3f8f5f', font: 17, disabled: true });
  }
  sy += 112;
  ctx.fillStyle = 'rgba(230,240,250,0.85)';
  ctx.font = `600 15px ${SANS}`;
  const worth = g.coins + basketValue(g);
  ctx.fillText(`Day's worth so far: ${worth} coins`, sx, sy + 8);
  ctx.fillText(`Light left: ${Math.max(0, Math.ceil(g.dayLeft))}s of ${DAY_SECONDS}s`, sx, sy + 32);

  button(ctx, buttons, 'close-log', x + w / 2 - 140, y + h - 62, 280, 48, 'Back to the Pier  ▶', { fill: '#c95f3c', font: 19 });
}

function shopRow(ctx, g, buttons, id, x, y, w, label, current, next, coins) {
  ctx.fillStyle = '#f4ecd8';
  ctx.font = `800 17px ${SANS}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 12);
  ctx.fillStyle = 'rgba(230,240,250,0.85)';
  ctx.font = `600 14.5px ${SANS}`;
  ctx.fillText(`Now: ${current}`, x, y + 36);
  if (next) {
    button(ctx, buttons, id, x, y + 50, w, 44, `${next.name} — ${next.price}c`, { fill: '#b8862e', font: 16.5, disabled: coins < next.price });
  } else {
    button(ctx, buttons, 'none', x, y + 50, w, 44, '✓ Best gear', { fill: '#3f8f5f', font: 16.5, disabled: true });
  }
  return y + 112;
}

function drawDayEnd(ctx, g, buttons) {
  ctx.fillStyle = 'rgba(6,14,28,0.4)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 352, y = 92, w = 576, h = 512;
  panel(ctx, x, y, w, h, 0.95);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = `800 20px ${SANS}`;
  ctx.fillText('🌙  THE LANTERNS BURN LOW', x + w / 2, y + 46);
  ctx.fillStyle = '#fff6e6';
  ctx.font = `900 46px ${SERIF}`;
  ctx.fillText('The Day\'s Worth', x + w / 2, y + 94);

  const best = SPECIES
    .filter((s) => g.log[s.id].count > 0)
    .sort((a, b) => g.log[b.id].bestKg - g.log[a.id].bestKg)[0];
  const rows = [
    ['Fish caught', `${g.totalCaught}`],
    ['Species in the log', `${speciesFound(g)} / 12`],
    ['Coins earned', `${g.coins}`],
    ['Biggest catch', best ? `${best.name} · ${g.log[best.id].bestKg.toFixed(2)} kg` : '—'],
    ['Gear', `${RODS[g.rodTier].name} · ${BAITS[g.baitTier].name}${g.hasLantern ? ' · lantern lit' : ''}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 152 + i * 46;
    ctx.fillStyle = 'rgba(230,240,250,0.8)';
    ctx.font = `600 20px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 64, ry);
    ctx.fillStyle = '#ffd98a';
    ctx.font = `800 19px ${SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 64, ry);
    ctx.strokeStyle = 'rgba(240,196,110,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 64, ry + 22); ctx.lineTo(x + w - 64, ry + 22); ctx.stroke();
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b8f0c8';
  ctx.font = `900 30px ${SERIF}`;
  ctx.fillText(dayGrade(g), x + w / 2, y + 408);
  button(ctx, buttons, 'start', x + w / 2 - 150, y + h - 70, 300, 52, '▶  Fish Another Day', { fill: '#c95f3c', font: 20 });
}
