// The hall: walk a pixel avatar through an off-desk museum of the hobby photos,
// suit up at the end, board the NOMAD and fly around a small star system.
// Exhibits are read from the hobby cards (.interests .card), so adding a card adds a frame.
// Keyboard works only while the hall has focus; touch uses the pad or a tap on the scene.
import {
  H, FEET_Y, buildRoom, drawPhoto, drawHighlight, drawDust, drawBubble, drawName, drawShadow, dither,
} from './hall-art.js?v=20261211f';
import { drawLaunchBay, drawHangingSuit, drawShipStanding } from './hall-bay.js?v=20261211f';
import { buildSpace, launchShip, stepShip, nearestBody, renderSpace } from './hall-space.js?v=20261211f';
import { makeSprites } from './hall-sprite.js?v=20261211f';

const SPEED = 70;            // art px per second
const RANGE = { frame: 34, statue: 14, locker: 14, ship: 22 };
const ALI_QUOTE = '“Float like a butterfly, sting like a bee.” Muhammad Ali. Boxing: I competed as an amateur.';
const JUMP_V = 120;          // art px/s
const GRAVITY = 420;         // art px/s²
const WALK_FPS = 9;
const BLINK_EVERY = 3.2;     // s
const LAUNCH_S = 3.2;        // launch sequence length
const BANNER_S = 3;
const KEYS_LEFT = ['ArrowLeft', 'q', 'Q', 'a', 'A'];
const KEYS_RIGHT = ['ArrowRight', 'd', 'D'];
const KEYS_UP = ['ArrowUp', ' ', 'z', 'Z', 'w', 'W'];
const KEYS_DOWN = ['ArrowDown', 's', 'S'];
const KEYS_ACTION = ['Enter', 'e', 'E'];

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
      kind: 'frame',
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

function walk(state, dt) {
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
  return { ...state, x, y, vy, target, moving, facing: dir === 0 ? state.facing : dir, walkT: moving ? state.walkT + dt : 0 };
}

function nearest(items, x) {
  const hits = items.filter((it) => Math.abs(it.x - x) <= RANGE[it.kind]);
  return hits.reduce((best, it) => (!best || Math.abs(it.x - x) < Math.abs(best.x - x) ? it : best), null);
}

function spriteFrame(state, t) {
  if (state.y > 0) return 1;
  if (state.moving) return [1, 2, 3, 2][Math.floor(state.walkT * WALK_FPS) % 4];
  if (!reducedMotion && t % BLINK_EVERY < 0.14) return 4;
  return 0;
}

// Ship pose during the launch sequence: boarding, ignition with shake, lift-off.
function launchPose(t) {
  if (t < 0.8) return { lift: 0, flame: 0, shake: 0 };
  if (t < 1.8) return { lift: 0, flame: (t - 0.8) * 0.6, shake: reducedMotion ? 0 : Math.round(Math.sin(t * 70)) };
  const k = t - 1.8;
  return { lift: Math.round(80 * k * k), flame: 1, shake: 0 };
}

function initHall(root) {
  const viewport = root.querySelector('.hall__viewport');
  const view = root.querySelector('.hall__canvas');
  const now = root.querySelector('.hall__now');
  const dialog = document.querySelector('.hall__dialog');
  const actionBtn = root.querySelector('.hall__pad .look');
  const downBtn = root.querySelector('.hall__pad [data-dir="down"]');
  const helps = root.querySelectorAll('.hall__help[data-mode]');
  const exhibits = readExhibits();
  if (!viewport || !view || exhibits.length === 0) return;

  const { room, g: roomG, frames: geo, statues, width } = buildRoom(exhibits);
  const frames = exhibits.map((ex, i) => ({ ...ex, ...geo[i] }));
  const bay = drawLaunchBay(roomG, frames[frames.length - 1].x, width);
  const items = [...frames, ...statues.map((x) => ({ kind: 'statue', x, title: 'Muhammad Ali' })), { kind: 'locker', x: bay.locker, title: 'Suit locker' }, { kind: 'ship', x: bay.ship, title: 'NOMAD' }];
  frames.forEach((f) => {
    const paintPhoto = () => drawPhoto(roomG, f.x, f.img, f.focus);
    if (f.img.complete && f.img.naturalWidth) paintPhoto();
    else {
      f.img.loading = 'eager';
      f.img.addEventListener('load', paintPhoto, { once: true });
    }
  });
  const space = buildSpace();
  const sprites = makeSprites();
  const ctx = view.getContext('2d');
  let scale = 4;
  let spaceCam = 0;
  let state = {
    mode: 'museum', x: 30, y: 0, vy: 0, dir: 0, facing: 1, target: null, near: null, moving: false, walkT: 0, width,
    suit: false, launchT: 0, ship: null, banner: null, bannerT: 0,
  };
  const held = { left: false, right: false, up: false, down: false };

  const resize = () => {
    scale = viewport.clientWidth < 560 ? 3 : 4;
    view.width = Math.ceil(viewport.clientWidth / scale);
    view.height = H;
    view.style.width = `${view.width * scale}px`;
    view.style.height = `${H * scale}px`;
    viewport.style.height = `${H * scale}px`;
  };

  // ---------- status line, action button, help ----------
  const say = (...parts) => {
    now.replaceChildren(...parts.map((p) => {
      if (typeof p === 'string') return p;
      const b = document.createElement('b');
      b.textContent = p.b;
      return b;
    }));
  };
  const setAction = (label, enabled) => {
    actionBtn.textContent = label;
    actionBtn.setAttribute('aria-disabled', String(!enabled));
  };
  const announce = () => {
    const { mode, near, suit } = state;
    viewport.dataset.mode = mode;
    viewport.dataset.suit = suit ? 'on' : 'off';
    viewport.dataset.near = near ? (near.kind ?? near.id) : '';
    helps.forEach((h) => { h.hidden = h.dataset.mode !== (mode === 'space' ? 'space' : 'museum'); });
    if (downBtn) downBtn.hidden = mode !== 'space';
    if (mode === 'launch') { setAction('Look', false); say('Launching the ', { b: 'NOMAD' }, '…'); return; }
    if (mode === 'space') {
      setAction(near?.id === 'station' ? 'Dock' : 'Scan', Boolean(near));
      if (near) say('Near ', { b: near.name }, near.id === 'station' ? '. Press Enter to dock.' : '. Press Enter to scan.');
      else say('In space. Fly with the arrow keys.');
      return;
    }
    if (!near) { setAction('Look', false); say(suit ? 'Spacesuit on. The ship is at the end of the hall.' : 'Walk to a frame.'); return; }
    if (near.kind === 'frame') { setAction('Look', true); say('In front of: ', { b: near.title }); return; }
    if (near.kind === 'statue') { setAction('Look', true); say('A bronze statuette of ', { b: 'Muhammad Ali' }, '. Press Enter to read the plate.'); return; }
    if (near.kind === 'locker') {
      setAction(suit ? 'Suit off' : 'Suit up', true);
      say({ b: 'Suit locker' }, suit ? '. Press Enter to take the spacesuit off.' : '. Press Enter to put the spacesuit on.');
      return;
    }
    setAction('Board', true);
    say('The ', { b: 'NOMAD' }, suit ? '. Press Enter to board and launch.' : '. You need a spacesuit to board: the locker is just behind you.');
  };
  const sayInfo = (body) => say({ b: body.name }, ` — ${body.info.split(': ').slice(1).join(': ')}`);

  // ---------- actions ----------
  const openFrame = (f) => {
    const img = dialog.querySelector('img');
    img.src = f.src;
    img.alt = f.alt;
    dialog.querySelector('h2').textContent = f.title;
    dialog.querySelector('p').textContent = f.text;
    dialog.showModal();
  };
  const launch = () => {
    state = { ...state, mode: reducedMotion ? 'space' : 'launch', launchT: 0, ship: launchShip(), near: null };
    announce();
  };
  const dock = () => {
    state = { ...state, mode: 'museum', x: bay.ship - 24, facing: -1, near: null, target: null, ship: null, banner: null };
    announce();
    say('Docked. Back in the launch bay.');
  };
  const act = () => {
    const { mode, near, suit } = state;
    if (!near || mode === 'launch') return;
    if (mode === 'space') {
      if (near.id === 'station') { dock(); return; }
      state = { ...state, banner: `${near.name} scanned`, bannerT: BANNER_S };
      sayInfo(near);
      return;
    }
    if (near.kind === 'frame' && dialog) openFrame(near);
    else if (near.kind === 'statue') say(ALI_QUOTE);
    else if (near.kind === 'locker') { state = { ...state, suit: !suit }; announce(); }
    else if (near.kind === 'ship' && suit) launch();
  };
  const jump = () => {
    if (state.mode === 'museum' && state.y === 0 && !reducedMotion) state = { ...state, vy: JUMP_V, y: 0.01 };
  };
  const syncDir = () => {
    state = { ...state, dir: (held.right ? 1 : 0) - (held.left ? 1 : 0), target: held.left || held.right ? null : state.target };
  };

  // ---------- rendering ----------
  const museumCam = (x) => Math.round(Math.min(Math.max(0, width - view.width), Math.max(0, x - view.width / 2)));

  const bubbleFor = (near, suit) => {
    if (near.kind === 'frame' || near.kind === 'statue') return 'LOOK!';
    if (near.kind === 'locker') return suit ? 'SUIT OFF' : 'SUIT UP!';
    return suit ? 'BOARD!' : 'NEED SUIT';
  };

  const renderMuseum = (t) => {
    const launching = state.mode === 'launch';
    const cam = museumCam(launching ? bay.ship : state.x);
    ctx.drawImage(room, cam, 0, view.width, H, 0, 0, view.width, H);
    ctx.save();
    ctx.translate(-cam, 0);
    frames.forEach((f) => {
      if (f.x < cam - 60 || f.x > cam + view.width + 60) return;
      if (!reducedMotion) drawDust(ctx, f.x, t + f.x);
      if (f === state.near) drawHighlight(ctx, f.x, f.plaque, t, !reducedMotion);
    });
    if (!state.suit) drawHangingSuit(ctx, frames[frames.length - 1].x);
    const pose = launching ? launchPose(state.launchT) : { lift: 0, flame: 0, shake: 0 };
    if (launching && pose.flame > 0 && !reducedMotion) {
      dither(ctx, bay.ship - 34, FEET_Y - 14, 68, 18, '#8c96a3', (x, y) => pose.flame * 0.5 - Math.hypot((x - bay.ship) / 34, (y - FEET_Y) / 10) * 0.5);
    }
    drawShipStanding(ctx, bay.ship + pose.shake, FEET_Y - 1 - pose.lift, pose.flame, t);
    if (!launching) {
      const ax = Math.round(state.x);
      const lift = Math.round(state.y);
      const frame = spriteFrame(state, t);
      const bob = state.moving && frame === 2 ? 1 : 0;
      const top = FEET_Y - 31 - lift - bob;
      const set = state.suit ? (state.facing < 0 ? sprites.suitLeft : sprites.suitRight) : (state.facing < 0 ? sprites.left : sprites.right);
      drawShadow(ctx, ax, lift);
      ctx.drawImage(set[frame], ax - 8, top);
      drawName(ctx, ax, FEET_Y + 2, 'REDA');
      if (state.near) drawBubble(ctx, ax + 9, top + 2, bubbleFor(state.near, state.suit));
      viewport.dataset.x = String(ax);
    }
    ctx.restore();
    if (launching && state.launchT > LAUNCH_S - 0.5) { // fade to black before space
      const a = (state.launchT - (LAUNCH_S - 0.5)) / 0.5;
      dither(ctx, 0, 0, view.width, H, '#04060c', () => a);
    }
  };

  const render = (t) => {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, view.width, H);
    if (state.mode === 'space') {
      spaceCam = renderSpace(ctx, view.width, space, state.ship, state.near, state.bannerT > 0 ? state.banner : null, t, !reducedMotion);
      viewport.dataset.x = String(Math.round(state.ship.x));
    } else renderMuseum(t);
  };

  // ---------- loop ----------
  const update = (dt) => {
    if (state.mode === 'launch') {
      const launchT = state.launchT + dt;
      if (launchT >= LAUNCH_S) { state = { ...state, mode: 'space', launchT: 0 }; announce(); return; }
      state = { ...state, launchT };
      return;
    }
    if (state.mode === 'space') {
      const ship = stepShip(state.ship, held, dt);
      const near = nearestBody(ship);
      const changed = near !== state.near;
      state = { ...state, ship, near, bannerT: Math.max(0, state.bannerT - dt) };
      if (changed) announce();
      return;
    }
    state = walk(state, dt);
    const near = nearest(items, state.x);
    if (near !== state.near) { state = { ...state, near }; announce(); }
  };

  let last = performance.now();
  let running = false;
  const loop = (t) => {
    if (!running) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    update(dt);
    render(t / 1000);
    requestAnimationFrame(loop);
  };
  const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  const stop = () => { running = false; };

  // ---------- input ----------
  const press = (key, on) => {
    if (KEYS_LEFT.includes(key)) held.left = on;
    else if (KEYS_RIGHT.includes(key)) held.right = on;
    else if (KEYS_UP.includes(key)) { if (on && !held.up) jump(); held.up = on; }
    else if (KEYS_DOWN.includes(key) && state.mode === 'space') held.down = on;
    else return false;
    syncDir();
    return true;
  };
  viewport.addEventListener('keydown', (e) => {
    if (KEYS_ACTION.includes(e.key)) { e.preventDefault(); if (!e.repeat) act(); return; }
    if (press(e.key, true)) e.preventDefault();
  });
  viewport.addEventListener('keyup', (e) => { press(e.key, false); });
  viewport.addEventListener('blur', () => { Object.keys(held).forEach((k) => { held[k] = false; }); syncDir(); });
  // The camera lives in the canvas; never let focus or scrollIntoView scroll the viewport itself.
  viewport.addEventListener('scroll', () => { viewport.scrollLeft = 0; viewport.scrollTop = 0; });
  viewport.addEventListener('pointerdown', (e) => {
    viewport.focus({ preventScroll: true });
    const rect = view.getBoundingClientRect();
    const px = (e.clientX - rect.left) / scale; const py = (e.clientY - rect.top) / scale;
    if (state.mode === 'space') state = { ...state, ship: { ...state.ship, target: { x: spaceCam + px, y: py } } };
    else if (state.mode === 'museum') state = { ...state, target: museumCam(state.x) + px };
  });

  root.querySelectorAll('.hall__pad [data-dir]').forEach((btn) => {
    const key = { '-1': 'ArrowLeft', 1: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }[btn.dataset.dir];
    const set = (on) => { press(key, on); btn.classList.toggle('is-held', on); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture(e.pointerId); set(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => btn.addEventListener(type, () => set(false)));
    btn.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); set(true); } });
    btn.addEventListener('keyup', () => set(false));
  });
  actionBtn?.addEventListener('click', act);
  dialog?.addEventListener('close', () => viewport.focus({ preventScroll: true }));

  root.hidden = false;
  const list = document.querySelector('.interests');
  if (list) list.hidden = true;
  resize();
  new ResizeObserver(resize).observe(viewport);
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(viewport);
  announce();
  render(0);
}

const hall = document.querySelector('.hall');
if (hall) initHall(hall);
