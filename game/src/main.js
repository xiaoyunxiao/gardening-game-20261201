// Moonlight Garden — bootstrap and game loop.
// Scales the 1280x800 view to the window, runs requestAnimationFrame,
// and wires input. ?shot=start|play|harvest|end stages a demo scene.

import { freshState } from './state.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';
import { createInput } from './input.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let state = shot ? shotState(shot) : freshState();

const ui = {
  x: VIEW_W / 2,
  y: VIEW_H / 2,
  mouseInCanvas: false,
  hoverPlot: -1,
  hoverPond: false,
  hoverEndDay: false,
  hoverSell: false,
  shiftKey: false,
};

// In a staged screenshot scene, park the mouse over a bed so the watering
// can in hand is visible in the photo.
if (shot === 'play' || shot === 'harvest') {
  ui.x = 350;
  ui.y = 175;
  ui.mouseInCanvas = true;
  ui.hoverPlot = 1;
}

createInput(canvas, state, ui);

// Debug hook for play-testing: lets a test read the live game state.
window.__moonlight = { get state() { return state; } };

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.floor(VIEW_W * scale);
  canvas.height = Math.floor(VIEW_H * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

let lastMessage = '';
function loop(time) {
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  drawGame(ctx, state, ui, time);
  if (state.message !== lastMessage) {
    lastMessage = state.message;
    status.textContent = state.message;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
