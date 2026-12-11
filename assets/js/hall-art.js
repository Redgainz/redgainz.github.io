// Pixel art for the hall: an original "off-desk museum" drawn on a low-resolution canvas
// and scaled up with image-rendering: pixelated. All coordinates are in art pixels.

export const H = 135;                 // art height in px
export const FLOOR_Y = 111;           // first floor row
export const FEET_Y = 127;            // avatar baseline
export const SPACING = 140;           // between frame centres
const START = 170;                    // entrance zone before the first frame
const END = 330;                      // launch bay after the last frame (see hall-bay.js)
const FRAME = { w: 72, h: 56, top: 19, border: 4, mat: 2 };
const PIC = { w: FRAME.w - 2 * (FRAME.border + FRAME.mat), h: FRAME.h - 2 * (FRAME.border + FRAME.mat) };
const PLAQUE_Y = 78;
export const RAIL_Y = 95;                    // chair rail between wallpaper and wainscot
const PLAQUE_CHARS = 20;

export const worldWidth = (n) => START + (n - 1) * SPACING + END;
export const frameX = (i) => START + i * SPACING;

export const C = {
  ink: '#0b0d10', ceil: '#0e1115', ceil2: '#161a20',
  cream: '#e3d3a8', cream2: '#cdb98d', cream3: '#a8956b', cream4: '#6e6248',
  wall: '#1d3b3f', wall2: '#24484c', wall3: '#2c565a', wallDark: '#183235',
  wood: '#5c3b22', wood2: '#75502f', wood3: '#3e2715', wood4: '#9a6b3e', wood5: '#2c1d12',
  floor: ['#6e4a2c', '#7a5332', '#634127'], seam: '#3b2617',
  gold: '#c8942e', goldHi: '#f0c860', goldLo: '#7a5418', goldDk: '#3d2a0c', goldOrn: '#f6d98a',
  mat: '#e9e0c9', plaque: '#d8c79c', plaqueEdge: '#8a6a2c', plaqueInk: '#2a1d08', goat: '#9a4f0e',
  amber: '#ffb547', light: '#ffd98a', dust: '#ffe9b8', velvet: '#9c2433', velvetHi: '#c23a4a', brass: '#c9a24a',
};

// ---------- small helpers ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

// Dithered fill: alpha(x, y) in 0..1 decides per pixel against the Bayer matrix.
export function dither(g, x0, y0, w, h, c, alpha) {
  g.fillStyle = c;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    if (alpha(x, y) > bayer(x, y)) g.fillRect(x, y, 1, 1);
  }
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// ---------- 3×5 pixel font ----------
// Each glyph: five rows of three pixels, space-separated.
const GLYPHS = {
  A: '.#. #.# ### #.# #.#',
  B: '##. #.# ##. #.# ##.',
  C: '.## #.. #.. #.. .##',
  D: '##. #.# #.# #.# ##.',
  E: '### #.. ##. #.. ###',
  F: '### #.. ##. #.. #..',
  G: '.## #.. #.# #.# .##',
  H: '#.# #.# ### #.# #.#',
  I: '### .#. .#. .#. ###',
  J: '..# ..# ..# #.# .#.',
  K: '#.# #.# ##. #.# #.#',
  L: '#.. #.. #.. #.. ###',
  M: '#.# ### ### #.# #.#',
  N: '##. #.# #.# #.# #.#',
  O: '.#. #.# #.# #.# .#.',
  P: '##. #.# ##. #.. #..',
  Q: '.#. #.# #.# ##. .##',
  R: '##. #.# ##. #.# #.#',
  S: '.## #.. .#. ..# ##.',
  T: '### .#. .#. .#. .#.',
  U: '#.# #.# #.# #.# ###',
  V: '#.# #.# #.# #.# .#.',
  W: '#.# #.# ### ### #.#',
  X: '#.# #.# .#. #.# #.#',
  Y: '#.# #.# .#. .#. .#.',
  Z: '### ..# .#. #.. ###',
  '0': '### #.# #.# #.# ###',
  '1': '.#. ##. .#. .#. ###',
  '2': '##. ..# .#. #.. ###',
  '3': '##. ..# .#. ..# ##.',
  '4': '#.# #.# ### ..# ..#',
  '5': '### #.. ##. ..# ##.',
  '6': '.## #.. ### #.# ###',
  '7': '### ..# .#. .#. .#.',
  '8': '### #.# ### #.# ###',
  '9': '### #.# ### ..# ##.',
  ' ': '... ... ... ... ...',
  ',': '... ... ... .#. #..',
  '.': '... ... ... ... .#.',
  ':': '... .#. ... .#. ...',
  '!': '.#. .#. .#. ... .#.',
  '?': '##. ..# .#. ... .#.',
  '-': '... ... ### ... ...',
  "'": '.#. .#. ... ... ...',
  '/': '..# ..# .#. #.. #..',
  '&': '.#. #.# .#. #.# .##',
  '>': '#.. .#. ..# .#. #..',
  '<': '..# .#. #.. .#. ..#',
  '(': '..# .#. .#. .#. ..#',
  ')': '#.. .#. .#. .#. #..',
};
const glyph = (ch) => (GLYPHS[ch] ?? GLYPHS['?']).replaceAll(' ', '');


export const textWidth = (s) => Math.max(0, s.length * 4 - 1);

export function text(g, s, x, y, c) {
  g.fillStyle = c;
  [...s.toUpperCase()].forEach((ch, i) => {
    const bits = glyph(ch);
    for (let p = 0; p < 15; p++) if (bits[p] === '#') g.fillRect(x + i * 4 + (p % 3), y + Math.floor(p / 3), 1, 1);
  });
}

function wrap(s, max) {
  return s.toUpperCase().split(/\s+/).reduce((lines, word) => {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + word).length <= max) return [...lines.slice(0, -1), last + ' ' + word];
    return [...lines, word.slice(0, max)];
  }, []);
}

// ---------- room ----------
function drawCeiling(g, W) {
  rect(g, 0, 0, W, 12, C.ceil);
  for (let x = 4; x < W; x += 32) { rect(g, x, 2, 26, 7, C.ceil2); rect(g, x + 1, 3, 24, 5, C.ceil); }
  rect(g, 0, 11, W, 1, C.ceil2);
  // crown molding with dentils
  rect(g, 0, 12, W, 1, C.cream);
  rect(g, 0, 13, W, 1, C.cream2);
  for (let x = 0; x < W; x += 3) rect(g, x, 14, 2, 1, C.cream3);
  rect(g, 0, 15, W, 1, C.cream4);
  rect(g, 0, 16, W, 1, C.ink);
}

function drawWallpaper(g, W, rand) {
  rect(g, 0, 17, W, RAIL_Y - 17, C.wall);
  for (let ty = 17, row = 0; ty < RAIL_Y; ty += 12, row++) {
    for (let tx = (row % 2) * 6 - 6; tx < W; tx += 12) {
      // diamond outline + centre motif
      for (let k = 0; k < 6; k++) {
        rect(g, tx + 6 + k, ty + k, 1, 1, C.wall2); rect(g, tx + 6 - k, ty + k, 1, 1, C.wall2);
        rect(g, tx + k, ty + 6 + k, 1, 1, C.wall2); rect(g, tx + 12 - k, ty + 6 + k, 1, 1, C.wall2);
      }
      rect(g, tx + 6, ty + 5, 1, 3, C.wall3); rect(g, tx + 5, ty + 6, 3, 1, C.wall3);
    }
  }
  for (let y = 17; y < RAIL_Y; y++) for (let x = 0; x < W; x++) if (rand() < 0.035) rect(g, x, y, 1, 1, C.wallDark);
  // shadow under the molding
  dither(g, 0, 17, W, 4, C.ink, (x, y) => 0.55 - (y - 17) * 0.14);
}

function drawWainscot(g, W, rand) {
  rect(g, 0, RAIL_Y, W, 1, C.wood4); rect(g, 0, RAIL_Y + 1, W, 1, C.wood2); rect(g, 0, RAIL_Y + 2, W, 1, C.wood3);
  rect(g, 0, RAIL_Y + 3, W, 108 - RAIL_Y - 3, C.wood);
  for (let x = 3; x < W; x += 26) {
    rect(g, x, RAIL_Y + 4, 22, 1, C.wood3); rect(g, x, RAIL_Y + 4, 1, 7, C.wood3);
    rect(g, x + 1, RAIL_Y + 10, 21, 1, C.wood2); rect(g, x + 21, RAIL_Y + 5, 1, 6, C.wood2);
  }
  for (let i = 0; i < W / 3; i++) rect(g, Math.floor(rand() * W), RAIL_Y + 3 + Math.floor(rand() * 10), 2 + Math.floor(rand() * 4), 1, C.wood3);
  rect(g, 0, 108, W, 1, C.wood2); rect(g, 0, 109, W, 2, C.wood5);
}

function drawFloor(g, W, rand) {
  for (let y = FLOOR_Y, row = 0; y < H; y += 4, row++) {
    let x = -Math.floor(rand() * 20);
    while (x < W) {
      const len = 18 + Math.floor(rand() * 14);
      const c = C.floor[Math.floor(rand() * 3)];
      rect(g, x, y, len, 4, c);
      rect(g, x, y, len, 1, row === 0 ? C.wood3 : C.wood2);
      rect(g, x + len - 1, y, 1, 4, C.seam);
      if (rand() < 0.5) rect(g, x + 3 + Math.floor(rand() * (len - 8)), y + 2, 3, 1, C.seam);
      x += len;
    }
  }
  dither(g, 0, FLOOR_Y, W, 6, C.ink, (x, y) => 0.6 - (y - FLOOR_Y) * 0.1);
}

// ---------- props ----------
function drawDoor(g, x, label, signColor) {
  rect(g, x - 2, 38, 38, 73, C.wood3);
  rect(g, x, 40, 34, 71, C.ink);
  dither(g, x, 40, 34, 71, '#1a1f26', (px, py) => 0.15 + (py - 40) / 140);
  rect(g, x - 2, 36, 38, 2, C.wood4); rect(g, x + 16, 40, 2, 71, C.wood3);
  rect(g, x - 4, 20, 42, 13, C.ink); rect(g, x - 3, 21, 40, 11, '#14181d');
  const lines = label.split('\n');
  lines.forEach((l, i) => text(g, l, x + 17 - Math.floor(textWidth(l) / 2), 22 + i * 6 - (lines.length === 1 ? -2 : 0), signColor));
}

function drawWindow(g, x, rand, moon) {
  rect(g, x - 13, 25, 26, 48, C.wood3); rect(g, x - 12, 26, 24, 46, C.wood4);
  const sky = ['#0c1428', '#0f1a33', '#142446', '#1b2f57'];
  sky.forEach((c, i) => rect(g, x - 11, 27 + i * 11, 22, 11, c));
  for (let i = 0; i < 12; i++) rect(g, x - 11 + Math.floor(rand() * 22), 27 + Math.floor(rand() * 26), 1, 1, '#c9d6ff');
  if (moon) { rect(g, x + 3, 30, 4, 4, '#f3ead0'); rect(g, x + 2, 31, 6, 2, '#f3ead0'); rect(g, x + 4, 31, 1, 1, '#d6cba8'); }
  for (let bx = x - 11; bx < x + 11;) { // skyline
    const bw = 3 + Math.floor(rand() * 4); const bh = 6 + Math.floor(rand() * 14);
    rect(g, bx, 71 - bh, bw, bh, '#070a12');
    for (let wy = 71 - bh + 2; wy < 70; wy += 3) if (rand() < 0.5) rect(g, bx + 1, wy, 1, 1, rand() < 0.7 ? C.amber : '#7cc7ff');
    bx += bw;
  }
  rect(g, x - 1, 26, 2, 46, C.wood4); rect(g, x - 12, 48, 24, 2, C.wood4);
  rect(g, x - 14, 72, 28, 2, C.cream2); rect(g, x - 14, 74, 28, 1, C.cream4);
}

export function drawPlant(g, x) {
  const leaves = ['#23502c', '#2f6b3a', '#3f8a4a'];
  [[0, 92, 2], [-5, 96, 1], [5, 95, 1], [-8, 101, 0], [8, 100, 0], [-3, 99, 2], [3, 103, 1], [0, 105, 0]].forEach(([dx, y, c]) => {
    rect(g, x + dx - 3, y, 6, 4, leaves[c]); rect(g, x + dx - 2, y - 1, 4, 1, leaves[c]);
    rect(g, x + dx - 1, y + 1, 2, 1, leaves[Math.min(2, c + 1)]);
  });
  rect(g, x - 6, 112, 12, 2, '#a85d3a'); rect(g, x - 5, 114, 10, 12, '#8a4b2f');
  rect(g, x - 5, 114, 2, 12, '#a85d3a'); rect(g, x + 3, 114, 2, 12, '#6b3822');
}

// Bronze boxer statuette (Muhammad Ali, raised right glove) on a wooden plinth with a brass plate.
function drawAliStatue(g, x) {
  const B = { lo: '#5a3a1c', mid: '#9a6532', hi: '#c98d4a', glint: '#f0c27a' };
  dither(g, x - 16, 52, 32, 50, C.light, (px, py) => 0.16 - Math.hypot(px - x, (py - 78) * 0.8) / 22 * 0.16); // spotlight
  // plinth + plate
  rect(g, x - 10, 102, 20, 3, C.wood4); rect(g, x - 9, 105, 18, 19, C.wood); rect(g, x - 9, 105, 2, 19, C.wood2);
  rect(g, x + 7, 105, 2, 19, C.wood3); rect(g, x - 10, 124, 20, 3, C.wood5);
  rect(g, x - 7, 110, 14, 7, C.goldLo); rect(g, x - 6, 111, 12, 5, C.gold);
  text(g, 'ALI', x - 5, 111, C.plaqueInk);
  // figure
  rect(g, x - 5, 100, 4, 2, B.lo); rect(g, x + 1, 100, 4, 2, B.lo); // feet
  rect(g, x - 4, 92, 3, 8, B.mid); rect(g, x + 1, 92, 3, 8, B.mid); rect(g, x - 4, 92, 1, 8, B.hi); // legs
  rect(g, x - 5, 87, 10, 5, B.lo); rect(g, x - 5, 87, 10, 1, B.hi); // trunks + waistband
  rect(g, x - 5, 77, 10, 10, B.mid); rect(g, x - 5, 77, 2, 10, B.hi); rect(g, x - 1, 80, 1, 5, B.lo); // torso
  rect(g, x - 1, 75, 2, 2, B.mid); // neck
  rect(g, x - 3, 68, 6, 7, B.mid); rect(g, x - 3, 68, 6, 2, B.lo); rect(g, x - 3, 70, 1, 4, B.hi); // head
  rect(g, x - 7, 78, 2, 6, B.mid); rect(g, x - 8, 84, 4, 4, B.hi); rect(g, x - 8, 87, 4, 1, B.lo); // left arm, glove down
  rect(g, x + 5, 74, 2, 5, B.mid); rect(g, x + 6, 67, 2, 7, B.mid); // raised right arm
  rect(g, x + 5, 62, 5, 5, B.mid); rect(g, x + 5, 62, 2, 2, B.glint); rect(g, x + 5, 66, 5, 1, B.lo); // glove up
  rect(g, x - 2, 71, 1, 1, B.glint); rect(g, x - 4, 79, 1, 2, B.glint);
}

function drawBench(g, x) {
  rect(g, x - 18, 114, 36, 3, C.wood4); rect(g, x - 18, 117, 36, 1, C.wood3);
  [-16, 13].forEach((dx) => rect(g, x + dx, 118, 3, 8, '#2a2f36'));
  // wall sconce above
  rect(g, x - 1, 46, 2, 6, C.brass); rect(g, x - 3, 44, 6, 2, C.goldHi);
  dither(g, x - 12, 30, 24, 26, C.light, (px, py) => 0.32 - Math.hypot(px - x, (py - 44) * 1.4) / 30);
}

function drawStanchions(g, fx) {
  const posts = [fx - 38, fx + 38];
  for (let x = posts[0] + 1; x < posts[1]; x++) {
    const t = (x - posts[0]) / (posts[1] - posts[0]);
    const y = 104 + Math.round(Math.sin(t * Math.PI) * 5);
    rect(g, x, y, 1, 2, C.velvet); rect(g, x, y, 1, 1, C.velvetHi);
  }
  posts.forEach((x) => {
    rect(g, x - 1, 103, 2, 21, C.brass); rect(g, x - 1, 103, 1, 21, C.goldHi);
    rect(g, x - 2, 101, 4, 3, C.goldHi); rect(g, x - 3, 124, 6, 2, C.goldLo);
  });
}

// ---------- frames ----------
function drawLamp(g, fx) {
  rect(g, fx - 1, 16, 2, 2, C.brass);
  rect(g, fx - 8, 17, 16, 2, C.goldLo); rect(g, fx - 8, 17, 16, 1, C.goldHi);
  dither(g, fx - 48, 19, 96, RAIL_Y - 19, C.light, (x, y) => {
    const dy = y - 19; const spread = 8 + dy * 0.55;
    return (0.36 - dy / 260) * Math.max(0, 1 - Math.abs(x - fx) / spread);
  });
  // pool of light on the floor
  dither(g, fx - 34, FLOOR_Y + 2, 68, 14, C.light, (x, y) => 0.13 - Math.hypot((x - fx) / 34, (y - FLOOR_Y - 8) / 7) * 0.13);
}

function drawFrame(g, fx) {
  const x = fx - FRAME.w / 2; const y = FRAME.top;
  rect(g, x + 2, y + 3, FRAME.w, FRAME.h, 'rgba(0,0,0,.45)'); // drop shadow
  rect(g, x, y, FRAME.w, FRAME.h, C.goldDk);
  rect(g, x + 1, y + 1, FRAME.w - 2, FRAME.h - 2, C.gold);
  rect(g, x + 1, y + 1, FRAME.w - 2, 1, C.goldHi); rect(g, x + 1, y + 1, 1, FRAME.h - 2, C.goldHi);
  rect(g, x + 1, y + FRAME.h - 2, FRAME.w - 2, 1, C.goldLo); rect(g, x + FRAME.w - 2, y + 1, 1, FRAME.h - 2, C.goldLo);
  for (let k = 4; k < FRAME.w - 4; k += 4) rect(g, x + k, y + 2, 2, 1, C.goldLo); // carved beads
  for (let k = 4; k < FRAME.w - 4; k += 4) rect(g, x + k, y + FRAME.h - 3, 2, 1, C.goldHi);
  rect(g, x + 3, y + 3, FRAME.w - 6, FRAME.h - 6, C.goldDk);
  [[x, y], [x + FRAME.w - 5, y], [x, y + FRAME.h - 5], [x + FRAME.w - 5, y + FRAME.h - 5]].forEach(([cx, cy]) => {
    rect(g, cx + 1, cy + 2, 3, 1, C.goldOrn); rect(g, cx + 2, cy + 1, 1, 3, C.goldOrn);
  });
  rect(g, x + FRAME.border, y + FRAME.border, FRAME.w - 2 * FRAME.border, FRAME.h - 2 * FRAME.border, C.mat);
  rect(g, x + FRAME.border, y + FRAME.border, FRAME.w - 2 * FRAME.border, 1, '#bfb49a');
  rect(g, x + FRAME.border + FRAME.mat, y + FRAME.border + FRAME.mat, PIC.w, PIC.h, '#20262e');
}

function drawPlaque(g, fx, title, badge) {
  const lines = wrap(title, PLAQUE_CHARS);
  const all = badge ? [...lines, badge.toUpperCase()] : lines;
  const w = Math.max(...all.map(textWidth)) + 7;
  const h = all.length * 6 + 4;
  const x = fx - Math.floor(w / 2);
  rect(g, x + 1, PLAQUE_Y + 1, w, h, 'rgba(0,0,0,.5)');
  rect(g, x, PLAQUE_Y, w, h, C.plaqueEdge); rect(g, x + 1, PLAQUE_Y + 1, w - 2, h - 2, C.plaque);
  rect(g, x + 1, PLAQUE_Y + 1, w - 2, 1, '#efe2bd');
  all.forEach((l, i) => {
    const isBadge = badge && i === all.length - 1;
    text(g, l, fx - Math.floor(textWidth(l) / 2), PLAQUE_Y + 3 + i * 6, isBadge ? C.goat : C.plaqueInk);
  });
  return { x, y: PLAQUE_Y, w, h };
}

// Downsample a photo into the frame, then posterise it with an ordered dither for a pixel-art look.
export function drawPhoto(g, fx, img, focus) {
  const px = fx - PIC.w / 2; const py = FRAME.top + FRAME.border + FRAME.mat;
  const tmp = canvas(PIC.w, PIC.h);
  const t = tmp.getContext('2d');
  t.imageSmoothingQuality = 'high';
  const scale = Math.max(PIC.w / img.naturalWidth, PIC.h / img.naturalHeight);
  const sw = PIC.w / scale; const sh = PIC.h / scale;
  const sx = (img.naturalWidth - sw) * focus.x; const sy = (img.naturalHeight - sh) * focus.y;
  t.drawImage(img, sx, sy, sw, sh, 0, 0, PIC.w, PIC.h);
  try {
    const data = t.getImageData(0, 0, PIC.w, PIC.h);
    const L = 8;
    for (let i = 0; i < data.data.length; i += 4) {
      const p = i / 4; const d = bayer(p % PIC.w, Math.floor(p / PIC.w)) - 0.5;
      for (let ch = 0; ch < 3; ch++) {
        const v = data.data[i + ch] / 255 * (L - 1) + d * 0.6;
        data.data[i + ch] = Math.round(Math.min(L - 1, Math.max(0, Math.round(v)))) / (L - 1) * 255;
      }
    }
    t.putImageData(data, 0, 0);
  } catch { /* tainted canvas (e.g. file://): keep the smooth downsample */ }
  g.drawImage(tmp, px, py);
  // varnish glint in the top-left corner
  rect(g, px + 1, py + 1, 4, 1, 'rgba(255,244,214,.55)'); rect(g, px + 1, py + 2, 1, 2, 'rgba(255,244,214,.55)');
}

// Build the static room. Returns the canvas and per-frame geometry for the dynamic layer.
export function buildRoom(exhibits) {
  const W = worldWidth(exhibits.length);
  const room = canvas(W, H);
  const g = room.getContext('2d');
  const rand = rng(1859);
  drawCeiling(g, W);
  drawWallpaper(g, W, rand);
  drawWainscot(g, W, rand);
  drawFloor(g, W, rand);

  drawDoor(g, 12, 'OFF-DESK\nMUSEUM', C.amber);
  drawPlant(g, 104);

  const statues = [];
  const props = [(x) => { drawWindow(g, x, rand, true); }, (x) => { drawAliStatue(g, x); statues.push(x); }, (x) => { drawWindow(g, x, rand, false); drawPlant(g, x); }, (x) => drawBench(g, x)];
  const frames = exhibits.map((ex, i) => {
    const fx = frameX(i);
    if (i < exhibits.length - 1) props[i % props.length](fx + SPACING / 2);
    drawLamp(g, fx);
    drawFrame(g, fx);
    const plaque = drawPlaque(g, fx, ex.plaque, ex.badge);
    drawStanchions(g, fx);
    return { x: fx, plaque };
  });
  return { room, g, frames, statues, width: W };
}

// ---------- dynamic layer ----------
export function drawHighlight(g, fx, plaque, t, animate) {
  const x = fx - FRAME.w / 2 - 2; const y = FRAME.top - 2;
  g.fillStyle = C.amber;
  g.fillRect(x, y, FRAME.w + 4, 1); g.fillRect(x, y + FRAME.h + 3, FRAME.w + 4, 1);
  g.fillRect(x, y, 1, FRAME.h + 4); g.fillRect(x + FRAME.w + 3, y, 1, FRAME.h + 4);
  g.fillRect(plaque.x - 1, plaque.y - 1, plaque.w + 2, 1); g.fillRect(plaque.x - 1, plaque.y + plaque.h, plaque.w + 2, 1);
  const on = !animate || Math.floor(t * 3) % 2 === 0;
  if (on) [[x - 2, y - 2], [x + FRAME.w + 3, y - 2], [x - 2, y + FRAME.h + 3], [x + FRAME.w + 3, y + FRAME.h + 3]].forEach(([sx, sy]) => {
    g.fillStyle = C.goldOrn; g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3);
  });
}

export function drawDust(g, fx, t) {
  g.fillStyle = C.dust;
  for (let k = 0; k < 4; k++) {
    const life = (t * 0.12 + k / 4) % 1;
    const y = 22 + life * 66;
    const x = fx + Math.sin(t * 0.7 + k * 2.1) * (10 + life * 30) + (k - 1.5) * 6;
    if (Math.sin(t * 5 + k) > -0.3) g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

export function drawBubble(g, x, y, label) {
  const w = textWidth(label) + 6;
  rect(g, x, y, w, 9, C.ink); rect(g, x + 1, y + 1, w - 2, 7, '#f4f1ea');
  rect(g, x - 1, y + 6, 2, 2, C.ink); rect(g, x, y + 6, 1, 1, '#f4f1ea');
  text(g, label, x + 3, y + 2, C.ink);
}

export function drawName(g, cx, y, label) {
  const w = textWidth(label);
  const x = cx - Math.floor(w / 2);
  rect(g, x - 2, y - 1, w + 4, 7, 'rgba(11,13,16,.75)');
  text(g, label, x, y, C.amber);
}

export function drawShadow(g, cx, lift) {
  const w = Math.max(6, 14 - Math.round(lift / 3));
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(cx - Math.floor(w / 2), FEET_Y, w, 1);
  g.fillRect(cx - Math.floor(w / 2) + 2, FEET_Y + 1, w - 4, 1);
}
