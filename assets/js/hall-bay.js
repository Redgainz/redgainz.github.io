// The launch bay at the end of the museum: suit locker, bulkhead, hangar and the ship "LONG GAMMA".
// Original pixel art; positions are art px relative to the last frame (lastX).
import { H, FLOOR_Y, RAIL_Y, C, rect, dither, text, textWidth, rng } from './hall-art.js?v=20261211b';

export const BAY = { sign: 62, locker: 100, bulkhead: 132, porthole: 178, gantry: 216, ship: 250 };

const M = { // metal palette
  wall: '#27303b', panel: '#2e3946', hi: '#3d4a5a', lo: '#1b222b', rivet: '#556377', grate: '#262c34', grate2: '#343b45',
  hazard: '#ffb547', hazard2: '#15181d', glass: '#7cc7ff', glassDk: '#2f5a78',
};
export const SHIP = { hull: '#e8dcc0', hullHi: '#fff6e0', hullLo: '#b9ab8c', stripe: '#ffb547', stripeLo: '#c9851f', dark: '#1c2028', glass: '#7cc7ff', glassHi: '#d8f0ff' };

function hazard(g, x, y, w, h) {
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    rect(g, x + i, y + j, 1, 1, ((i + j) >> 2) % 2 ? M.hazard : M.hazard2);
  }
}

function drawSign(g, x) {
  const label = 'LAUNCH BAY >';
  const w = textWidth(label) + 8;
  const l = Math.floor(x - w / 2);
  rect(g, l, 30, w, 11, M.hazard2); rect(g, l + 1, 31, w - 2, 9, '#20252d');
  text(g, label, l + 4, 33, M.hazard);
  hazard(g, l, 41, w, 2);
}

function drawLocker(g, x) {
  rect(g, x - 12, 58, 24, 68, M.lo); rect(g, x - 11, 59, 22, 66, M.panel);
  rect(g, x - 11, 59, 1, 66, M.hi); rect(g, x + 10, 59, 1, 66, M.lo);
  rect(g, x - 8, 64, 16, 44, '#10151c'); // glass door (suit drawn in the dynamic layer)
  rect(g, x - 8, 64, 16, 1, M.glassDk); rect(g, x - 8, 64, 1, 44, M.glassDk);
  rect(g, x + 6, 84, 1, 6, M.rivet); // handle
  for (let k = 0; k < 4; k++) rect(g, x - 7 + k * 4, 112, 2, 1, M.lo); // vents
  rect(g, x - 9, 51, 18, 7, M.hazard2); text(g, 'SUIT', x - 7, 52, M.hazard);
}

// The spacesuit hanging in the locker (only while not worn).
export function drawHangingSuit(g, lastX) {
  const x = lastX + BAY.locker;
  rect(g, x - 1, 65, 2, 2, '#7b8796'); // hook
  rect(g, x - 4, 67, 8, 8, '#eef1f5'); rect(g, x - 3, 69, 6, 4, '#1c2a3d'); rect(g, x - 2, 69, 2, 1, M.glass); // helmet
  rect(g, x - 6, 75, 12, 16, '#e4e7ec'); rect(g, x - 1, 76, 2, 14, SHIP.stripe); // torso + stripe
  rect(g, x - 8, 76, 2, 13, '#cfd4db'); rect(g, x + 6, 76, 2, 13, '#cfd4db'); // sleeves
  rect(g, x - 5, 91, 4, 14, '#d8dce2'); rect(g, x + 1, 91, 4, 14, '#d8dce2'); // legs
  rect(g, x - 5, 104, 4, 2, '#3a424d'); rect(g, x + 1, 104, 4, 2, '#3a424d'); // boots
}

function drawHangar(g, x0, W, rand) {
  rect(g, x0, 0, W - x0, 17, '#05070d'); // open roof hatch
  for (let i = 0; i < (W - x0) / 4; i++) rect(g, x0 + Math.floor(rand() * (W - x0)), Math.floor(rand() * 15), 1, 1, rand() < 0.8 ? '#c9d6ff' : M.hazard);
  rect(g, x0, 15, W - x0, 2, M.lo); hazard(g, x0, 17, W - x0, 2);
  rect(g, x0, 19, W - x0, FLOOR_Y - 19, M.wall);
  for (let px = x0 + 2; px < W; px += 24) for (let py = 22; py < FLOOR_Y - 4; py += 22) {
    rect(g, px, py, 22, 20, M.panel); rect(g, px, py, 22, 1, M.hi); rect(g, px, py, 1, 20, M.hi);
    rect(g, px + 21, py, 1, 20, M.lo); rect(g, px, py + 19, 22, 1, M.lo);
    [[2, 2], [19, 2], [2, 17], [19, 17]].forEach(([rx, ry]) => rect(g, px + rx, py + ry, 1, 1, M.rivet));
  }
  // floor grating + pad
  rect(g, x0, FLOOR_Y, W - x0, H - FLOOR_Y, M.grate);
  for (let y = FLOOR_Y + 2; y < H; y += 3) rect(g, x0, y, W - x0, 1, M.grate2);
  for (let x = x0; x < W; x += 6) rect(g, x, FLOOR_Y, 1, H - FLOOR_Y, '#1e232a');
  hazard(g, x0, FLOOR_Y, W - x0, 2);
}

function drawBulkhead(g, x) {
  rect(g, x - 6, 17, 12, FLOOR_Y - 17, M.lo); rect(g, x - 5, 17, 10, FLOOR_Y - 17, M.panel);
  rect(g, x - 5, 17, 1, FLOOR_Y - 17, M.hi);
  hazard(g, x - 5, 26, 10, 4);
  rect(g, x - 2, 40, 4, 3, '#5fd39a'); // status lamp: open
  for (let y = 50; y < FLOOR_Y - 4; y += 8) rect(g, x - 3, y, 6, 1, M.lo);
}

function drawPorthole(g, x) {
  const cy = 52; const r = 18;
  for (let y = -r - 3; y <= r + 3; y++) for (let dx = -r - 3; dx <= r + 3; dx++) {
    const d = Math.hypot(dx, y);
    if (d <= r + 3 && d > r) rect(g, x + dx, cy + y, 1, 1, d > r + 2 ? M.lo : M.rivet);
    else if (d <= r) rect(g, x + dx, cy + y, 1, 1, '#070a14');
  }
  const rand = rng(42);
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2; const d = rand() * (r - 1);
    rect(g, x + Math.round(Math.cos(a) * d), cy + Math.round(Math.sin(a) * d), 1, 1, '#c9d6ff');
  }
  // a small ringed planet seen through the porthole
  for (let y = -6; y <= 6; y++) for (let dx = -6; dx <= 6; dx++) {
    if (Math.hypot(dx, y) <= 6) rect(g, x + 4 + dx, cy - 3 + y, 1, 1, dx + y < -3 ? '#f0c860' : dx + y < 4 ? '#c8942e' : '#7a5418');
  }
  rect(g, x - 6, cy - 2, 21, 1, '#e3d3a8');
  [0, 90, 180, 270].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    rect(g, x + Math.round(Math.cos(a) * (r + 2)), cy + Math.round(Math.sin(a) * (r + 2)), 1, 1, M.hi);
  });
}

function drawGantry(g, x) {
  rect(g, x - 1, 30, 2, FLOOR_Y - 30, M.rivet); rect(g, x + 7, 30, 2, FLOOR_Y - 30, M.rivet);
  for (let y = 34; y < FLOOR_Y; y += 6) rect(g, x - 1, y, 10, 1, M.hi);
  rect(g, x + 9, 58, 14, 2, M.rivet); // access arm
  rect(g, x + 2, 28, 4, 2, '#e0645a');
}

function drawPad(g, x) {
  rect(g, x - 26, FLOOR_Y + 9, 52, 5, '#1b1f25');
  hazard(g, x - 26, FLOOR_Y + 9, 52, 1); hazard(g, x - 26, FLOOR_Y + 13, 52, 1);
  text(g, 'PAD 1', x - 9, FLOOR_Y + 17, '#8c96a3');
}

export function drawLaunchBay(g, lastX, W) {
  const rand = rng(1687);
  drawSign(g, lastX + BAY.sign);
  drawLocker(g, lastX + BAY.locker);
  drawHangar(g, lastX + BAY.bulkhead + 6, W, rand);
  drawBulkhead(g, lastX + BAY.bulkhead);
  drawPorthole(g, lastX + BAY.porthole);
  drawGantry(g, lastX + BAY.gantry);
  drawPad(g, lastX + BAY.ship);
  dither(g, lastX + BAY.bulkhead + 6, 19, W - lastX - BAY.bulkhead - 6, 8, C.ink, (x, y) => 0.5 - (y - 19) * 0.07);
  return { locker: lastX + BAY.locker, ship: lastX + BAY.ship };
}

// The ship standing on its pad (base = y of the feet). flame: 0..1, shake: px.
export function drawShipStanding(g, cx, base, flame, t) {
  const S = SHIP;
  // landing legs
  rect(g, cx - 15, base - 12, 2, 10, S.dark); rect(g, cx - 17, base - 2, 5, 2, S.dark);
  rect(g, cx + 13, base - 12, 2, 10, S.dark); rect(g, cx + 12, base - 2, 5, 2, S.dark);
  // fins
  for (let k = 0; k < 10; k++) {
    rect(g, cx - 9 - Math.floor(k / 2), base - 24 + k + 6, Math.floor(k / 2) + 1, 1, S.stripeLo);
    rect(g, cx + 9, base - 24 + k + 6, Math.floor(k / 2) + 1, 1, S.stripeLo);
  }
  // body
  rect(g, cx - 9, base - 52, 18, 40, S.hull);
  rect(g, cx - 9, base - 52, 2, 40, S.hullHi); rect(g, cx + 7, base - 52, 2, 40, S.hullLo);
  [4, 8, 12, 14, 16].forEach((w, i) => rect(g, cx - w / 2, base - 62 + i * 2, w, 2, i === 0 ? S.stripe : S.hull));
  rect(g, cx - 4, base - 47, 8, 7, S.dark); rect(g, cx - 3, base - 46, 6, 5, S.glass); rect(g, cx - 3, base - 46, 2, 1, S.glassHi);
  rect(g, cx - 9, base - 36, 18, 3, S.stripe); rect(g, cx - 9, base - 33, 18, 1, S.stripeLo);
  text(g, 'LG-1', cx - 7, base - 30, S.dark);
  rect(g, cx - 3, base - 22, 6, 8, S.hullLo); rect(g, cx - 2, base - 21, 4, 6, S.dark); // hatch
  rect(g, cx - 6, base - 12, 12, 3, S.dark); rect(g, cx - 4, base - 9, 8, 2, '#3a424d'); // nozzle
  if (flame > 0) {
    const len = Math.round(4 + flame * 12 + Math.sin(t * 40) * 2);
    for (let k = 0; k < len; k++) {
      const w = Math.max(1, Math.round(6 - k * 0.35));
      rect(g, cx - Math.floor(w / 2), base - 7 + k, w, 1, k < 3 ? '#fff4d6' : k < len * 0.6 ? '#ffd98a' : '#ffb547');
    }
  }
}
