// GLOAMWATER rules: cast, wait, hook, fight, land, log, sell, upgrade.
// The renderer only reads this state; every rule lives here.
import { SPECIES, BAITS, RODS, LANTERN_PRICE, DAY_SECONDS, VIEW, speciesById } from './config.js';
import { makeRng, clamp, lerp } from './random.js';

export const ROD_TIP = { x: 434, y: 178 };

export function createGame(seed = 1) {
  const rng = makeRng(seed * 7919 + 13);
  const g = {
    rng, seed,
    mode: 'title',           // title | aim | flying | wait | bite | fight | catch | log | end
    prevMode: 'aim',
    time: 0,
    dayLeft: DAY_SECONDS,
    coins: 40,
    basket: [],              // caught fish not yet sold: {speciesId, kg, cm, value}
    log: {},                 // speciesId -> {count, bestKg}
    totalCaught: 0,
    baitTier: 0, rodTier: 0, hasLantern: false,
    angle: 0.72,             // cast angle, radians above horizontal
    power: 0, charging: false, chargeDir: 1,
    bobber: null,            // {x,y,vx,vy,landed,baitY}
    hookFish: null,          // ambient fish that is interested / hooked
    biteTimer: 0, nibbleTimer: 0, waitTimer: 0,
    fight: null,             // {dist, tension, surge, surgeTimer, phase, dir, stamina}
    lastCatch: null,
    message: '', messageTimer: 0,
    events: [],
    particles: [], ripples: [], bubbles: [],
    fish: [],
    reelClick: 0,
    shotMode: false,
  };
  for (const s of SPECIES) g.log[s.id] = { count: 0, bestKg: 0 };
  spawnAmbientFish(g);
  return g;
}

function spawnAmbientFish(g) {
  g.fish = [];
  for (let i = 0; i < 15; i++) {
    // Half the lake is a species parade, half is weighted chance.
    const sp = i % 2 === 0 ? SPECIES[(i * 5 + 2) % SPECIES.length] : weightedSpecies(g, 0);
    g.fish.push(makeFish(g, sp, 440 + (i / 15) * 790 + g.rng.range(-30, 30)));
  }
}

export function makeFish(g, sp, x) {
  const scale = g.rng.range(sp.size[0], sp.size[1]);
  const depthY = clamp(VIEW.surface + 52 + sp.depth * 300 + g.rng.range(-52, 52), VIEW.surface + 42, 648);
  return {
    speciesId: sp.id, x, y: depthY, homeY: depthY,
    dir: g.rng.chance(0.5) ? 1 : -1,
    speed: g.rng.range(14, 34) * (0.7 + sp.strength * 0.35),
    scale, phase: g.rng.range(0, 6.28), state: 'swim', // swim | approach | nibble | hooked | flee
    vx: 0, vy: 0, leap: 0,
  };
}

// Rarer species are rarer; better bait, the lantern and dusk all tilt the odds.
export function weightedSpecies(g, dusk) {
  let total = 0;
  const weights = SPECIES.map((sp) => {
    let w = Math.pow(0.42, sp.rarity - 1);
    if (sp.rarity >= 3) w *= 1 + BAITS[g.baitTier].rareBoost * (sp.rarity - 2) * 0.55;
    if (g.hasLantern && sp.rarity >= 4) w *= 1.7;
    if (sp.id === 'lantern') w *= 0.25 + dusk * 2.4;       // rises at gloaming
    if (sp.id === 'king') w *= 0.55 + BAITS[g.baitTier].rareBoost * 0.5;
    total += w;
    return w;
  });
  let roll = g.rng.next() * total;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

export function duskAmount(g) { return clamp(1 - g.dayLeft / DAY_SECONDS, 0, 1); }
export function basketValue(g) { return g.basket.reduce((a, f) => a + f.value, 0); }
export function speciesFound(g) { return SPECIES.filter((s) => g.log[s.id].count > 0).length; }

function say(g, text, seconds = 2.6) { g.message = text; g.messageTimer = seconds; }
function emit(g, name) { g.events.push(name); }

export function splash(g, x, y, n = 16, power = 1) {
  for (let i = 0; i < n; i++) {
    g.particles.push({
      x, y, vx: g.rng.range(-70, 70) * power, vy: g.rng.range(-190, -40) * power,
      life: g.rng.range(0.35, 0.8), maxLife: 0.8, r: g.rng.range(1.6, 3.6), kind: 'drop',
    });
  }
  g.ripples.push({ x, y: VIEW.surface + 3, r: 6, maxR: 74 * power, life: 1 });
}

export function sparkle(g, x, y, n = 22) {
  for (let i = 0; i < n; i++) {
    const a = g.rng.range(0, 6.28), sp = g.rng.range(30, 150);
    g.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: g.rng.range(0.5, 1.1), maxLife: 1.1, r: g.rng.range(1.8, 3.4), kind: 'spark',
    });
  }
}

// ---------- player actions ----------
export function startDay(g) {
  if (g.mode !== 'title' && g.mode !== 'end') return;
  const fresh = createGame(g.seed + Math.floor(g.time));
  Object.assign(g, fresh, { mode: 'aim' });
  say(g, 'Hold to charge your cast — release to throw!', 3.4);
  emit(g, 'click');
}

export function beginCharge(g) {
  if (g.mode !== 'aim') return;
  g.charging = true; g.power = 0; g.chargeDir = 1;
}

export function releaseCast(g) {
  if (g.mode !== 'aim' || !g.charging) return;
  g.charging = false;
  const speed = 265 + g.power * 3.55;
  g.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: Math.cos(g.angle) * speed, vy: -Math.sin(g.angle) * speed,
    landed: false, baitY: VIEW.surface, bobPhase: 0,
  };
  g.mode = 'flying';
  g.hookFish = null;
  emit(g, 'cast');
}

export function reelInEmpty(g) {
  if (g.mode !== 'wait' && g.mode !== 'bite') return;
  if (g.hookFish) { g.hookFish.state = 'flee'; g.hookFish = null; }
  g.bobber = null; g.mode = 'aim';
  say(g, 'Reeled in. Cast again — farther water, bigger fish.');
  emit(g, 'click');
}

// The one context button: hook on a bite, otherwise handled by the caller.
export function pressAction(g) {
  if (g.mode === 'bite') { hookSet(g); return true; }
  if (g.mode === 'wait') {
    // Striking at a nibble scares the fish off.
    if (g.hookFish) {
      g.hookFish.state = 'flee'; g.hookFish = null;
      say(g, 'Too soon! That was only a nibble…');
      emit(g, 'escape');
      g.waitTimer = g.rng.range(2.5, 4.5);
    }
    return true;
  }
  return false;
}

function hookSet(g) {
  const fish = g.hookFish;
  if (!fish) { g.mode = 'wait'; return; }
  fish.state = 'hooked';
  const sp = speciesById(fish.speciesId);
  const dist = clamp((fish.x - 400) / 9.6, 30, 80);
  g.fight = {
    dist, startDist: dist, tension: 30, surge: 0, surgeTimer: g.rng.range(1.8, 2.8),
    warning: 0, dir: fish.dir, stamina: 1, shake: 0, elapsed: 0,
  };
  g.mode = 'fight';
  say(g, `Hooked! A ${sp.name} — hold to reel, ease off on the surge!`, 3);
  splash(g, fish.x, VIEW.surface, 20, 1.1);
  emit(g, 'hook');
}

export function continueAfterCatch(g) {
  if (g.mode !== 'catch') return;
  g.lastCatch = null;
  g.mode = g.dayLeft > 0 ? 'aim' : 'end';
  if (g.mode === 'end') finishDay(g);
}

export function toggleLog(g, open) {
  if (open && ['aim', 'wait', 'catch', 'title'].includes(g.mode)) {
    g.prevMode = g.mode; g.mode = 'log'; emit(g, 'click');
  } else if (!open && g.mode === 'log') {
    g.mode = g.prevMode === 'catch' ? 'catch' : (g.bobber ? 'wait' : 'aim');
    if (g.prevMode === 'title') g.mode = 'title';
    emit(g, 'click');
  }
}

export function sellBasket(g) {
  const value = basketValue(g);
  if (value <= 0) { emit(g, 'deny'); return 0; }
  g.coins += value;
  g.basket = [];
  say(g, `Sold the basket for ${value} coins.`);
  emit(g, 'coin');
  return value;
}

export function buyUpgrade(g, kind) {
  if (kind === 'bait' && g.baitTier < BAITS.length - 1) {
    const next = BAITS[g.baitTier + 1];
    if (g.coins < next.price) { emit(g, 'deny'); say(g, `Need ${next.price} coins for ${next.name}.`); return false; }
    g.coins -= next.price; g.baitTier++;
    say(g, `${next.name} tied on. ${next.note}`); emit(g, 'buy'); return true;
  }
  if (kind === 'rod' && g.rodTier < RODS.length - 1) {
    const next = RODS[g.rodTier + 1];
    if (g.coins < next.price) { emit(g, 'deny'); say(g, `Need ${next.price} coins for ${next.name}.`); return false; }
    g.coins -= next.price; g.rodTier++;
    say(g, `${next.name} in hand. ${next.note}`); emit(g, 'buy'); return true;
  }
  if (kind === 'lantern' && !g.hasLantern) {
    if (g.coins < LANTERN_PRICE) { emit(g, 'deny'); say(g, `Need ${LANTERN_PRICE} coins for the pier lantern.`); return false; }
    g.coins -= LANTERN_PRICE; g.hasLantern = true;
    say(g, 'The big lantern is lit. Rare things gather to light.'); emit(g, 'buy'); return true;
  }
  emit(g, 'deny');
  return false;
}

function finishDay(g) {
  const sold = basketValue(g);
  g.coins += sold;
  g.basket = [];
  g.mode = 'end';
  emit(g, 'dayend');
}

export function dayGrade(g) {
  const score = g.coins + speciesFound(g) * 55 + g.totalCaught * 9;
  if (score >= 1500) return 'S — Legend of the Lake';
  if (score >= 1100) return 'A — Lantern Master';
  if (score >= 750) return 'B — Fine Angler';
  if (score >= 400) return 'C — Pier Regular';
  return 'D — The fish thank you';
}

// ---------- simulation ----------
export function update(g, dt, input) {
  g.time += dt;
  if (g.messageTimer > 0) g.messageTimer -= dt;
  updateParticles(g, dt);
  updateAmbientFish(g, dt);

  const playing = ['aim', 'flying', 'wait', 'bite', 'fight'].includes(g.mode);
  if (playing && !g.shotMode) {
    g.dayLeft -= dt;
    if (g.dayLeft <= 0) { g.dayLeft = 0; if (g.mode !== 'fight') finishDay(g); }
  }

  if (g.mode === 'aim') {
    if (input.left) g.angle = clamp(g.angle + dt * 0.85, 0.28, 1.25);
    if (input.right) g.angle = clamp(g.angle - dt * 0.85, 0.28, 1.25);
    if (g.charging) {
      g.power += g.chargeDir * dt * 92;
      if (g.power >= 100) { g.power = 100; g.chargeDir = -1; }
      if (g.power <= 0) { g.power = 0; g.chargeDir = 1; }
    }
  } else if (g.mode === 'flying') {
    const b = g.bobber;
    b.vy += 620 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y >= VIEW.surface && b.vy > 0) {
      b.y = VIEW.surface; b.landed = true; b.baitY = VIEW.surface + 8;
      g.mode = 'wait';
      g.waitTimer = g.rng.range(1.1, 2.3) / BAITS[g.baitTier].biteSpeed;
      g.nibbleTimer = 0;
      splash(g, b.x, VIEW.surface, 18, 1);
      emit(g, 'splash');
      const far = clamp((b.x - 520) / 640, 0, 1);
      say(g, far > 0.66 ? 'Deep water. Something big could be down there…' : far > 0.33 ? 'A good cast. Watch the bobber…' : 'Close in. Small fish, quick bites.', 2.4);
    }
    if (b.x > 1260) { g.bobber = null; g.mode = 'aim'; say(g, 'Into the far reeds! Cast a touch softer.'); }
  } else if (g.mode === 'wait') {
    updateWait(g, dt);
  } else if (g.mode === 'bite') {
    g.biteTimer -= dt;
    const f = g.hookFish;
    if (f && g.bobber) { f.x = lerp(f.x, g.bobber.x, dt * 6); f.y = lerp(f.y, g.bobber.baitY, dt * 6); }
    if (g.biteTimer <= 0) {
      if (f) { f.state = 'flee'; g.hookFish = null; }
      say(g, 'It spat the hook! Strike the instant it bites.');
      emit(g, 'escape');
      g.mode = 'wait';
      g.waitTimer = g.rng.range(2.2, 4);
    }
  } else if (g.mode === 'fight') {
    updateFight(g, dt, input);
  }
}

function updateWait(g, dt) {
  const b = g.bobber;
  if (!b) { g.mode = 'aim'; return; }
  b.bobPhase += dt * 2.2;
  b.baitY = Math.min(b.baitY + dt * 46, VIEW.surface + 150 + clamp((b.x - 520) / 640, 0, 1) * 120);
  if (g.rng.chance(dt * 0.5)) g.ripples.push({ x: b.x + g.rng.range(-8, 8), y: VIEW.surface + 3, r: 4, maxR: 42, life: 1 });

  if (!g.hookFish) {
    g.waitTimer -= dt;
    if (g.waitTimer <= 0) {
      // A fish takes an interest: farther casts draw from deeper, rarer water.
      const far = clamp((b.x - 520) / 640, 0, 1);
      let sp = weightedSpecies(g, duskAmount(g));
      if (far > 0.55 && g.rng.chance(0.45)) sp = weightedSpecies(g, duskAmount(g));
      if (far < 0.25 && sp.rarity > 3) sp = SPECIES[g.rng.int(0, 4)];
      const fish = makeFish(g, sp, clamp(b.x + g.rng.range(-260, 260), 430, 1240));
      fish.y = clamp(b.baitY + g.rng.range(-50, 70), VIEW.surface + 45, 640);
      fish.state = 'approach';
      g.fish.push(fish);
      g.hookFish = fish;
      g.nibbleTimer = g.rng.range(0.9, 1.7);
    }
    return;
  }

  const f = g.hookFish;
  const dx = b.x - f.x, dy = b.baitY - f.y;
  const dist = Math.hypot(dx, dy);
  f.dir = dx >= 0 ? 1 : -1;
  if (dist > 34) {
    const sp = 74 / Math.max(0.6, speciesById(f.speciesId).strength);
    f.x += (dx / dist) * sp * dt;
    f.y += (dy / dist) * sp * dt;
  } else {
    f.state = 'nibble';
    g.nibbleTimer -= dt;
    if (g.rng.chance(dt * 1.6)) {
      emit(g, 'nibble');
      g.ripples.push({ x: b.x, y: VIEW.surface + 3, r: 3, maxR: 30, life: 1 });
      b.bobPhase += 1.4; // the bobber dips
    }
    if (g.nibbleTimer <= 0) {
      g.mode = 'bite';
      g.biteTimer = clamp(0.95 - speciesById(f.speciesId).rarity * 0.07, 0.55, 0.95);
      splash(g, b.x, VIEW.surface, 14, 0.9);
      say(g, 'BITE! Strike now!', 1.2);
      emit(g, 'bite');
    }
  }
}

function updateFight(g, dt, input) {
  const f = g.hookFish, fight = g.fight;
  if (!f || !fight) { g.mode = 'aim'; return; }
  const sp = speciesById(f.speciesId);
  const rod = RODS[g.rodTier];

  // Surge cycle: a shaking warning, then the fish runs.
  fight.surgeTimer -= dt;
  if (fight.warning > 0) {
    fight.warning -= dt;
    fight.shake = 1;
    if (fight.warning <= 0) { fight.surge = g.rng.range(0.9, 1.5); emit(g, 'surge'); }
  } else if (fight.surge > 0) {
    fight.surge -= dt;
    fight.shake = 0.7;
    if (fight.surge <= 0) {
      // A real breather between runs — this is when you haul line in.
      fight.surgeTimer = g.rng.range(2.4, 3.8) / (0.75 + sp.strength * 0.35);
    }
  } else {
    fight.shake = Math.max(0, fight.shake - dt * 3);
    if (fight.surgeTimer <= 0) {
      fight.warning = 0.55;
      fight.dir = g.rng.chance(0.5) ? -1 : 1;
    }
  }
  const surging = fight.surge > 0;
  const reeling = input.hold;
  fight.elapsed = (fight.elapsed || 0) + dt;
  // The fish tires: a long fight slowly turns in the angler's favour.
  const tired = clamp(fight.elapsed / 20, 0, 0.55);

  // Steering against the run bleeds tension; steering with it feeds it.
  let steer = 0;
  if (input.left) steer -= 1;
  if (input.right) steer += 1;
  const counter = steer !== 0 && steer !== fight.dir ? 1 : steer === fight.dir ? -0.6 : 0;

  if (reeling) {
    const pull = (surging ? 2.4 : 10.2) * rod.reelPower * (1.32 - sp.strength * 0.3) * (1 + tired);
    fight.dist -= pull * dt;
    fight.tension += ((surging ? 46 : 14) * sp.strength * (1 - tired * 0.45) - counter * 9) * dt;
    g.reelClick -= dt;
    if (g.reelClick <= 0) { g.reelClick = 0.09; emit(g, 'reel'); }
  } else {
    fight.dist += (surging ? 7 : 2) * sp.strength * (1 - tired * 0.6) * dt;
    fight.tension -= (30 + counter * 10) * dt;
  }
  fight.tension = clamp(fight.tension, 4, rod.tensionCap + 30);
  fight.stamina = clamp(fight.dist / Math.max(1, fight.startDist), 0, 1);

  // The fish itself: thrashes at the end of the line, leaps when close.
  const targetX = 400 + fight.dist * 7.2;
  f.x = lerp(f.x, targetX, dt * 2.4);
  const baseY = VIEW.surface + 92 + sp.depth * 190;
  f.y = lerp(f.y, baseY + Math.sin(g.time * 3.1) * 26 - (fight.dist < 26 ? 58 : 0), dt * 2.2);
  f.dir = surging ? fight.dir : (f.x > 760 ? -1 : 1);
  if (g.rng.chance(dt * (surging ? 5 : 1.4))) splash(g, f.x, VIEW.surface, 7, 0.75);
  if (g.bobber) { g.bobber.x = f.x; g.bobber.y = VIEW.surface; g.bobber.baitY = f.y; }

  if (fight.tension >= rod.tensionCap) {
    f.state = 'flee'; g.hookFish = null; g.fight = null; g.bobber = null;
    g.mode = 'aim';
    say(g, `SNAP! The ${sp.name} took the line. Ease off during the surge!`, 3.4);
    emit(g, 'snap');
    return;
  }
  if (fight.dist >= 98) {
    f.state = 'flee'; g.hookFish = null; g.fight = null; g.bobber = null;
    g.mode = 'aim';
    say(g, `The ${sp.name} reached the deep and shook free…`, 3.2);
    emit(g, 'escape');
    return;
  }
  if (fight.dist <= 4) landFish(g, f, sp);
}

function landFish(g, f, sp) {
  const t = clamp((f.scale - sp.size[0]) / Math.max(0.01, sp.size[1] - sp.size[0]), 0, 1);
  const kg = +(lerp(sp.kg[0], sp.kg[1], 0.25 + t * 0.75) * g.rng.range(0.92, 1.12)).toFixed(2);
  const cm = Math.round(18 + f.scale * 26 + kg * 2.2);
  const value = Math.round(sp.value * (0.7 + t * 0.9) * (kg / Math.max(0.2, (sp.kg[0] + sp.kg[1]) / 2)) ** 0.35);
  const isNew = g.log[sp.id].count === 0;
  const isBest = kg > g.log[sp.id].bestKg;
  g.log[sp.id].count++;
  g.log[sp.id].bestKg = Math.max(g.log[sp.id].bestKg, kg);
  g.totalCaught++;
  const caught = { speciesId: sp.id, kg, cm, value, isNew, isBest, scale: f.scale };
  g.basket.push(caught);
  g.lastCatch = caught;
  g.fish = g.fish.filter((x) => x !== f);
  g.hookFish = null; g.fight = null; g.bobber = null;
  g.mode = 'catch';
  splash(g, 430, VIEW.surface, 26, 1.25);
  sparkle(g, 470, 360, sp.rarity >= 4 ? 42 : 22);
  emit(g, sp.rarity >= 4 ? 'rare' : 'catch');
}

function updateAmbientFish(g, dt) {
  for (const f of g.fish) {
    f.phase += dt * (2.2 + f.speed * 0.05);
    if (f.state === 'swim') {
      f.x += f.dir * f.speed * dt;
      f.y = f.homeY + Math.sin(f.phase * 0.7) * 13;
      if (f.x > 1270) f.dir = -1;
      if (f.x < 405) f.dir = 1;
    } else if (f.state === 'flee') {
      f.x += f.dir * 230 * dt;
      f.y += 46 * dt;
      if (f.x < 380 || f.x > 1300 || f.y > 680) f.state = 'gone';
    }
  }
  g.fish = g.fish.filter((f) => f.state !== 'gone');
  // Keep the lake alive.
  if (g.fish.filter((f) => f.state === 'swim').length < 12 && g.rng.chance(dt * 0.7)) {
    const sp = weightedSpecies(g, duskAmount(g));
    const f = makeFish(g, sp, g.rng.chance(0.5) ? 415 : 1265);
    f.dir = f.x < 600 ? 1 : -1;
    g.fish.push(f);
  }
}

function updateParticles(g, dt) {
  for (const p of g.particles) {
    p.life -= dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += (p.kind === 'drop' ? 520 : 60) * dt;
  }
  g.particles = g.particles.filter((p) => p.life > 0);
  for (const r of g.ripples) { r.r += (r.maxR - r.r) * dt * 2.4; r.life -= dt * 0.85; }
  g.ripples = g.ripples.filter((r) => r.life > 0);
  if (g.rng.chance(dt * 2.2)) {
    g.bubbles.push({ x: g.rng.range(420, 1250), y: 668, r: g.rng.range(1.5, 4), speed: g.rng.range(18, 42) });
  }
  for (const b of g.bubbles) { b.y -= b.speed * dt; b.x += Math.sin(g.time * 2 + b.y * 0.05) * 8 * dt; }
  g.bubbles = g.bubbles.filter((b) => b.y > VIEW.surface + 12);
}
