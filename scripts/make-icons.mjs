/**
 * Draws the app icon (dark-blue graph paper with a yellow right triangle)
 * as PNG files and an SVG favicon in public/icons. No dependencies: the PNG
 * encoder uses Node's built-in zlib. Run: node scripts/make-icons.mjs
 */
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const INK = [0x16, 0x23, 0x3f];
const GRID = [0x24, 0x35, 0x5c];
const YELLOW = [0xff, 0xd8, 0x4d];

// Geometry on a 512 × 512 canvas, inside the safe zone of maskable icons.
const TRI = [[140, 140], [140, 372], [372, 372]];
const MARK = 44; // size of the right-angle square
const GRID_STEP = 64;

function inTriangle(x, y) {
  const [a, b, c] = TRI;
  const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const d1 = s(a, b), d2 = s(b, c), d3 = s(c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

/** Right-angle mark: an L-shaped line of width 8 near the right-angle corner. */
function inMark(x, y) {
  const [cx, cy] = TRI[1], w = 8;
  const onVertical = Math.abs(x - (cx + MARK)) <= w / 2 && y >= cy - MARK - w / 2 && y <= cy;
  const onHorizontal = Math.abs(y - (cy - MARK)) <= w / 2 && x >= cx && x <= cx + MARK + w / 2;
  return onVertical || onHorizontal;
}

function colourAt(x, y) {
  if (inTriangle(x, y)) return inMark(x, y) ? INK : YELLOW;
  const gx = x % GRID_STEP, gy = y % GRID_STEP;
  return gx < 2 || gy < 2 ? GRID : INK;
}

function render(size) {
  const k = 512 / size, ss = 4;
  const rows = [];
  for (let py = 0; py < size; py++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0];
      for (let i = 0; i < ss; i++) for (let j = 0; j < ss; j++) {
        const c = colourAt((px + (i + 0.5) / ss) * k, (py + (j + 0.5) / ss) * k);
        sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2];
      }
      for (let ch = 0; ch < 3; ch++) row[1 + px * 3 + ch] = Math.round(sum[ch] / (ss * ss));
    }
    rows.push(row);
  }
  return png(size, Buffer.concat(rows));
}

function png(size, raw) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const size of [192, 512, 180]) {
  const name = size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`;
  writeFileSync(`public/icons/${name}`, render(size));
}

const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
const lines = [];
for (let p = 0; p < 512; p += GRID_STEP) lines.push(`M${p} 0V512M0 ${p}H512`);
writeFileSync('public/icons/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="${hex(INK)}"/>
<path d="${lines.join('')}" stroke="${hex(GRID)}" stroke-width="4"/>
<polygon points="${TRI.map((p) => p.join(',')).join(' ')}" fill="${hex(YELLOW)}"/>
<path d="M${TRI[1][0] + MARK} ${TRI[1][1]}V${TRI[1][1] - MARK}H${TRI[1][0]}" fill="none" stroke="${hex(INK)}" stroke-width="8"/>
</svg>
`);
console.log('Icons written to public/icons');
