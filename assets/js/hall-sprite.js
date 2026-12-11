// The avatar: an original 16×32 pixel trader (headset, navy suit, amber tie), facing right.
import { canvas } from './hall-art.js?v=20261211d';

const PALETTE = {
  k: '#0b0d10', g: '#3a424d', h: '#2a1d14', H: '#4a3322', s: '#d9a37e', S: '#b07d5c', e: '#0b0d10',
  r: '#8a4f3a', m: '#ffb547', w: '#eef1f5', n: '#22304a', N: '#34486b', d: '#172033', t: '#ffb547',
  T: '#c9851f', p: '#1f2a3d', q: '#141b27', b: '#07090c',
  // spacesuit
  W: '#eef1f5', G: '#c3c9d2', V: '#1c2a3d', v: '#7cc7ff', o: '#3a424d', a: '#ffb547',
};

const HEAD = [
  '....kkkkkkkk....',
  '...kgggggggggk..',
  '..kghhhhhhhhhgk.',
  '..kghHHhhhhhhgk.',
  '.kgghhhhhhhhhhk.',
  '.kgghhhhssssshk.',
  '.kggshhsssssssk.',
  '.kggssssesssesk.',
  '.kggssssesssesk.',
  '.kgmsssssssssSk.',
  '..kgmmmssrrsSk..',
  '...kkkssssssk...',
  '.....kkssskk....',
];
const BLINK = { 7: '.kggssssssssssk.', 8: '.kggsssskssskSk.' };

const BODY = [
  '....kNwwtwwNk...',
  '...knNnwtwnNnk..',
  '..knnNnntTnnNnk.',
  '..knnnnntTnnnnk.',
  '.kdnnnnntTnnnndk',
  '.kdnnnnntTnnnndk',
  '.kdnnnnnTnnnnndk',
  '.kdnnnnnnnnnnndk',
  '.ksdnnnnnnnnndsk',
  '.kSkdddddddddkSk',
  '...kkppppppkk...',
];

const LEGS_IDLE = [
  '....kpppppppk...',
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '....kbbbkbbbk...',
  '....kkkkkkkkk...',
  '................',
];

const LEGS_STRIDE = [
  '....kpppppppk...',
  '...kqqk.kppk....',
  '...kqqk..kppk...',
  '..kqqk...kppk...',
  '..kqqk....kppk..',
  '.kqqk.....kppk..',
  'kbbbk.....kbbbk.',
  'kkkkk.....kkkkk.',
  '................',
];
// The other stride: same shape, legs swap shades so the cycle reads as alternating steps.
const LEGS_STRIDE_B = LEGS_STRIDE.map((row) => row.replace(/[qp]/g, (c) => (c === 'q' ? 'p' : 'q')));

function paint(rows) {
  const c = canvas(16, rows.length);
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = PALETTE[ch];
    g.fillRect(x, y, 1, 1);
  }));
  return c;
}

function flip(src) {
  const c = canvas(src.width, src.height);
  const g = c.getContext('2d');
  g.translate(src.width, 0);
  g.scale(-1, 1);
  g.drawImage(src, 0, 0);
  return c;
}

const head = (blink) => HEAD.map((row, i) => (blink && BLINK[i]) || row);
const build = (legs, blink = false) => paint([...head(blink), ...BODY, ...legs]);

const SUIT_HEAD = [
  '....kkkkkkkk....',
  '...kWWWWWWWWk...',
  '..kWWWWWWWWWWk..',
  '.kWWWVVVVVVVWWk.',
  '.kWWVVvvVVVVVWk.',
  '.kWWVvVVVsssVWk.',
  '.kWWVVVVssesVWk.',
  '.kWWVVVVssssVWk.',
  '.kWWWVVVVVVVWWk.',
  '.kGWWWWWWWWWWGk.',
  '..kGWWWWWWWWGk..',
  '...kkGGGGGGkk...',
  '....kGGGGGGGk...',
];
const SUIT_BODY = [
  '....kWWaaWWWk...',
  '...kWWWaaWWWWk..',
  '..kWWWWaaWWWWWk.',
  '..kWWGWaaWGWWWk.',
  '.kGWWWWaaWWWWWGk',
  '.kGWWWWaaWWWWWGk',
  '.kGWWWWWWWWWWWGk',
  '.kGWWooooooWWWGk',
  '.koGWWWWWWWWWGok',
  '.kokGGGGGGGGGkok',
  '...kkWWWWWWkk...',
];
const suitLegs = (legs) => legs.map((row) => row.replace(/[pqb]/g, (c) => ({ p: 'W', q: 'G', b: 'o' })[c]));
const buildSuit = (legs) => paint([...SUIT_HEAD, ...SUIT_BODY, ...suitLegs(legs)]);

// Frames: 0 idle, 1 stride A, 2 passing, 3 stride B, 4 blink (the suit has no blink: visor).
export function makeSprites() {
  const right = [build(LEGS_IDLE), build(LEGS_STRIDE), build(LEGS_IDLE), build(LEGS_STRIDE_B), build(LEGS_IDLE, true)];
  const suit = [buildSuit(LEGS_IDLE), buildSuit(LEGS_STRIDE), buildSuit(LEGS_IDLE), buildSuit(LEGS_STRIDE_B), buildSuit(LEGS_IDLE)];
  return {
    right, left: right.map(flip), suitRight: suit, suitLeft: suit.map(flip),
    width: 16, height: HEAD.length + BODY.length + LEGS_IDLE.length,
  };
}
