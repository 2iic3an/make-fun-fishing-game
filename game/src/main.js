// GLOAMWATER — a lantern fishing day.
// Cast from the pier, strike on the bite, fight the tension, fill the log
// of twelve species and sell the basket before the light runs out.
// Vanilla canvas, synthesized sound, no network, no build step.
import { VIEW } from './config.js';
import {
  createGame, update, startDay, beginCharge, releaseCast, pressAction,
  reelInEmpty, continueAfterCatch, toggleLog, sellBasket, buyUpgrade, duskAmount,
} from './world.js';
import { drawScene } from './render.js';
import { drawUI } from './ui.js';
import { createInput, hitButton } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const game = createGame(seed);
const sound = new SoundBank();
game.muted = false;
const input = createInput(canvas, VIEW);
let buttons = [];
let paused = false;

const shot = params.get('shot');
if (shot) stageShot(game, shot);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
addEventListener('resize', resize);
resize();

function announce(text) { if (status) status.textContent = text; }

function handleButton(id) {
  sound.ensure();
  switch (id) {
    case 'start': startDay(game); announce('A new day on the pier. Hold to charge your cast.'); break;
    case 'continue': continueAfterCatch(game); break;
    case 'log': toggleLog(game, game.mode !== 'log'); break;
    case 'close-log': toggleLog(game, false); break;
    case 'sell': sellBasket(game); break;
    case 'bait': buyUpgrade(game, 'bait'); break;
    case 'rod': buyUpgrade(game, 'rod'); break;
    case 'lantern': buyUpgrade(game, 'lantern'); break;
    case 'sound':
      game.muted = sound.toggleMute();
      announce(game.muted ? 'Sound off' : 'Sound on');
      break;
  }
}

function handlePress(action) {
  sound.ensure();
  if (action.type === 'key') {
    if (action.key === 'mute') { handleButton('sound'); return; }
    if (action.key === 'pause') { paused = !paused; announce(paused ? 'Paused' : 'Resumed'); return; }
    if (action.key === 'enter') {
      if (game.mode === 'title' || game.mode === 'end') handleButton('start');
      else if (game.mode === 'catch') handleButton('continue');
      return;
    }
    if (action.key === 'log') { toggleLog(game, game.mode !== 'log'); return; }
    if (action.key === 'escape' && game.mode === 'log') { toggleLog(game, false); return; }
    if (action.key === 'reel-in') { reelInEmpty(game); return; }
    if (game.mode === 'log') {
      if (action.key === '1') sellBasket(game);
      if (action.key === '2') buyUpgrade(game, 'bait');
      if (action.key === '3') buyUpgrade(game, 'rod');
      if (action.key === '4') buyUpgrade(game, 'lantern');
    }
    return;
  }
  if (action.type === 'down') {
    if (action.x >= 0) {
      const hit = hitButton(buttons, action.x, action.y);
      if (hit) { handleButton(hit.id); input.hold = false; return; }
    }
    if (game.mode === 'title' || game.mode === 'end') { handleButton('start'); return; }
    if (game.mode === 'catch') { handleButton('continue'); return; }
    if (game.mode === 'aim') beginCharge(game);
    else if (game.mode === 'wait' || game.mode === 'bite') pressAction(game);
    // fight: holding is read directly by the simulation
  }
  if (action.type === 'up' && game.mode === 'aim') releaseCast(game);
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  while (input.pressed.length) handlePress(input.pressed.shift());
  if (!paused && !game.shotMode) update(game, dt, input);
  if (game.shotMode) {
    // Screenshots stay composed: only the water and tails keep moving.
    game.time += dt * 0.35;
  }
  while (game.events.length) sound.play(game.events.shift());
  if (!game.shotMode) sound.ambient(dt, duskAmount(game));

  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  const ox = (canvas.width - VIEW.w * scale) / 2;
  const oy = (canvas.height - VIEW.h * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#101826';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.w, VIEW.h);
  ctx.clip();
  drawScene(ctx, game);
  buttons = drawUI(ctx, game);
  if (paused) {
    ctx.fillStyle = 'rgba(6,14,28,0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#fff6e6';
    ctx.font = '900 54px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Paused — P to resume', VIEW.w / 2, VIEW.h / 2);
  }
  ctx.restore();
}
requestAnimationFrame(frame);

// A tiny handle for playtests and screenshot tooling.
window.__gloamwater = { game, startDay, beginCharge, releaseCast, pressAction };
