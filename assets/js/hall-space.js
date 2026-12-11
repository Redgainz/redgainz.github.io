// Space: after launch, fly the NOMAD through a small, original star system.
// Bodies can be scanned; the station brings you back to the museum.
import { H, rect, dither, text, textWidth, rng, bayer, canvas } from './hall-art.js?v=20261211f';
import { SHIP } from './hall-bay.js?v=20261211f';

export const SPACE_W = 1500;
const ACC = 170;             // px/s²
const DRAG = 2.6;            // 1/s: ~35 px to coast to a stop
const MAX_V = 95;            // px/s
const SCAN_RANGE = 16;       // px beyond a body's radius
const DOCK_RANGE = 34;       // the station is small: be generous

export const BODIES = [
  { id: 'station', name: 'Station', x: 64, y: 62, r: 12, action: 'DOCK',
    info: 'Station: dock here to walk back into the museum.' },
  { id: 'zeta', name: 'Zeta', x: 340, y: 64, r: 20, action: 'SCAN',
    info: 'Zeta: a ringed world where every zero lines up on the critical line. Probably.' },
  { id: 'ember', name: 'Ember', x: 690, y: 84, r: 36, action: 'SCAN',
    info: 'Ember: a gas giant wrapped in copper clouds, with a red storm older than the station.' },
  { id: 'belt', name: 'Shard Belt', x: 1010, y: 70, r: 46, action: 'SCAN',
    info: 'Shard Belt: thousands of rocks drifting in slow motion. Mind the paint.' },
  { id: 'nebula', name: 'Lantern Nebula', x: 1330, y: 56, r: 34, action: 'SCAN',
    info: 'Lantern Nebula: a cloud of gas lit from the inside by newborn stars.' },
];

// ---------- art ----------
function sphere(g, cx, cy, r, colorAt) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y);
    if (d > r) continue;
    const light = (-x - y) / (r * 1.6) + 0.68 - (d / r) * 0.22; // lit from the upper left
    g.fillStyle = colorAt(cx + x, cy + y, light + (bayer(cx + x, cy + y) - 0.5) * 0.18);
    g.fillRect(cx + x, cy + y, 1, 1);
  }
}
const pick = (pal, v) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(v * pal.length)))];

function drawStation(g, b) {
  const { x, y } = b;
  for (const side of [-1, 1]) { // solar panels
    const px = side < 0 ? x - 22 : x + 7;
    rect(g, px, y - 5, 15, 10, '#1c2a3d');
    for (let i = 0; i < 15; i += 3) for (let j = 0; j < 10; j += 3) rect(g, px + i, y - 5 + j, 2, 2, '#2f5a78');
    rect(g, side < 0 ? x - 7 : x + 5, y - 1, 2, 2, '#7b8796');
  }
  rect(g, x - 5, y - 6, 10, 12, '#c3c9d2'); rect(g, x - 5, y - 6, 10, 1, '#eef1f5'); rect(g, x + 4, y - 6, 1, 12, '#8c96a3');
  rect(g, x - 2, y - 3, 4, 3, '#ffb547'); // museum windows
  rect(g, x - 1, y - 11, 1, 5, '#8c96a3'); // antenna
  rect(g, x - 2, y + 6, 4, 3, '#556377'); // docking port
}

function drawZeta(g, b) {
  const { x, y, r } = b;
  const ring = (front) => {
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      const rx = Math.round(Math.cos(a) * (r + 13)); const ry = Math.round(Math.sin(a) * 5);
      if ((ry > 0) === front) rect(g, x + rx, y + ry, 1, 1, Math.floor(a * 9) % 3 ? '#e3d3a8' : '#a8956b');
    }
  };
  ring(false);
  sphere(g, x, y, r, (px, py, l) => pick(['#0b2a2f', '#14454b', '#1d5f66', '#2f8a8f', '#7fd0c8'], l));
  for (let k = -3; k <= 3; k++) rect(g, x, y + k * 5, 1, 2, '#ffb547'); // zeros on the critical line
  ring(true);
}

function drawGiant(g, b) {
  const bands = ['#5e2a22', '#8c4630', '#a8553a', '#d9824a', '#f0b070', '#c56a3e'];
  sphere(g, b.x, b.y, b.r, (px, py, l) => {
    const band = bands[Math.abs(Math.floor((py + Math.sin(px * 0.25) * 1.5) / 4)) % bands.length];
    return l < 0.25 ? '#2a130f' : l < 0.45 ? '#5e2a22' : band;
  });
  rect(g, b.x - 16, b.y + 2, 9, 3, '#e0645a'); rect(g, b.x - 15, b.y + 1, 7, 5, '#c24a40'); rect(g, b.x - 14, b.y + 2, 3, 1, '#f08a7a'); // storm
}

function drawBelt(g, b, rand) {
  for (let i = 0; i < 70; i++) {
    const x = b.x - b.r * 1.6 + rand() * b.r * 3.2; const y = 18 + rand() * 100;
    const s = 1 + Math.floor(rand() * rand() * 5);
    rect(g, Math.round(x), Math.round(y), s, s, '#5a5048'); rect(g, Math.round(x), Math.round(y), Math.max(1, s - 1), 1, '#8a7d70');
  }
}

function drawNebula(g, b, rand) {
  const blobs = [[0, 0, 30], [-18, 8, 18], [16, -10, 20], [6, 14, 14]];
  blobs.forEach(([dx, dy, rr], i) => {
    dither(g, b.x + dx - rr, b.y + dy - rr, rr * 2, rr * 2, i % 2 ? '#6f5a8c' : '#3b3456',
      (px, py) => 0.5 - Math.hypot(px - b.x - dx, py - b.y - dy) / rr * 0.5);
  });
  dither(g, b.x - 20, b.y - 16, 40, 32, '#e9e6f2', (px, py) => 0.35 - Math.hypot(px - b.x, py - b.y) / 22 * 0.35);
  for (let i = 0; i < 8; i++) rect(g, b.x - 15 + Math.floor(rand() * 30), b.y - 12 + Math.floor(rand() * 24), 1, 1, '#ffffff');
}

function starTile(w, seed, n, colors) {
  const c = canvas(w, H);
  const g = c.getContext('2d');
  const rand = rng(seed);
  for (let i = 0; i < n; i++) rect(g, Math.floor(rand() * w), Math.floor(rand() * H), 1, 1, colors[Math.floor(rand() * colors.length)]);
  return c;
}

export function buildSpace() {
  const bg = canvas(SPACE_W, H);
  const g = bg.getContext('2d');
  const rand = rng(2026);
  // transparent background: the parallax star tiles show through
  dither(g, 0, 40, SPACE_W, 60, '#0a1224', (x, y) => 0.45 - Math.abs(y - 70) / 60 + Math.sin(x / 90) * 0.1); // galactic band
  drawStation(g, BODIES[0]);
  drawZeta(g, BODIES[1]);
  drawGiant(g, BODIES[2]);
  drawBelt(g, BODIES[3], rand);
  drawNebula(g, BODIES[4], rand);
  BODIES.forEach((b) => {
    const label = b.name.toUpperCase();
    text(g, label, b.x - Math.floor(textWidth(label) / 2), b.id === 'belt' ? 6 : Math.min(H - 7, b.y + b.r + 6), '#8c96a3');
  });
  return {
    bg,
    far: starTile(240, 7, 70, ['#5a6480', '#8c96a3']),
    mid: starTile(320, 11, 40, ['#c9d6ff', '#ffffff', '#ffd98a']),
  };
}

// ---------- ship ----------
export const launchShip = () => ({ x: BODIES[0].x + 40, y: BODIES[0].y, vx: 40, vy: 0, facing: 1, thrust: false, target: null });

export function stepShip(ship, input, dt) {
  let ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  let { target } = ship;
  if (ax || ay) target = null;
  else if (target) {
    const dx = target.x - ship.x; const dy = target.y - ship.y; const d = Math.hypot(dx, dy);
    if (d < 4) target = null;
    else { ax = dx / d; ay = dy / d; if (d < 30) { ax *= d / 30; ay *= d / 30; } }
  }
  const damp = Math.exp(-DRAG * dt);
  let vx = (ship.vx + ax * ACC * dt) * damp;
  let vy = (ship.vy + ay * ACC * dt) * damp;
  const v = Math.hypot(vx, vy);
  if (v > MAX_V) { vx *= MAX_V / v; vy *= MAX_V / v; }
  const x = Math.min(SPACE_W - 12, Math.max(12, ship.x + vx * dt));
  const y = Math.min(H - 8, Math.max(8, ship.y + vy * dt));
  return { ...ship, x, y, vx, vy, target, thrust: Boolean(ax || ay), facing: Math.abs(vx) > 4 ? Math.sign(vx) : ship.facing };
}

export function nearestBody(ship) {
  return BODIES.find((b) => Math.hypot(b.x - ship.x, (b.y - ship.y) * (b.id === 'belt' ? 0.4 : 1))
    <= (b.id === 'station' ? DOCK_RANGE : b.r + SCAN_RANGE)) ?? null;
}

function drawSpaceShip(g, x, y, facing, thrust, t) {
  g.save();
  if (facing < 0) { g.translate(2 * x, 0); g.scale(-1, 1); }
  const S = SHIP;
  rect(g, x - 9, y - 6, 3, 3, S.stripeLo); rect(g, x - 9, y + 3, 3, 3, S.stripeLo); // fins
  rect(g, x - 9, y - 3, 16, 6, S.hull); rect(g, x - 9, y - 3, 16, 1, S.hullHi); rect(g, x - 9, y + 2, 16, 1, S.hullLo);
  rect(g, x + 7, y - 2, 2, 4, S.hull); rect(g, x + 9, y - 1, 2, 2, S.stripe);
  rect(g, x - 5, y - 3, 3, 6, S.stripe);
  rect(g, x + 2, y - 2, 4, 2, S.glass); rect(g, x + 2, y - 2, 1, 1, S.glassHi);
  rect(g, x - 11, y - 2, 2, 4, S.dark);
  if (thrust) {
    const len = 4 + Math.round((Math.sin(t * 38) + 1) * 2);
    for (let k = 0; k < len; k++) rect(g, x - 12 - k, y - (k < 2 ? 1 : 0), 1, k < 2 ? 2 : 1, k < 2 ? '#fff4d6' : '#ffb547');
  }
  g.restore();
}

// ---------- render ----------
export function renderSpace(g, viewW, space, ship, near, banner, t, animate) {
  const cam = Math.round(Math.min(Math.max(0, SPACE_W - viewW), Math.max(0, ship.x - viewW / 2)));
  rect(g, 0, 0, viewW, H, '#04060c');
  [[space.far, 0.15], [space.mid, 0.4]].forEach(([tile, k]) => {
    const off = Math.round(cam * k) % tile.width;
    for (let x = -off; x < viewW; x += tile.width) g.drawImage(tile, x, 0);
  });
  g.drawImage(space.bg, cam, 0, viewW, H, 0, 0, viewW, H);
  g.save();
  g.translate(-cam, 0);
  if (animate && Math.floor(t * 2) % 2 === 0) rect(g, BODIES[0].x - 1, BODIES[0].y - 12, 2, 1, '#e0645a'); // beacon
  if (near) {
    const pad = 3;
    g.fillStyle = '#ffb547';
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      const cx = near.x + sx * (near.r + pad); const cy = near.y + sy * (Math.min(near.r, 50) + pad);
      g.fillRect(cx - (sx > 0 ? 3 : 0), cy, 4, 1); g.fillRect(cx, cy - (sy > 0 ? 3 : 0), 1, 4);
    });
  }
  drawSpaceShip(g, Math.round(ship.x), Math.round(ship.y), ship.facing, ship.thrust, t);
  if (near) {
    const label = `${near.action}!`;
    const bx = Math.round(ship.x) + 8; const by = Math.round(ship.y) - 14;
    rect(g, bx, by, textWidth(label) + 6, 9, '#0b0d10'); rect(g, bx + 1, by + 1, textWidth(label) + 4, 7, '#f4f1ea');
    text(g, label, bx + 3, by + 2, '#0b0d10');
  }
  g.restore();
  if (banner) {
    const label = banner.toUpperCase();
    const w = textWidth(label) + 10; const x = Math.floor((viewW - w) / 2);
    rect(g, x, 4, w, 11, '#0b0d10'); rect(g, x + 1, 5, w - 2, 9, '#16202b');
    text(g, label, x + 5, 7, '#ffb547');
  }
  return cam;
}
