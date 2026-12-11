// The hall: walk an avatar past the hobby photos.
// Exhibits are read from the hobby cards (.interests .card), so adding a card adds a frame.
// Keyboard works only while the hall has focus; touch uses the pad or a tap on the room.

const SPEED = 280;          // px per second
const SPACING = 420;        // px between frames
const MARGIN = 360;         // px of wall before the first / after the last frame
const NEAR = 130;           // px: distance at which a frame counts as "in front of you"
const JUMP_V = 520;         // px/s initial jump speed
const GRAVITY = 1500;       // px/s²
const KEYS_LEFT = ['ArrowLeft', 'q', 'Q', 'a', 'A'];
const KEYS_RIGHT = ['ArrowRight', 'd', 'D'];
const KEYS_JUMP = ['ArrowUp', ' ', 'z', 'Z', 'w', 'W'];
const KEYS_LOOK = ['Enter', 'e', 'E'];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function readExhibits() {
  return [...document.querySelectorAll('.interests .card')].map((card) => {
    const img = card.querySelector('img');
    const title = card.querySelector('h2, h3');
    const text = card.querySelector('.card__body p:last-of-type');
    return {
      src: img?.getAttribute('src') ?? '',
      alt: img?.getAttribute('alt') ?? '',
      title: title?.textContent.replace(/\s+/g, ' ').trim() ?? '',
      text: text?.textContent.replace(/\s+/g, ' ').trim() ?? '',
    };
  }).filter((e) => e.src);
}

function buildFrames(world, exhibits) {
  return exhibits.map((ex, i) => {
    const frame = document.createElement('div');
    frame.className = 'frame';
    frame.style.left = `${MARGIN + i * SPACING}px`;
    frame.innerHTML = '<div class="frame__pic"><img alt="" loading="lazy" decoding="async"></div><span class="frame__plaque m"></span>';
    frame.querySelector('img').src = ex.src;
    frame.querySelector('.frame__plaque').textContent = ex.title;
    world.append(frame);
    return { el: frame, x: MARGIN + i * SPACING, ...ex };
  });
}

function createState(worldWidth) {
  return { x: MARGIN - 200, y: 0, vy: 0, dir: 0, facing: 1, target: null, near: null, worldWidth };
}

function step(state, dt) {
  let dir = state.dir;
  if (state.target !== null) {
    const gap = state.target - state.x;
    dir = Math.abs(gap) < 6 ? 0 : Math.sign(gap);
    if (dir === 0) state.target = null;
  }
  const x = Math.min(state.worldWidth - 40, Math.max(40, state.x + dir * SPEED * dt));
  let { y, vy } = state;
  if (y > 0 || vy > 0) {
    vy -= GRAVITY * dt;
    y = Math.max(0, y + vy * dt);
    if (y === 0) vy = 0;
  }
  return { ...state, x, y, vy, moving: dir !== 0, facing: dir === 0 ? state.facing : dir };
}

function nearest(frames, x) {
  const best = frames.reduce((acc, f) => (Math.abs(f.x - x) < Math.abs(acc.x - x) ? f : acc), frames[0]);
  return Math.abs(best.x - x) <= NEAR ? best : null;
}

function initHall(root) {
  const viewport = root.querySelector('.hall__viewport');
  const world = root.querySelector('.hall__world');
  const avatar = root.querySelector('.avatar');
  const bubble = root.querySelector('.avatar__bubble');
  const now = root.querySelector('.hall__now');
  const dialog = document.querySelector('.hall__dialog');
  const exhibits = readExhibits();
  if (!viewport || !world || !avatar || exhibits.length === 0) return;

  const frames = buildFrames(world, exhibits);
  const worldWidth = MARGIN * 2 + (frames.length - 1) * SPACING;
  world.style.width = `${worldWidth}px`;
  let state = createState(worldWidth);
  const held = { left: false, right: false };

  const syncDir = () => { state = { ...state, dir: (held.right ? 1 : 0) - (held.left ? 1 : 0), target: held.left || held.right ? null : state.target }; };
  const jump = () => { if (state.y === 0) state = { ...state, vy: reducedMotion ? 0 : JUMP_V, y: reducedMotion ? 0 : 0.01 }; };

  const look = () => {
    if (!state.near || !dialog) return;
    dialog.querySelector('img').src = state.near.src;
    dialog.querySelector('img').alt = state.near.alt;
    dialog.querySelector('h2').textContent = state.near.title;
    dialog.querySelector('p').textContent = state.near.text;
    dialog.showModal();
  };

  const lookBtn = root.querySelector('.hall__pad .look');
  const announce = (frame) => {
    lookBtn?.setAttribute('aria-disabled', String(!frame));
    frames.forEach((f) => f.el.classList.toggle('is-near', f === frame));
    avatar.classList.toggle('has-bubble', Boolean(frame));
    bubble.textContent = frame ? 'Look closer ↵' : '';
    now.innerHTML = '';
    if (frame) {
      const b = document.createElement('b');
      b.textContent = frame.title;
      now.append('In front of: ', b);
    } else {
      now.textContent = 'Walk to a frame.';
    }
  };

  const render = () => {
    const vw = viewport.clientWidth;
    const cam = Math.min(0, Math.max(vw - worldWidth, vw / 2 - state.x));
    world.style.transform = `translateX(${Math.round(cam)}px)`;
    avatar.style.transform = `translate(${Math.round(state.x - avatar.offsetWidth / 2)}px, ${Math.round(-state.y)}px)`;
    avatar.classList.toggle('is-walking', Boolean(state.moving) && state.y === 0);
    avatar.classList.toggle('is-left', state.facing < 0);
  };

  let last = performance.now();
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    state = step(state, dt);
    const frame = nearest(frames, state.x);
    if (frame !== state.near) { state = { ...state, near: frame }; announce(frame); }
    render();
    requestAnimationFrame(loop);
  };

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
  // The camera is the world transform; never let focus or scrollIntoView scroll the viewport itself.
  viewport.addEventListener('scroll', () => { viewport.scrollLeft = 0; viewport.scrollTop = 0; });
  viewport.addEventListener('blur', () => { held.left = false; held.right = false; syncDir(); });
  viewport.addEventListener('pointerdown', (e) => {
    viewport.focus({ preventScroll: true });
    const rect = world.getBoundingClientRect();
    state = { ...state, target: e.clientX - rect.left };
  });

  root.querySelectorAll('.hall__pad [data-dir]').forEach((btn) => {
    const side = btn.dataset.dir === '-1' ? 'left' : 'right';
    const set = (on) => { held[side] = on; btn.classList.toggle('is-held', on); syncDir(); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture(e.pointerId); set(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => btn.addEventListener(t, () => set(false)));
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(true); } });
    btn.addEventListener('keyup', () => set(false));
  });
  lookBtn?.addEventListener('click', look);
  root.querySelector('.hall__pad .jump')?.addEventListener('click', jump);
  dialog?.addEventListener('close', () => viewport.focus({ preventScroll: true }));

  root.hidden = false;
  announce(null);
  render();
  requestAnimationFrame(loop);
}

const hall = document.querySelector('.hall');
if (hall) initHall(hall);
