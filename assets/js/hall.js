// The hall: walk a pixel avatar through an off-desk museum of the hobby photos.
// Exhibits are read from the hobby cards (.interests .card), so adding a card adds a frame.
// Keyboard works only while the hall has focus; touch uses the pad or a tap on the room.
import {
  H, FEET_Y, buildRoom, drawPhoto, drawHighlight, drawDust, drawBubble, drawName, drawShadow,
} from './hall-art.js';
import { makeSprites } from './hall-sprite.js';

const SPEED = 70;            // art px per second
const NEAR = 34;             // art px: a frame counts as "in front of you"
const JUMP_V = 120;          // art px/s
const GRAVITY = 420;         // art px/s²
const WALK_FPS = 9;
const BLINK_EVERY = 3.2;     // s
const KEYS_LEFT = ['ArrowLeft', 'q', 'Q', 'a', 'A'];
const KEYS_RIGHT = ['ArrowRight', 'd', 'D'];
const KEYS_JUMP = ['ArrowUp', ' ', 'z', 'Z', 'w', 'W'];
const KEYS_LOOK = ['Enter', 'e', 'E'];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim();

function parseFocus(img) {
  const [fx = '50%', fy = '50%'] = (img.style.objectPosition || '').replace('center', '50%').split(/\s+/);
  const pct = (v) => (v === 'center' ? 0.5 : (parseFloat(v) || 50) / 100);
  return { x: pct(fx), y: pct(fy) };
}

function readExhibits() {
  return [...document.querySelectorAll('.interests .card')].map((card) => {
    const img = card.querySelector('img');
    const heading = card.querySelector('h2, h3');
    const badge = clean(heading?.querySelector('.goat')?.textContent);
    const title = clean(heading?.textContent);
    return {
      img,
      src: img?.currentSrc || img?.getAttribute('src') || '',
      alt: img?.getAttribute('alt') ?? '',
      title,
      plaque: badge ? clean(title.replace(badge, '')) : title,
      badge,
      text: clean(card.querySelector('.card__body p:last-of-type')?.textContent),
      focus: img ? parseFocus(img) : { x: 0.5, y: 0.5 },
    };
  }).filter((e) => e.src);
}

function step(state, dt) {
  let dir = state.dir;
  let target = state.target;
  if (target !== null) {
    const gap = target - state.x;
    dir = Math.abs(gap) < 1.5 ? 0 : Math.sign(gap);
    if (dir === 0) target = null;
  }
  const x = Math.min(state.width - 20, Math.max(20, state.x + dir * SPEED * dt));
  let { y, vy } = state;
  if (y > 0 || vy > 0) {
    vy -= GRAVITY * dt;
    y = Math.max(0, y + vy * dt);
    if (y === 0) vy = 0;
  }
  const moving = dir !== 0 && x !== state.x;
  return {
    ...state, x, y, vy, target, moving,
    facing: dir === 0 ? state.facing : dir,
    walkT: moving ? state.walkT + dt : 0,
  };
}

function nearest(frames, x) {
  const best = frames.reduce((acc, f) => (Math.abs(f.x - x) < Math.abs(acc.x - x) ? f : acc), frames[0]);
  return Math.abs(best.x - x) <= NEAR ? best : null;
}

function spriteFrame(state, t) {
  if (state.y > 0) return 1;
  if (state.moving) return [1, 2, 3, 2][Math.floor(state.walkT * WALK_FPS) % 4];
  if (!reducedMotion && t % BLINK_EVERY < 0.14) return 4;
  return 0;
}

function initHall(root) {
  const viewport = root.querySelector('.hall__viewport');
  const view = root.querySelector('.hall__canvas');
  const now = root.querySelector('.hall__now');
  const dialog = document.querySelector('.hall__dialog');
  const lookBtn = root.querySelector('.hall__pad .look');
  const exhibits = readExhibits();
  if (!viewport || !view || exhibits.length === 0) return;

  const { room, g: roomG, frames: geo, width } = buildRoom(exhibits);
  const frames = exhibits.map((ex, i) => ({ ...ex, ...geo[i] }));
  frames.forEach((f) => {
    const paintPhoto = () => drawPhoto(roomG, f.x, f.img, f.focus);
    if (f.img.complete && f.img.naturalWidth) paintPhoto();
    else {
      f.img.loading = 'eager';
      f.img.addEventListener('load', paintPhoto, { once: true });
    }
  });
  const sprites = makeSprites();
  const ctx = view.getContext('2d');
  let scale = 4;
  let state = { x: 30, y: 0, vy: 0, dir: 0, facing: 1, target: null, near: null, moving: false, walkT: 0, width };
  const held = { left: false, right: false };

  const resize = () => {
    scale = viewport.clientWidth < 560 ? 3 : 4;
    view.width = Math.ceil(viewport.clientWidth / scale);
    view.height = H;
    view.style.width = `${view.width * scale}px`;
    view.style.height = `${H * scale}px`;
    viewport.style.height = `${H * scale}px`;
  };

  const syncDir = () => {
    state = { ...state, dir: (held.right ? 1 : 0) - (held.left ? 1 : 0), target: held.left || held.right ? null : state.target };
  };
  const jump = () => {
    if (state.y === 0 && !reducedMotion) state = { ...state, vy: JUMP_V, y: 0.01 };
  };
  const look = () => {
    if (!state.near || !dialog) return;
    const img = dialog.querySelector('img');
    img.src = state.near.src;
    img.alt = state.near.alt;
    dialog.querySelector('h2').textContent = state.near.title;
    dialog.querySelector('p').textContent = state.near.text;
    dialog.showModal();
  };
  const announce = (frame) => {
    lookBtn?.setAttribute('aria-disabled', String(!frame));
    now.replaceChildren();
    if (!frame) { now.textContent = 'Walk to a frame.'; return; }
    const b = document.createElement('b');
    b.textContent = frame.title;
    now.append('In front of: ', b);
  };

  const camera = () => Math.round(Math.min(Math.max(0, width - view.width), Math.max(0, state.x - view.width / 2)));

  const render = (t) => {
    const cam = camera();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, view.width, H);
    ctx.drawImage(room, cam, 0, view.width, H, 0, 0, view.width, H);
    ctx.save();
    ctx.translate(-cam, 0);
    frames.forEach((f) => {
      if (f.x < cam - 60 || f.x > cam + view.width + 60) return;
      if (!reducedMotion) drawDust(ctx, f.x, t + f.x);
      if (f === state.near) drawHighlight(ctx, f.x, f.plaque, t, !reducedMotion);
    });
    const ax = Math.round(state.x);
    const lift = Math.round(state.y);
    const bob = state.moving && spriteFrame(state, t) === 2 ? 1 : 0;
    drawShadow(ctx, ax, lift);
    const set = state.facing < 0 ? sprites.left : sprites.right;
    const top = FEET_Y - 31 - lift - bob;
    ctx.drawImage(set[spriteFrame(state, t)], ax - 8, top);
    drawName(ctx, ax, FEET_Y + 2, 'REDA');
    if (state.near) drawBubble(ctx, ax + 9, top + 2, 'LOOK!');
    ctx.restore();
    viewport.dataset.x = String(ax);
  };

  let last = performance.now();
  let running = false;
  const loop = (t) => {
    if (!running) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    state = step(state, dt);
    const frame = nearest(frames, state.x);
    if (frame !== state.near) { state = { ...state, near: frame }; announce(frame); }
    render(t / 1000);
    requestAnimationFrame(loop);
  };
  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  const stop = () => { running = false; };

  viewport.addEventListener('keydown', (e) => {
    if (KEYS_LEFT.includes(e.key)) held.left = true;
    else if (KEYS_RIGHT.includes(e.key)) held.right = true;
    else if (KEYS_JUMP.includes(e.key)) jump();
    else if (KEYS_LOOK.includes(e.key)) look();
    else return;
    e.preventDefault();
    syncDir();
  });
  viewport.addEventListener('keyup', (e) => {
    if (KEYS_LEFT.includes(e.key)) held.left = false;
    if (KEYS_RIGHT.includes(e.key)) held.right = false;
    syncDir();
  });
  viewport.addEventListener('blur', () => { held.left = false; held.right = false; syncDir(); });
  // The camera lives in the canvas; never let focus or scrollIntoView scroll the viewport itself.
  viewport.addEventListener('scroll', () => { viewport.scrollLeft = 0; viewport.scrollTop = 0; });
  viewport.addEventListener('pointerdown', (e) => {
    viewport.focus({ preventScroll: true });
    const rect = view.getBoundingClientRect();
    state = { ...state, target: camera() + (e.clientX - rect.left) / scale };
  });

  root.querySelectorAll('.hall__pad [data-dir]').forEach((btn) => {
    const side = btn.dataset.dir === '-1' ? 'left' : 'right';
    const set = (on) => { held[side] = on; btn.classList.toggle('is-held', on); syncDir(); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture(e.pointerId); set(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => btn.addEventListener(type, () => set(false)));
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(true); } });
    btn.addEventListener('keyup', () => set(false));
  });
  lookBtn?.addEventListener('click', look);
  root.querySelector('.hall__pad .jump')?.addEventListener('click', jump);
  dialog?.addEventListener('close', () => viewport.focus({ preventScroll: true }));

  root.hidden = false;
  const list = document.querySelector('.interests');
  if (list) list.hidden = true;
  resize();
  new ResizeObserver(resize).observe(viewport);
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(viewport);
  announce(null);
  render(0);
}

const hall = document.querySelector('.hall');
if (hall) initHall(hall);
