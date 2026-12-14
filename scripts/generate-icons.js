import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const SIZES = [
  { name: "icon-192.png", size: 192 },
  { name: "icon-512.png", size: 512 },
  { name: "icon-maskable-512.png", size: 512, maskable: true },
];

const BG = [12, 11, 10];
const GOLD = [239, 173, 54];

function makePNG(size, maskable = false) {
  const W = size;
  const H = size;
  const radius = maskable ? 0 : size * 0.22;
  const cx = W / 2;

  const rgba = Buffer.alloc(W * H * 4);

  const inCorner = (x, y, rx, ry, r) =>
    Math.hypot(x - rx, y - ry) > r;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let bg = BG;
      let alpha = 255;

      if (!maskable) {

        const r = radius;
        if (
          (x < r && y < r && inCorner(x, y, r, r, r)) ||
          (x > W - r && y < r && inCorner(x, W - r, r, r)) ||
          (x < r && y > H - r && inCorner(x, y, r, H - r, r)) ||
          (x > W - r && y > H - r && inCorner(x, W - r, r, H - r, r))
        ) {
          alpha = 0;
        }
      }

      const cellW = size * 0.07;
      const startX = cx - cellW * 4.5;
      const startY = cx - cellW * 7;
      const gx = Math.floor((x - startX) / cellW);
      const gy = Math.floor((y - startY) / cellW);
      if (gx >= 0 && gx < 9 && gy >= 0 && gy < 14 && D_MASK[gy][gx]) {
        bg = GOLD;
      }

      const idx = (y * W + x) * 4;
      rgba[idx] = bg[0];
      rgba[idx + 1] = bg[1];
      rgba[idx + 2] = bg[2];
      rgba[idx + 3] = alpha;
    }
  }

  return encodePNG(W, H, rgba);
}

const D_MASK = [
  [1, 1, 1, 1, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 0, 0, 0, 0],
  [1, 1, 0, 0, 0, 1, 1, 0, 0],
  [1, 1, 0, 0, 0, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 1, 1, 0, 0],
  [1, 1, 1, 1, 1, 0, 0, 0, 0],
  [1, 1, 1, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
];

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = path.join(import.meta.dirname, "..", "public", "icons");
fs.mkdirSync(outDir, { recursive: true });

for (const { name, size, maskable } of SIZES) {
  const png = makePNG(size, !!maskable);
  fs.writeFileSync(path.join(outDir, name), png);
  console.log(`✓ ${name} (${size}x${size}${maskable ? " maskable" : ""})`);
}
