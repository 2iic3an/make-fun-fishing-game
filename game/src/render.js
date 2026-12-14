// GLOAMWATER painting: a sunset over the lake, and the lake itself below
// the surface — light rays, reeds, lanterns, and every fish drawn by code.
import { VIEW, speciesById } from './config.js';
import { clamp, lerp, TAU } from './random.js';
import { ROD_TIP, duskAmount } from './world.js';

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`;
}

export function drawScene(ctx, g) {
  const dusk = duskAmount(g);
  drawSky(ctx, g, dusk);
  drawWater(ctx, g, dusk);
  drawPier(ctx, g, dusk);
  drawFisherman(ctx, g, dusk);
  drawLineAndBobber(ctx, g);
  drawParticles(ctx, g);
  if (dusk > 0.45) drawFireflies(ctx, g, dusk);
}

function drawSky(ctx, g, dusk) {
  const { w, surface } = VIEW;
  const sky = ctx.createLinearGradient(0, 0, 0, surface);
  sky.addColorStop(0, mix('#7fb2d9', '#2c2a55', dusk));
  sky.addColorStop(0.45, mix('#f2b879', '#8a4a72', dusk));
  sky.addColorStop(0.8, mix('#ff9e5e', '#e0643c', dusk));
  sky.addColorStop(1, mix('#ffd98a', '#f28a4e', dusk));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, surface + 2);

  // Sun sinking toward the water as the day runs out.
  const sunX = 1015, sunY = lerp(118, 292, dusk), sunR = 52;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 210);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)');
  glow.addColorStop(0.25, 'rgba(255,190,110,0.45)');
  glow.addColorStop(1, 'rgba(255,160,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 220, sunY - 220, 440, 440);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,120,0.85)';
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR - 9, 0, TAU); ctx.fill();

  // Stars arriving with the gloaming.
  if (dusk > 0.35) {
    ctx.fillStyle = `rgba(255,255,240,${(dusk - 0.35) * 1.1})`;
    for (let i = 0; i < 70; i++) {
      const x = (i * 173.3) % w, y = (i * 97.7) % 170;
      const tw = 0.5 + 0.5 * Math.sin(g.time * 2 + i * 1.7);
      ctx.globalAlpha = tw * (dusk - 0.3);
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }

  drawClouds(ctx, g, dusk);
  drawMountains(ctx, dusk);
  drawBirds(ctx, g, dusk);
}

function drawClouds(ctx, g, dusk) {
  const clouds = [
    { x: 180, y: 74, s: 1.15, v: 4 }, { x: 520, y: 52, s: 0.8, v: 6 },
    { x: 760, y: 108, s: 1.35, v: 3 }, { x: 1120, y: 64, s: 0.95, v: 5 },
    { x: 360, y: 132, s: 0.7, v: 7 },
  ];
  for (const c of clouds) {
    const x = ((c.x + g.time * c.v) % 1450) - 90;
    ctx.fillStyle = mix('#ffe9d2', '#6e4a72', dusk * 0.8);
    ctx.globalAlpha = 0.82;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -13, 27], [-14, -9, 22]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * c.s, c.y + dy * c.s, r * c.s * 1.5, r * c.s * 0.52, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function ridge(ctx, points, baseY, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-10, baseY);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.w + 10, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawMountains(ctx, dusk) {
  ridge(ctx, [[0, 252], [150, 168], [300, 232], [470, 138], [640, 226], [810, 158], [990, 238], [1140, 176], [1280, 240]],
    VIEW.surface, mix('#8a6a8f', '#3d3358', dusk));
  ridge(ctx, [[0, 288], [190, 214], [360, 272], [560, 198], [760, 276], [950, 222], [1130, 282], [1280, 238]],
    VIEW.surface + 2, mix('#5d4a6e', '#2a2342', dusk));
  // Pine silhouettes along the near shore.
  ctx.fillStyle = mix('#33413a', '#1c2438', dusk);
  for (let i = 0; i < 46; i++) {
    const x = 400 + i * 19.5 + Math.sin(i * 7.3) * 6;
    const h = 22 + ((i * 37) % 20);
    const y = VIEW.surface + 2;
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x - 7, y); ctx.lineTo(x + 7, y);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1.2, y - 5, 2.4, 5);
  }
}

function drawBirds(ctx, g, dusk) {
  if (dusk > 0.8) return;
  ctx.strokeStyle = 'rgba(40,32,54,0.75)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = ((i * 260 + g.time * (16 + i * 3)) % 1400) - 60;
    const y = 66 + i * 17 + Math.sin(g.time * 1.4 + i * 2) * 6;
    const flap = Math.sin(g.time * 7 + i * 1.9) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 11, y + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, g, dusk) {
  const { w, h, surface } = VIEW;
  const water = ctx.createLinearGradient(0, surface, 0, h);
  water.addColorStop(0, mix('#2e8fa3', '#274a72', dusk));
  water.addColorStop(0.35, mix('#1d6e8c', '#1b3a63', dusk));
  water.addColorStop(0.75, mix('#144a6e', '#12294d', dusk));
  water.addColorStop(1, mix('#0d3350', '#0a1e3a', dusk));
  ctx.fillStyle = water;
  ctx.fillRect(0, surface, w, h - surface);

  drawLightRays(ctx, g, dusk);
  drawLakeBed(ctx, g, dusk);

  // Ambient fish behind the action, hooked fish in front.
  for (const f of g.fish) if (f.state !== 'hooked') drawFish(ctx, f, g.time, 0.92);
  drawBubbles(ctx, g);
  drawReeds(ctx, g, dusk);
  if (g.hookFish && g.hookFish.state === 'hooked') drawFish(ctx, g.hookFish, g.time, 1);

  // Surface skin: sun glitter path + moving wave lines.
  const sunX = 1015;
  for (let i = 0; i < 46; i++) {
    const y = surface + 4 + i * 3.4;
    const spread = 26 + i * 4.6;
    const x = sunX + Math.sin(i * 12.9 + g.time * 1.6) * spread * 0.55;
    const len = 14 + ((i * 29) % 34) * (1 - i / 60);
    ctx.strokeStyle = `rgba(255,214,140,${0.5 * (1 - i / 50)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const y = surface + 2 + row * 7 + Math.sin(x * 0.03 + g.time * (1.6 + row * 0.5) + row * 2) * 2.2;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.55 - row * 0.15;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Ripples.
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(215,245,255,${0.55 * r.life})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.22, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.14, 0, 0, TAU); ctx.stroke();
  }
}

function drawLightRays(ctx, g, dusk) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const x = 470 + i * 118 + Math.sin(g.time * 0.35 + i * 1.8) * 26;
    const grad = ctx.createLinearGradient(x, VIEW.surface, x + 90, 690);
    grad.addColorStop(0, `rgba(255,224,160,${0.13 * (1 - dusk * 0.55)})`);
    grad.addColorStop(1, 'rgba(255,224,160,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.surface);
    ctx.lineTo(x + 44, VIEW.surface);
    ctx.lineTo(x + 150, 700);
    ctx.lineTo(x + 60, 700);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawLakeBed(ctx, g, dusk) {
  const { w, h } = VIEW;
  ctx.fillStyle = mix('#8a7a52', '#3d3a4a', dusk);
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 676);
  for (let x = 0; x <= w; x += 80) ctx.lineTo(x, 676 + Math.sin(x * 0.011 + 2) * 12);
  ctx.lineTo(w, h);
  ctx.closePath(); ctx.fill();
  // Rocks.
  for (const [x, y, r] of [[470, 682, 30], [640, 694, 22], [820, 684, 36], [1030, 694, 26], [1190, 682, 32], [560, 700, 18], [940, 702, 20]]) {
    ctx.fillStyle = mix('#5d6a72', '#2e3448', dusk);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.28, r * 0.45, r * 0.2, -0.4, 0, TAU); ctx.fill();
  }
  // Swaying weed.
  ctx.strokeStyle = mix('#2e7d5b', '#1d4a44', dusk);
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = 420 + i * 25 + Math.sin(i * 5.1) * 8;
    const height = 44 + ((i * 41) % 52);
    const sway = Math.sin(g.time * 1.1 + i * 0.9) * 9;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, 692);
    ctx.quadraticCurveTo(x + sway * 0.4, 692 - height * 0.55, x + sway, 692 - height);
    ctx.stroke();
  }
}

function drawReeds(ctx, g, dusk) {
  // Foreground reeds at the right bank.
  ctx.strokeStyle = mix('#2a4a3a', '#16203a', dusk);
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 1218 + i * 4.4 + Math.sin(i * 3.7) * 5;
    const height = 120 + ((i * 53) % 90);
    const sway = Math.sin(g.time * 0.9 + i) * 6;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 700);
    ctx.quadraticCurveTo(x + sway * 0.3, 700 - height * 0.6, x + sway, 700 - height);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.fillStyle = '#6e4a2a';
      ctx.beginPath(); ctx.ellipse(x + sway, 700 - height + 12, 4.5, 15, sway * 0.02, 0, TAU); ctx.fill();
    }
  }
}

function drawBubbles(ctx, g) {
  ctx.strokeStyle = 'rgba(210,240,255,0.55)';
  ctx.lineWidth = 1.4;
  for (const b of g.bubbles) {
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, TAU); ctx.fill();
  }
}

// One fish, drawn from its species palette. dir flips it; phase wiggles the tail.
export function drawFish(ctx, f, time, alpha = 1) {
  const sp = speciesById(f.speciesId);
  const len = 54 * f.scale;
  const depthRatio = sp.shape === 'deep' ? 0.52 : sp.shape === 'eel' ? 0.2 : sp.shape === 'round' ? 0.44 : 0.34;
  const hgt = len * depthRatio;
  const wiggle = Math.sin(time * (f.state === 'hooked' ? 13 : 6) + f.phase) * (f.state === 'hooked' ? 0.34 : 0.2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(f.x, f.y);
  ctx.scale(f.dir, 1);
  ctx.rotate(wiggle * 0.16 + (f.state === 'hooked' ? Math.sin(time * 9 + f.phase) * 0.12 : 0));

  if (sp.pattern === 'glow') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.95);
    glow.addColorStop(0, 'rgba(255,215,110,0.4)');
    glow.addColorStop(1, 'rgba(255,215,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, len * 0.95, 0, TAU); ctx.fill();
  }

  // Tail.
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -hgt * 0.72 + wiggle * hgt * 0.5, -len * 0.8, -hgt * 0.62 + wiggle * hgt);
  ctx.quadraticCurveTo(-len * 0.66, wiggle * hgt * 0.7, -len * 0.8, hgt * 0.62 + wiggle * hgt);
  ctx.quadraticCurveTo(-len * 0.72, hgt * 0.72 + wiggle * hgt * 0.5, -len * 0.42, 0);
  ctx.closePath(); ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.86, len * 0.2, -hgt * 0.4);
  ctx.quadraticCurveTo(0, -hgt * 0.3, -len * 0.18, -hgt * 0.42);
  ctx.fill();

  // Body with a belly gradient.
  const body = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  body.addColorStop(0, sp.body);
  body.addColorStop(0.62, sp.body);
  body.addColorStop(1, sp.belly);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, -hgt * 0.58, -len * 0.08, -hgt * 0.5);
  ctx.quadraticCurveTo(-len * 0.44, -hgt * 0.34, -len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.44, hgt * 0.34, -len * 0.08, hgt * 0.5);
  ctx.quadraticCurveTo(len * 0.28, hgt * 0.58, len * 0.5, 0);
  ctx.closePath(); ctx.fill();

  // Pattern, clipped to the body.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sp.mark;
  if (sp.pattern === 'stripes') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      const x = len * (0.22 - i * 0.17);
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.045, hgt * 0.56, 0.24, 0, TAU);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 9; i++) {
      const x = len * (0.34 - (i % 3) * 0.24) + Math.sin(i * 7.7) * 4;
      const y = -hgt * 0.26 + Math.floor(i / 3) * hgt * 0.26 + Math.cos(i * 5.3) * 3;
      ctx.beginPath(); ctx.arc(x, y, len * 0.038, 0, TAU); ctx.fill();
    }
  } else if (sp.pattern === 'koi') {
    ctx.globalAlpha = 0.9;
    for (const [x, y, r] of [[0.24, -0.16, 0.13], [-0.04, 0.14, 0.16], [-0.3, -0.1, 0.11], [0.05, -0.3, 0.08]]) {
      ctx.beginPath(); ctx.ellipse(len * x, hgt * y, len * r, hgt * r * 1.5, 0.5, 0, TAU); ctx.fill();
    }
  } else if (sp.pattern === 'glow') {
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = sp.mark;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.3 - i * 0.16), Math.sin(i * 2.1) * hgt * 0.16, len * 0.035, 0, TAU);
      ctx.fill();
    }
  }
  // Scale sheen.
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(len * (0.16 - i * 0.15), 0, hgt * 0.42, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();

  // Pectoral fin, gill, eye, mouth.
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.ellipse(len * 0.14, hgt * 0.26, len * 0.13, hgt * 0.16, 0.7 + wiggle * 0.4, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(len * 0.26, 0, hgt * 0.4, -1.05, 1.05); ctx.stroke();
  ctx.fillStyle = '#14202e';
  ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.14, Math.max(2.4, len * 0.045), 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.375, -hgt * 0.17, Math.max(0.9, len * 0.016), 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(len * 0.47, hgt * 0.06, len * 0.045, 0.4, 2.4); ctx.stroke();

  if (f.speciesId === 'catfish') {
    ctx.strokeStyle = sp.belly;
    ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.48, hgt * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.66, hgt * 0.3 * s, len * 0.78, hgt * 0.18 * s + wiggle * 4);
      ctx.stroke();
    }
  }
  if (f.speciesId === 'lantern') {
    // The lure.
    ctx.strokeStyle = 'rgba(255,230,160,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -hgt * 0.42);
    ctx.quadraticCurveTo(len * 0.52, -hgt * 0.95, len * 0.66, -hgt * 0.72);
    ctx.stroke();
    const lure = ctx.createRadialGradient(len * 0.66, -hgt * 0.72, 1, len * 0.66, -hgt * 0.72, 26);
    lure.addColorStop(0, 'rgba(255,240,190,1)');
    lure.addColorStop(1, 'rgba(255,215,110,0)');
    ctx.fillStyle = lure;
    ctx.beginPath(); ctx.arc(len * 0.66, -hgt * 0.72, 26, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawPier(ctx, g, dusk) {
  const { pierX, deckY, surface } = VIEW;
  // Posts going down into the water.
  ctx.fillStyle = mix('#4a3826', '#241c2e', dusk);
  for (const x of [36, 130, 224, 318]) {
    ctx.fillRect(x, deckY, 15, 210);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x, deckY, 4, 210);
    ctx.fillStyle = mix('#4a3826', '#241c2e', dusk);
  }
  // Cross braces.
  ctx.strokeStyle = mix('#3d2d1e', '#1e1828', dusk);
  ctx.lineWidth = 8;
  for (const x of [44, 138, 232]) {
    ctx.beginPath(); ctx.moveTo(x, deckY + 26); ctx.lineTo(x + 86, deckY + 128); ctx.stroke();
  }
  // Deck planks.
  for (let i = 0; i < 9; i++) {
    const x = i * 42;
    ctx.fillStyle = i % 2 ? mix('#7a5a38', '#453248', dusk) : mix('#8a683f', '#4f3a52', dusk);
    ctx.fillRect(x, deckY - 10, 40, 13);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, deckY + 1, 40, 2);
  }
  ctx.fillStyle = mix('#5d4326', '#33253c', dusk);
  ctx.fillRect(0, deckY + 3, pierX + 26, 9);

  // Lantern posts with hanging paper lanterns.
  drawLanternPost(ctx, g, 52, deckY, 118, dusk, g.hasLantern ? 1.5 : 1);
  drawLanternPost(ctx, g, 202, deckY, 102, dusk, 1);
  // String of small bulbs between the posts.
  ctx.strokeStyle = 'rgba(30,24,36,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(52, deckY - 112);
  ctx.quadraticCurveTo(127, deckY - 72, 202, deckY - 96);
  ctx.stroke();
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const x = lerp(52, 202, t);
    const y = (1 - t) * (1 - t) * (deckY - 112) + 2 * (1 - t) * t * (deckY - 72) + t * t * (deckY - 96);
    const lit = 0.35 + dusk * 0.65;
    const bulb = ctx.createRadialGradient(x, y + 7, 1, x, y + 7, 17);
    bulb.addColorStop(0, `rgba(255,226,160,${0.95 * lit})`);
    bulb.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = bulb;
    ctx.beginPath(); ctx.arc(x, y + 7, 17, 0, TAU); ctx.fill();
    ctx.fillStyle = i % 2 ? '#ffd98a' : '#ffb37a';
    ctx.beginPath(); ctx.arc(x, y + 7, 4.2, 0, TAU); ctx.fill();
  }

  // Basket and bucket waiting for the day's catch.
  ctx.fillStyle = '#9a6b3a';
  ctx.beginPath();
  ctx.moveTo(120, deckY - 10); ctx.lineTo(132, deckY - 42); ctx.lineTo(176, deckY - 42); ctx.lineTo(188, deckY - 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,44,18,0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(126 + i * 3, deckY - 18 - i * 9); ctx.lineTo(182 - i * 3, deckY - 18 - i * 9); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(154, deckY - 42, 23, Math.PI, TAU); ctx.stroke();
  if (g.basket.length > 0) {
    const top = g.basket[g.basket.length - 1];
    drawFish(ctx, { speciesId: top.speciesId, x: 154, y: deckY - 46, dir: 1, scale: 0.62, phase: 1, state: 'swim' }, g.time, 1);
  }
  void surface;
}

function drawLanternPost(ctx, g, x, deckY, height, dusk, strength) {
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(x - 4, deckY - height, 8, height);
  ctx.fillRect(x - 4, deckY - height, 34, 6);
  const lx = x + 26, ly = deckY - height + 26 + Math.sin(g.time * 1.3 + x) * 2.4;
  ctx.strokeStyle = 'rgba(30,24,36,0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(lx, deckY - height + 6); ctx.lineTo(lx, ly - 17); ctx.stroke();
  const lit = (0.4 + dusk * 0.6) * strength;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 74 * strength);
  glow.addColorStop(0, `rgba(255,220,150,${0.75 * lit})`);
  glow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 74 * strength, 0, TAU); ctx.fill();
  // Paper lantern body with ribs.
  const body = ctx.createLinearGradient(lx - 15, ly, lx + 15, ly);
  body.addColorStop(0, '#e8843c');
  body.addColorStop(0.5, '#ffd98a');
  body.addColorStop(1, '#e8843c');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(lx, ly, 15, 18, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(160,80,30,0.55)';
  ctx.lineWidth = 1.3;
  for (const dx of [-9, -4.5, 0, 4.5, 9]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, Math.max(2, 15 - Math.abs(dx) * 1.1), 18, 0, 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(lx - 7, ly - 21, 14, 5);
  ctx.fillRect(lx - 7, ly + 16, 14, 5);
  ctx.strokeStyle = '#c94f4f';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(lx, ly + 21); ctx.lineTo(lx + Math.sin(g.time * 2 + x) * 3, ly + 36); ctx.stroke();
}

function drawFisherman(ctx, g, dusk) {
  const x = 300, feetY = VIEW.deckY - 10;
  const lean = g.mode === 'fight' && g.fight ? clamp(g.fight.tension / 130, 0, 0.5) : g.charging ? -g.power / 420 : 0.04;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.rotate(lean * 0.35);
  // Legs and boots.
  ctx.strokeStyle = '#2e3448';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, -52); ctx.lineTo(-13, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(15, -4); ctx.stroke();
  ctx.fillStyle = '#1d1a26';
  ctx.fillRect(-24, -7, 19, 7);
  ctx.fillRect(7, -7, 20, 7);
  // Coat.
  const coat = ctx.createLinearGradient(-18, -118, 20, -46);
  coat.addColorStop(0, mix('#c95f3c', '#8f3c46', dusk));
  coat.addColorStop(1, mix('#a34a2e', '#6e2c38', dusk));
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -48);
  ctx.quadraticCurveTo(-21, -96, -11, -114);
  ctx.quadraticCurveTo(0, -122, 12, -114);
  ctx.quadraticCurveTo(21, -92, 17, -48);
  ctx.quadraticCurveTo(0, -41, -17, -48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2d5a0';
  ctx.fillRect(-3, -112, 6, 58); // scarf front
  // Head, hat, beard.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(2, -128, 13.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.ellipse(6, -117, 9, 10, 0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = mix('#e8c85e', '#b88a3c', dusk);
  ctx.beginPath(); ctx.ellipse(1, -138, 25, 6.5, -0.06, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1, -143, 14, 9, 0, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#8f3c2e';
  ctx.fillRect(-13, -140, 28, 4.5);
  // Arms reaching to the rod grip.
  ctx.strokeStyle = mix('#b35534', '#7d3440', dusk);
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(8, -104); ctx.quadraticCurveTo(30, -92, 44, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -96); ctx.quadraticCurveTo(24, -82, 34, -68); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(45, -77, 5.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(35, -67, 5.5, 0, TAU); ctx.fill();
  ctx.restore();

  // The rod itself, bending with the fight.
  const grip = { x: x + 38, y: feetY - 72 };
  const bend = g.mode === 'fight' && g.fight ? clamp(g.fight.tension / 100, 0, 1.3) : g.charging ? g.power / 160 : 0.12;
  const tip = { x: ROD_TIP.x + bend * 26, y: ROD_TIP.y + bend * 44 };
  const mid = { x: (grip.x + tip.x) / 2 + 16, y: (grip.y + tip.y) / 2 - 26 + bend * 30 };
  ctx.strokeStyle = '#38261a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 13); ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,170,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 11); ctx.quadraticCurveTo(mid.x, mid.y - 2, tip.x, tip.y - 1); ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a24e';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 9, 7.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6e5220';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 9, 3.4, 0, TAU); ctx.fill();
  g._rodTip = tip;
}

function rodTip(g) { return g._rodTip || ROD_TIP; }

function drawLineAndBobber(ctx, g) {
  const tip = rodTip(g);
  // Aim preview: dotted trajectory while charging or aiming.
  if (g.mode === 'aim') {
    const speed = 265 + (g.charging ? g.power : 46) * 3.55;
    let x = ROD_TIP.x, y = ROD_TIP.y;
    let vx = Math.cos(g.angle) * speed, vy = -Math.sin(g.angle) * speed;
    ctx.fillStyle = g.charging ? 'rgba(255,240,200,0.95)' : 'rgba(255,240,200,0.45)';
    for (let i = 0; i < 42; i++) {
      const dt = 0.055;
      vy += 620 * dt; x += vx * dt; y += vy * dt;
      if (y > VIEW.surface) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill(); }
    }
    if (y <= VIEW.surface + 4) {
      ctx.strokeStyle = 'rgba(255,240,200,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, VIEW.surface + 3, 17, 4.5, 0, 0, TAU); ctx.stroke();
    }
  }

  const b = g.bobber;
  if (!b) return;
  const hooked = g.mode === 'fight' && g.hookFish;
  const target = hooked ? { x: g.hookFish.x + g.hookFish.dir * 26 * g.hookFish.scale, y: g.hookFish.y } : { x: b.x, y: b.landed ? b.baitY : b.y };
  // Line: slack curve when waiting, taut and trembling in a fight.
  const tension = hooked && g.fight ? clamp(g.fight.tension / 110, 0, 1.2) : 0;
  const sag = hooked ? 6 - tension * 5 : b.landed ? 46 : 18;
  const midX = (tip.x + target.x) / 2;
  const midY = (tip.y + target.y) / 2 + sag + (hooked && g.fight && g.fight.shake > 0 ? Math.sin(g.time * 46) * 2.4 : 0);
  ctx.strokeStyle = 'rgba(16,32,48,0.45)';
  ctx.lineWidth = hooked ? 4.2 : 3.2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y + 1.5);
  ctx.quadraticCurveTo(midX, midY + 1.5, target.x, target.y + 1.5);
  ctx.stroke();
  ctx.strokeStyle = hooked ? 'rgba(255,246,220,0.97)' : 'rgba(240,248,255,0.85)';
  ctx.lineWidth = hooked ? 2.3 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();

  if (b.landed && !hooked) {
    // Leader from bobber down to the bait.
    ctx.strokeStyle = 'rgba(240,248,255,0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(b.x, VIEW.surface + 2);
    ctx.quadraticCurveTo(b.x + Math.sin(g.time * 1.8) * 7, (VIEW.surface + b.baitY) / 2, b.x, b.baitY);
    ctx.stroke();
    // Bait glow.
    const baitGlow = ctx.createRadialGradient(b.x, b.baitY, 1, b.x, b.baitY, 24 + g.baitTier * 9);
    baitGlow.addColorStop(0, g.baitTier >= 2 ? 'rgba(190,230,255,0.95)' : g.baitTier === 1 ? 'rgba(150,255,210,0.9)' : 'rgba(255,220,170,0.75)');
    baitGlow.addColorStop(1, 'rgba(255,220,170,0)');
    ctx.fillStyle = baitGlow;
    ctx.beginPath(); ctx.arc(b.x, b.baitY, 24 + g.baitTier * 9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff2d8';
    ctx.beginPath(); ctx.arc(b.x, b.baitY, 3.6, 0, TAU); ctx.fill();
  }

  // Bobber (dragged under with the fish during a fight, so hidden then).
  if (hooked) return;
  const dip = g.mode === 'bite' ? 9 : Math.sin(b.bobPhase || g.time * 2.2) * 2.6;
  const by = b.landed ? VIEW.surface - 2 + dip : b.y;
  ctx.save();
  ctx.translate(b.x, by);
  ctx.rotate(Math.sin(g.time * 2 + b.x) * 0.16);
  ctx.fillStyle = '#f4f0e6';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d94f3c';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#2e3448';
  ctx.fillRect(-1.6, -19, 3.2, 11);
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.arc(0, -20, 3.6, 0, TAU); ctx.fill();
  ctx.restore();

  if (g.mode === 'bite') {
    // The strike signal.
    const pulse = 1 + Math.sin(g.time * 16) * 0.14;
    ctx.save();
    ctx.translate(b.x, VIEW.surface - 64);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd76e';
    ctx.strokeStyle = '#8f4a14';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 25, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7d2c14';
    ctx.font = '900 38px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 2);
    ctx.restore();
  }
}

function drawParticles(ctx, g) {
  for (const p of g.particles) {
    const a = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.kind === 'spark' ? `rgba(255,222,130,${a})` : `rgba(225,246,255,${a * 0.9})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
  }
}

function drawFireflies(ctx, g, dusk) {
  for (let i = 0; i < 26; i++) {
    const x = 380 + ((i * 197.3 + Math.sin(g.time * 0.4 + i * 2.2) * 60) % 860);
    const y = 210 + ((i * 61.7) % 120) + Math.sin(g.time * 0.9 + i * 1.6) * 14;
    const a = (0.35 + 0.65 * Math.abs(Math.sin(g.time * 1.7 + i * 2.4))) * (dusk - 0.4);
    const glow = ctx.createRadialGradient(x, y, 0.5, x, y, 12);
    glow.addColorStop(0, `rgba(255,240,170,${a})`);
    glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill();
  }
}
