// Sprites de frente (pixel art, fondo transparente) de cada waifu para la página web.
// Uso: node tools/sprites_web.mjs  -> web/img/<id>.png (32x32) y web/img/sprites.json (data URIs)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { inflateSync, deflateSync } from "node:zlib";

const ROOT = new URL("../", import.meta.url);
const TEX = new URL("resource_packs/waifus_rp/textures/entity/waifus/", ROOT);
const OUT = new URL("web/img/", ROOT);
mkdirSync(OUT, { recursive: true });

function readPng(url) {
  const buf = readFileSync(url);
  let pos = 8, w = 0, h = 0, type = 6;
  const idat = [];
  let plte = null, trns = null;
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), kind = buf.toString("ascii", pos + 4, pos + 8), data = buf.subarray(pos + 8, pos + 8 + len);
    if (kind === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; }
    else if (kind === "IDAT") idat.push(data);
    else if (kind === "PLTE") plte = data;
    else if (kind === "tRNS") trns = data;
    pos += 12 + len;
  }
  const bpp = type === 6 ? 4 : type === 3 ? 1 : 3, raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x], a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y > 0 ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp] : 0;
      let p = v;
      if (f === 1) p = v + a; else if (f === 2) p = v + b; else if (f === 3) p = v + ((a + b) >> 1);
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      out[y * stride + x] = p & 255;
    }
  }
  if (type === 3) return (x, y) => { const i = out[y * stride + x]; return [plte[i * 3], plte[i * 3 + 1], plte[i * 3 + 2], trns && i < trns.length ? trns[i] : 255]; };
  return (x, y) => { const o = y * stride + x * bpp; return [out[o], out[o + 1], out[o + 2], bpp === 4 ? out[o + 3] : 255]; };
}

const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function encode(w, h, px) {
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y][x].forEach((v, i) => (raw[y * (w * 4 + 1) + 1 + x * 4 + i] = v));
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const SLIM = ["raiden", "furina", "arlecchino", "citlali", "columbina", "ganyu", "hu_tao", "mavuika", "mona", "mualani", "power", "sandrone", "varesa", "yae_miko", "zero_two"];
const IDS = ["megumin", "raiden", "furina", "arlecchino", "citlali", "columbina", "ganyu", "hu_tao", "kurumi", "mavuika", "mona", "mualani", "power", "rias", "sandrone", "varesa", "yae_miko", "zero_two"];
const json = {};
for (const id of IDS) {
  const t = readPng(new URL(`${id}.png`, TEX));
  const aw = SLIM.includes(id) ? 3 : 4;
  const W = 16, H = 32, px = Array.from({ length: H }, () => Array.from({ length: W }, () => [0, 0, 0, 0]));
  const blit = (sx, sy, w, h, dx, dy) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = t(sx + x, sy + y); if (c[3] > 0) px[dy + y][dx + x] = c; } };
  // capa base y luego la capa exterior (pelo, chaqueta, mangas)
  for (const o of [0, 1]) {
    blit(o ? 40 : 8, 8, 8, 8, 4, 0); // cabeza
    blit(20, o ? 36 : 20, 8, 12, 4, 8); // cuerpo
    blit(44, o ? 36 : 20, aw, 12, 4 - aw, 8); // brazo derecho (a la izquierda en pantalla)
    blit(o ? 52 : 36, 52, aw, 12, 12, 8); // brazo izquierdo
    blit(4, o ? 36 : 20, 4, 12, 4, 20); // pierna derecha
    blit(o ? 4 : 20, 52, 4, 12, 8, 20); // pierna izquierda
  }
  const file = encode(W, H, px);
  writeFileSync(new URL(`${id}.png`, OUT), file);
  json[id] = "data:image/png;base64," + file.toString("base64");
}
writeFileSync(new URL("sprites.json", OUT), JSON.stringify(json));
console.log("sprites:", Object.keys(json).length, "bytes:", JSON.stringify(json).length);
