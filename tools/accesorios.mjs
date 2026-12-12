// Accesorios 3D pegados al modelo (en vez de partículas que se quedan atrás):
//   Rias: alas de demonio (al volar) · Sandrone: llave de cuerda · Citlali: Itzpapa
//   Columbina: palomas · Hu Tao: fantasmitas · Mona: estrellas · Varesa: máscara (en Pasión)
//   Zero Two: cuernos y alas de Strelizia (en Modo Franxx)
// Cada waifu con accesorios tiene una segunda geometría con los mismos huesos base del cuerpo
// (root, waist, body, head), así sus animaciones también mueven los accesorios.
// Uso: node tools/accesorios.mjs   (después: node tools/generar_waifus.mjs)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { png } from "./png.mjs";

const RP = new URL("../resource_packs/waifus_rp/", import.meta.url);
const PART = new URL("textures/particle/waifu/", RP);
const SIZE = 128;

// ---------------------------------------------------------------------------
// Lector mínimo de PNG RGBA/RGB de 8 bits (con los 5 filtros)
// ---------------------------------------------------------------------------
function readPng(url) {
  const buf = readFileSync(url);
  let pos = 8;
  let w = 0, h = 0, type = 6;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const kind = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (kind === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      type = data[9];
    } else if (kind === "IDAT") idat.push(data);
    pos += 12 + len;
  }
  const bpp = type === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? out[y * stride + x - bpp] : 0;
      const b = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp] : 0;
      let p = v;
      if (f === 1) p = v + a;
      else if (f === 2) p = v + b;
      else if (f === 3) p = v + ((a + b) >> 1);
      else if (f === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      }
      out[y * stride + x] = p & 255;
    }
  }
  return { w, h, px: (x, y) => {
    const o = y * stride + x * bpp;
    return [out[o], out[o + 1], out[o + 2], bpp === 4 ? out[o + 3] : 255];
  } };
}

const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
};

// ---------------------------------------------------------------------------
// Atlas de texturas por waifu
// ---------------------------------------------------------------------------
class Atlas {
  constructor() {
    this.buf = Array.from({ length: SIZE }, () => Array(SIZE).fill([0, 0, 0, 0]));
    this.x = 0;
    this.y = 0;
    this.row = 0;
    this.regions = {};
  }
  place(name, w, h, fn) {
    if (this.x + w > SIZE - 2) {
      this.x = 0;
      this.y += this.row + 1;
      this.row = 0;
    }
    const r = { u: this.x, v: this.y, w, h };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.buf[r.v + y][r.u + x] = fn(x, y);
    this.x += w + 1;
    this.row = Math.max(this.row, h);
    this.regions[name] = r;
    return r;
  }
  image(name, file) {
    const img = readPng(new URL(`${file}.png`, PART));
    return this.place(name, img.w, img.h, (x, y) => img.px(x, y));
  }
  color(name, c) {
    return this.place(name, 4, 4, () => hex(c));
  }
  save(file) {
    png(file, SIZE, (x, y) => this.buf[y][x]);
  }
}

// ---------------------------------------------------------------------------
// Constructor de geometría
// ---------------------------------------------------------------------------
const NONE = { uv: [SIZE - 1, SIZE - 1], uv_size: [1, 1] }; // píxel transparente

/** Plano vertical de frente (XY) con una imagen en las dos caras. */
function planeXY(origin, w, h, r, mirror = false) {
  const f = { uv: [r.u, r.v], uv_size: [r.w, r.h] };
  const back = mirror ? { uv: [r.u + r.w, r.v], uv_size: [-r.w, r.h] } : f;
  return { origin, size: [w, h, 0], uv: { north: f, south: back, east: NONE, west: NONE, up: NONE, down: NONE } };
}
/** Plano vertical de lado (ZY). */
function planeZY(origin, w, h, r) {
  const f = { uv: [r.u, r.v], uv_size: [r.w, r.h] };
  return { origin, size: [0, h, w], uv: { north: NONE, south: NONE, east: f, west: f, up: NONE, down: NONE } };
}
/** Dos planos cruzados (se ven desde cualquier lado) centrados en c. */
function sprite(c, s, r) {
  return [planeXY([c[0] - s / 2, c[1] - s / 2, c[2]], s, s, r), planeZY([c[0], c[1] - s / 2, c[2] - s / 2], s, s, r)];
}
/** Cubo de un solo color. */
function block(origin, size, r, opt = {}) {
  const f = { uv: [r.u, r.v], uv_size: [Math.min(4, r.w), Math.min(4, r.h)] };
  const c = { origin, size, uv: { north: f, south: f, east: f, west: f, up: f, down: f } };
  if (opt.rotation) Object.assign(c, { rotation: opt.rotation, pivot: opt.pivot });
  return c;
}

const BASE = [
  { name: "root", pivot: [0, 0, 0] },
  { name: "waist", parent: "root", pivot: [0, 12, 0] },
  { name: "body", parent: "waist", pivot: [0, 24, 0] },
  { name: "head", parent: "body", pivot: [0, 24, 0] },
];

/** @type {Record<string, any>} */
const anims = {};
const controllers = {};

function build(id, make) {
  const atlas = new Atlas();
  atlas.buf[SIZE - 1][SIZE - 1] = [0, 0, 0, 0];
  const { bones, anim, visibility } = make(atlas);
  mkdirSync(new URL("models/entity/", RP), { recursive: true });
  writeFileSync(
    new URL(`models/entity/acc_${id}.geo.json`, RP),
    JSON.stringify({
      format_version: "1.16.0",
      "minecraft:geometry": [
        {
          description: {
            identifier: `geometry.waifus.acc_${id}`,
            texture_width: SIZE,
            texture_height: SIZE,
            visible_bounds_width: 4,
            visible_bounds_height: 4,
            visible_bounds_offset: [0, 1.5, 0],
          },
          bones: [...BASE.map((b) => ({ ...b })), ...bones],
        },
      ],
    }, null, 1),
  );
  atlas.save(new URL(`textures/entity/waifus/acc_${id}.png`, RP));
  anims[`animation.waifus.acc_${id}`] = { loop: true, bones: anim };
  const ctrl = {
    geometry: "Geometry.acc",
    materials: [{ "*": "Material.default" }],
    textures: ["Texture.acc"],
  };
  if (visibility) ctrl.part_visibility = [{ "*": true }, ...Object.entries(visibility).map(([b, q]) => ({ [b]: q }))];
  controllers[`controller.render.waifus.acc_${id}`] = ctrl;
}

const T = "q.life_time";

// Rias: alas de murciélago en la espalda, aletean al volar.
build("rias", (a) => {
  const L = a.image("izq", "ala_demonio_izq");
  const R = a.image("der", "ala_demonio_der");
  return {
    bones: [
      { name: "ala_izq", parent: "body", pivot: [1, 22, 2.3], cubes: [planeXY([1, 10, 2.3], 16, 16, L)] },
      { name: "ala_der", parent: "body", pivot: [-1, 22, 2.3], cubes: [planeXY([-17, 10, 2.3], 16, 16, R)] },
    ],
    anim: {
      ala_izq: { rotation: [0, `-25.0 - math.sin(${T} * 420.0) * 30.0`, `math.sin(${T} * 420.0) * 8.0`] },
      ala_der: { rotation: [0, `25.0 + math.sin(${T} * 420.0) * 30.0`, `-math.sin(${T} * 420.0) * 8.0`] },
    },
    visibility: { ala_izq: "q.property('waifus:buff')", ala_der: "q.property('waifus:buff')" },
  };
});

// Sandrone: llave de cuerda dorada que gira en la espalda.
build("sandrone", (a) => {
  const key = a.image("llave", "llave_cuerda");
  const gold = a.color("oro", "#d9a520");
  return {
    bones: [
      {
        name: "llave", parent: "body", pivot: [0, 19, 5.5],
        cubes: [block([-0.6, 18.4, 2], [1.2, 1.2, 3.6], gold), planeXY([-4, 15, 5.6], 8, 8, key)],
      },
    ],
    anim: { llave: { rotation: [0, 0, `${T} * 120.0`] } },
  };
});

// Citlali: Itzpapa flota sobre su hombro izquierdo (en Fuego de Ópalo vuela al enemigo: partícula).
build("citlali", (a) => {
  const it = a.image("itzpapa", "itzpapa");
  return {
    bones: [{ name: "itzpapa", parent: "body", pivot: [8, 30, 0], cubes: sprite([8, 30, 0], 7, it) }],
    anim: { itzpapa: { position: [0, `math.sin(${T} * 160.0) * 0.8`, 0], rotation: [0, `math.sin(${T} * 60.0) * 25.0`, 0] } },
    visibility: { itzpapa: "!q.property('waifus:buff')" },
  };
});

// Columbina: dos palomas blancas dando vueltas sobre ella.
build("columbina", (a) => {
  const dove = a.image("paloma", "paloma");
  return {
    bones: [
      { name: "palomas", parent: "root", pivot: [0, 32, 0] },
      { name: "paloma1", parent: "palomas", pivot: [13, 33, 0], cubes: sprite([13, 33, 0], 7, dove) },
      { name: "paloma2", parent: "palomas", pivot: [-13, 31, 0], cubes: sprite([-13, 31, 0], 7, dove) },
    ],
    anim: {
      palomas: { rotation: [0, `${T} * 80.0`, 0] },
      paloma1: { position: [0, `math.sin(${T} * 200.0) * 1.2`, 0] },
      paloma2: { position: [0, `math.cos(${T} * 200.0) * 1.2`, 0] },
    },
  };
});

// Hu Tao: dos fantasmitas Boo Tao dando vueltas.
build("hu_tao", (a) => {
  const ghost = a.image("boo", "fantasma");
  return {
    bones: [
      { name: "boos", parent: "root", pivot: [0, 26, 0] },
      { name: "boo1", parent: "boos", pivot: [12, 27, 0], cubes: sprite([12, 27, 0], 7, ghost) },
      { name: "boo2", parent: "boos", pivot: [-12, 25, 0], cubes: sprite([-12, 25, 0], 7, ghost) },
    ],
    anim: {
      boos: { rotation: [0, `-${T} * 70.0`, 0] },
      boo1: { position: [0, `math.sin(${T} * 150.0) * 1.5`, 0] },
      boo2: { position: [0, `math.sin(${T} * 150.0 + 90.0) * 1.5`, 0] },
    },
  };
});

// Mona: anillo de estrellas astrales girando sobre su cabeza.
build("mona", (a) => {
  const star = a.image("estrella", "estrella_astral");
  const cubes = [];
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    cubes.push(...sprite([Math.cos(ang) * 6, 37 + (i % 2) * 1.2, Math.sin(ang) * 6], 3, star));
  }
  return {
    bones: [{ name: "estrellas", parent: "head", pivot: [0, 37, 0], cubes }],
    anim: { estrellas: { rotation: [0, `${T} * 45.0`, 0] } },
  };
});

// Varesa: máscara del Héroe Enmascarado en la cara (solo en Pasión Ardiente).
build("varesa", (a) => {
  const mask = a.image("mascara", "mascara_heroe");
  return {
    bones: [{ name: "mascara", parent: "head", pivot: [0, 28, -4.6], cubes: [planeXY([-5, 25.5, -4.65], 10, 6, mask)] }],
    anim: { mascara: { rotation: [0, 0, `math.sin(${T} * 90.0) * 2.0`] } },
    visibility: { mascara: "q.property('waifus:buff')" },
  };
});

// Zero Two: cuernos rojos y alas de plumas de Strelizia (en Modo Franxx).
build("zero_two", (a) => {
  const red = a.color("rojo", "#d8263a");
  const tip = a.color("punta", "#ff8a9a");
  const feather = a.image("pluma", "pluma");
  const wing = (side) => {
    const cubes = [];
    for (let i = 0; i < 4; i++) {
      const x = side > 0 ? 1 + i * 3.2 : -1 - i * 3.2 - 5;
      cubes.push({ ...planeXY([x, 14 + i * 1.5 - i * i * 0.4, 2.4], 5, 12, feather), rotation: [0, 0, side * (-10 - i * 12)], pivot: [side > 0 ? x : x + 5, 20, 2.4] });
    }
    return cubes;
  };
  return {
    bones: [
      {
        name: "cuernos", parent: "head", pivot: [0, 32, -1],
        cubes: [
          block([-3.4, 32, -1.6], [1.4, 2.4, 1.4], red, { rotation: [-15, 0, 15], pivot: [-2.7, 32, -0.9] }),
          block([-3.6, 34.2, -1.8], [1, 1.6, 1], tip, { rotation: [-15, 0, 15], pivot: [-2.7, 32, -0.9] }),
          block([2, 32, -1.6], [1.4, 2.4, 1.4], red, { rotation: [-15, 0, -15], pivot: [2.7, 32, -0.9] }),
          block([2.6, 34.2, -1.8], [1, 1.6, 1], tip, { rotation: [-15, 0, -15], pivot: [2.7, 32, -0.9] }),
        ],
      },
      { name: "alas_izq", parent: "body", pivot: [1, 21, 2.4], cubes: wing(1) },
      { name: "alas_der", parent: "body", pivot: [-1, 21, 2.4], cubes: wing(-1) },
    ],
    anim: {
      alas_izq: { rotation: [0, `-20.0 - math.sin(${T} * 150.0) * 10.0`, 0] },
      alas_der: { rotation: [0, `20.0 + math.sin(${T} * 150.0) * 10.0`, 0] },
    },
    visibility: {
      cuernos: "q.property('waifus:buff')",
      alas_izq: "q.property('waifus:buff')",
      alas_der: "q.property('waifus:buff')",
    },
  };
});

mkdirSync(new URL("animations/", RP), { recursive: true });
writeFileSync(new URL("animations/accesorios.animation.json", RP), JSON.stringify({ format_version: "1.8.0", animations: anims }, null, 2));
mkdirSync(new URL("render_controllers/", RP), { recursive: true });
writeFileSync(
  new URL("render_controllers/waifus_acc.render_controllers.json", RP),
  JSON.stringify({ format_version: "1.8.0", render_controllers: controllers }, null, 2),
);
writeFileSync(new URL("../tools/accesorios_ids.txt", import.meta.url), JSON.stringify(Object.keys(anims).map((k) => k.replace("animation.waifus.acc_", ""))));
console.log("accesorios listos:", Object.keys(anims).length);
