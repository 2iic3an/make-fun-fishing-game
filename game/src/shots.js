// Reproducible screenshot scenes (?shot=fight|title|catch|log&seed=1):
// real game states, staged mid-action so the renders show the whole loop —
// water, a line, a fish on the end of it, a counted catch, the log and shop.
import { VIEW, speciesById } from './config.js';
import { makeFish, splash, sparkle } from './world.js';

function seedLog(g, entries) {
  let caught = 0;
  for (const [id, count, bestKg] of entries) {
    g.log[id] = { count, bestKg };
    caught += count;
  }
  g.totalCaught = caught;
}

export function stageShot(g, name) {
  g.shotMode = true;
  g.time = 14.2;
  if (name === 'title') {
    g.mode = 'title';
    g.dayLeft = 238;
    g.baitTier = 1;
    seedLog(g, [['minnow', 3, 0.32], ['perch', 2, 0.71], ['trout', 1, 1.24]]);
    // A fish leaps in the glitter path.
    const leaper = makeFish(g, speciesById('trout'), 628);
    leaper.x = 628; leaper.y = VIEW.surface - 34; leaper.dir = 1; leaper.scale = 1.5;
    g.fish.push(leaper);
    splash(g, 606, VIEW.surface, 16, 1);
    return;
  }
  if (name === 'fight') {
    g.mode = 'fight';
    g.dayLeft = 96;               // gloaming: lanterns lit, sky deep
    g.coins = 132;
    g.baitTier = 1; g.rodTier = 1; g.hasLantern = true;
    seedLog(g, [['minnow', 4, 0.36], ['perch', 3, 0.82], ['tetra', 2, 0.24], ['carp', 2, 2.6], ['trout', 2, 1.5], ['koi', 1, 2.2]]);
    g.basket = [
      { speciesId: 'carp', kg: 2.6, cm: 58, value: 41 },
      { speciesId: 'trout', kg: 1.5, cm: 52, value: 38 },
      { speciesId: 'koi', kg: 2.2, cm: 61, value: 105 },
    ];
    const koi = makeFish(g, speciesById('koi'), 880);
    koi.x = 872; koi.y = VIEW.surface + 118; koi.dir = 1; koi.scale = 1.78; koi.state = 'hooked';
    g.fish.push(koi);
    g.hookFish = koi;
    g.bobber = { x: koi.x, y: VIEW.surface, vx: 0, vy: 0, landed: true, baitY: koi.y, bobPhase: 2 };
    g.fight = { dist: 46, startDist: 72, tension: 88, surge: 0.8, surgeTimer: 2, warning: 0, dir: 1, stamina: 0.64, shake: 0.8, elapsed: 6 };
    g.message = 'SURGE! Ease off the reel — then haul it in!';
    g.messageTimer = 99;
    splash(g, koi.x, VIEW.surface, 24, 1.3);
    sparkle(g, koi.x, koi.y, 18);
    return;
  }
  if (name === 'catch') {
    g.mode = 'catch';
    g.dayLeft = 142;
    g.coins = 96;
    g.baitTier = 2; g.rodTier = 1; g.hasLantern = true;
    seedLog(g, [['minnow', 5, 0.38], ['perch', 4, 0.88], ['tetra', 2, 0.27], ['carp', 3, 3.1], ['trout', 2, 1.66], ['catfish', 1, 3.4], ['koi', 1, 2.8], ['sturgeon', 1, 7.42]]);
    g.basket = [
      { speciesId: 'koi', kg: 2.8, cm: 64, value: 118 },
      { speciesId: 'sturgeon', kg: 7.42, cm: 96, value: 176 },
    ];
    g.lastCatch = { speciesId: 'sturgeon', kg: 7.42, cm: 96, value: 176, isNew: true, isBest: true, scale: 2.45 };
    splash(g, 430, VIEW.surface, 22, 1.2);
    sparkle(g, 640, 330, 34);
    return;
  }
  if (name === 'log') {
    g.mode = 'log';
    g.prevMode = 'aim';
    g.dayLeft = 118;
    g.coins = 214;
    g.baitTier = 1; g.rodTier = 1; g.hasLantern = true;
    seedLog(g, [['minnow', 6, 0.39], ['perch', 5, 0.9], ['tetra', 3, 0.28], ['carp', 4, 3.28], ['trout', 3, 1.74], ['catfish', 2, 4.2], ['pike', 1, 2.4], ['koi', 2, 3.3], ['eel', 1, 1.9], ['sturgeon', 1, 7.42]]);
    g.basket = [
      { speciesId: 'pike', kg: 2.4, cm: 66, value: 63 },
      { speciesId: 'koi', kg: 3.3, cm: 68, value: 132 },
      { speciesId: 'eel', kg: 1.9, cm: 71, value: 66 },
    ];
  }
}
