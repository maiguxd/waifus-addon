// Genera los modelos 3D propios (geometría + textura + animaciones):
//   - Autómata de Sandrone  -> geometry.waifus.automata
//   - Moto de Mavuika       -> geometry.waifus.moto
//   - Sharky de Mualani     -> geometry.waifus.sharky
// Inspirados en los originales (no copiados). La textura se pinta por código: cada cara de cada
// cubo tiene su propio recuadro en la textura (UV por cara), con color, ruido y borde.
// Uso: node tools/modelos_3d.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { png } from "./png.mjs";

const RP = new URL("../resource_packs/waifus_rp/", import.meta.url);
const K = 2; // píxeles de textura por unidad del modelo
const SIZE = 256;

// ---------------------------------------------------------------------------
// Utilidades de color y textura
// ---------------------------------------------------------------------------
/** @returns {[number,number,number,number]} */
function hex(h, a = 255) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
}
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const shade = (c, f) => [clamp(c[0] * f), clamp(c[1] * f), clamp(c[2] * f), c[3]];
const mix = (a, b, t) => [clamp(a[0] + (b[0] - a[0]) * t), clamp(a[1] + (b[1] - a[1]) * t), clamp(a[2] + (b[2] - a[2]) * t), 255];
const CLEAR = [0, 0, 0, 0];

function rand(x, y, s) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

class Atlas {
  constructor() {
    this.buf = Array.from({ length: SIZE }, () => Array(SIZE).fill(CLEAR));
    this.x = 0;
    this.y = 0;
    this.row = 0;
    this.seed = 1;
  }
  /** @param {number} w @param {number} h @param {(x:number,y:number,w:number,h:number)=>number[]} fn */
  paint(w, h, fn) {
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    if (this.x + w > SIZE) {
      this.x = 0;
      this.y += this.row + 1;
      this.row = 0;
    }
    if (this.y + h > SIZE) throw new Error("La textura se llenó");
    const r = { u: this.x, v: this.y, w, h };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.buf[r.v + y][r.u + x] = fn(x, y, w, h) ?? CLEAR;
    this.x += w + 1;
    this.row = Math.max(this.row, h);
    return r;
  }
  save(file) {
    png(file, SIZE, (x, y) => this.buf[y][x]);
  }
}

/**
 * Estilo base de una cara: color con un poco de ruido y borde más oscuro.
 * `draw(x, y, w, h)` puede devolver un color para pintar encima (o undefined).
 */
function face(base, draw, { noise = 0.06, border = 0.78 } = {}) {
  const c = typeof base === "string" ? hex(base) : base;
  return (atlas) => (x, y, w, h) => {
    const d = draw?.(x, y, w, h);
    if (d === CLEAR) return CLEAR;
    let col = d ?? c;
    const n = 1 + (rand(x, y, atlas.seed) - 0.5) * 2 * noise;
    col = shade(col, n);
    if (border && (x === 0 || y === 0 || x === w - 1 || y === h - 1) && d === undefined) col = shade(col, border);
    return col;
  };
}

// ---------------------------------------------------------------------------
// Constructor de geometría
// ---------------------------------------------------------------------------
class Model {
  constructor(id) {
    this.id = id;
    this.atlas = new Atlas();
    /** @type {any[]} */
    this.bones = [];
  }
  bone(name, pivot, parent) {
    const b = { name, pivot, cubes: [] };
    if (parent) b.parent = parent;
    this.bones.push(b);
    return b;
  }
  /**
   * @param {any} bone
   * @param {number[]} origin @param {number[]} size
   * @param {any} faces  color, face() o { all, sides, north, south, east, west, up, down }
   * @param {{ rotation?: number[], pivot?: number[], inflate?: number, skip?: string[] }} [opt]
   */
  cube(bone, origin, size, faces, opt = {}) {
    const spec = typeof faces === "string" || typeof faces === "function" ? { all: faces } : faces;
    const [sx, sy, sz] = size;
    const dims = { north: [sx, sy], south: [sx, sy], east: [sz, sy], west: [sz, sy], up: [sx, sz], down: [sx, sz] };
    const uv = {};
    for (const f of Object.keys(dims)) {
      let fs = spec[f] ?? (["north", "south", "east", "west"].includes(f) ? spec.sides : undefined) ?? spec.all;
      if (fs === "none" || opt.skip?.includes(f)) {
        uv[f] = { uv: [SIZE - 2, SIZE - 2], uv_size: [1, 1] }; // píxel transparente
        continue;
      }
      if (typeof fs === "string") fs = face(fs);
      this.atlas.seed++;
      const [fw, fh] = dims[f];
      const r = this.atlas.paint(fw * K, fh * K, fs(this.atlas));
      uv[f] = { uv: [r.u, r.v], uv_size: [r.w, r.h] };
    }
    const c = { origin, size, uv };
    if (opt.rotation) {
      c.rotation = opt.rotation;
      c.pivot = opt.pivot ?? [origin[0] + sx / 2, origin[1] + sy / 2, origin[2] + sz / 2];
    }
    if (opt.inflate) c.inflate = opt.inflate;
    bone.cubes.push(c);
    return c;
  }
  /** Cubo y su reflejo en X (para piezas a los dos lados). */
  pair(bone, origin, size, faces, opt = {}) {
    this.cube(bone, origin, size, faces, opt);
    const o2 = [-(origin[0] + size[0]), origin[1], origin[2]];
    const opt2 = { ...opt };
    if (opt.rotation) opt2.rotation = [opt.rotation[0], -opt.rotation[1], -opt.rotation[2]];
    if (opt.pivot) opt2.pivot = [-opt.pivot[0], opt.pivot[1], opt.pivot[2]];
    this.cube(bone, o2, size, faces, opt2);
  }
  save(bounds) {
    const geo = {
      format_version: "1.16.0",
      "minecraft:geometry": [
        {
          description: {
            identifier: `geometry.waifus.${this.id}`,
            texture_width: SIZE,
            texture_height: SIZE,
            visible_bounds_width: bounds[0],
            visible_bounds_height: bounds[1],
            visible_bounds_offset: [0, bounds[1] / 2, 0],
          },
          bones: this.bones,
        },
      ],
    };
    mkdirSync(new URL("models/entity/", RP), { recursive: true });
    mkdirSync(new URL("textures/entity/waifus/", RP), { recursive: true });
    writeFileSync(new URL(`models/entity/${this.id}.geo.json`, RP), JSON.stringify(geo, null, 1));
    this.atlas.save(new URL(`textures/entity/waifus/${this.id}.png`, RP));
  }
}

function animations(file, anims) {
  mkdirSync(new URL("animations/", RP), { recursive: true });
  writeFileSync(new URL(`animations/${file}.animation.json`, RP), JSON.stringify({ format_version: "1.8.0", animations: anims }, null, 2));
}

// Píxel transparente en la esquina para las caras ocultas.
function reserveClear(m) {
  m.atlas.buf[SIZE - 2][SIZE - 2] = CLEAR;
}

// ===========================================================================
// SHARKY (Mualani): tiburón regordete y tierno, lomo plano como tabla de surf.
// Frente hacia -Z. El lomo queda a 8 unidades (medio bloque).
// ===========================================================================
function sharky() {
  const m = new Model("sharky");
  const BLUE = hex("#2F86D6"), DEEP = hex("#1C4E9E"), TURQ = hex("#55DDE0"), WHITE = hex("#F4F7FA");
  const PINK = hex("#FF8FB1"), MOUTH = hex("#7A1530"), EYE = hex("#141A2E"), ORANGE = hex("#FF9A3C");

  // Costado: azul arriba, panza blanca abajo con borde ondulado. front = lado de la cabeza en la textura.
  const flank = (front, gills) =>
    face(BLUE, (x, y, w, h) => {
      const fx = front === "left" ? x : w - 1 - x; // 0 = punta delantera
      const line = h * 0.55 + Math.sin(fx * 0.6) * 0.8;
      if (y > line) return WHITE;
      if (y > line - 1.2) return TURQ;
      if (gills && fx >= 2 && fx <= 8 && fx % 3 === 2 && y > h * 0.2 && y < line - 2) return DEEP;
      return undefined;
    });
  // Costado de la cabeza con ojo grande y cachete.
  const headSide = (front) =>
    face(BLUE, (x, y, w, h) => {
      const fx = front === "left" ? x : w - 1 - x;
      const line = h * 0.6;
      const ex = fx - w * 0.38, ey = y - h * 0.32;
      if (Math.hypot(ex, ey) < 2.6) return Math.hypot(ex + 0.8, ey + 0.8) < 0.9 ? hex("#FFFFFF") : EYE;
      if (Math.hypot(fx - w * 0.18, y - h * 0.62) < 1.6) return PINK;
      if (y > line) return WHITE;
      return undefined;
    });
  const top = face(BLUE, (x, y, w) => {
    const d = Math.abs(x - (w - 1) / 2);
    if (d < 2) return TURQ;
    if (d >= 3 && d < 4) return WHITE;
    if (d >= w / 2 - 2) return DEEP;
    return undefined;
  });
  const fin = face(DEEP, (x, y) => (y < 1 ? TURQ : undefined));
  const belly = face(WHITE);

  m.bone("sharky", [0, 0, 0]);
  const body = m.bone("sharky_cuerpo", [0, 4, 0], "sharky");
  m.cube(body, [-6.5, 0.5, -9], [13, 7.5, 17], { up: top, down: belly, west: flank("left", true), east: flank("right", true), south: face(BLUE), north: face(BLUE) });
  // Cabeza redondeada.
  m.cube(body, [-5.5, 1.5, -14], [11, 6.5, 5], {
    up: face(BLUE, (x, y, w) => (Math.abs(x - (w - 1) / 2) < 2 ? TURQ : undefined)),
    down: belly,
    west: headSide("left"),
    east: headSide("right"),
    north: face(BLUE, (x, y, w, h) => {
      // Sonrisa con dientes (parte de arriba de la boca).
      if (y >= h - 3) return (x + 1) % 3 === 0 && y === h - 3 ? WHITE : y === h - 1 ? MOUTH : WHITE;
      if (y > h * 0.55) return WHITE;
      return undefined;
    }),
    south: face(BLUE),
  });
  m.cube(body, [-4.5, 2.5, -15.5], [9, 5, 1.5], {
    all: face(BLUE),
    north: face(BLUE, (x, y, w, h) => {
      if (y > h * 0.55) return WHITE;
      if (y === 2 && (x === 4 || x === w - 5)) return DEEP; // fosas nasales
      return undefined;
    }),
    down: belly,
  });
  // Lunar naranja de Mualani en la frente.
  m.cube(body, [-1.5, 7.9, -12.5], [3, 0.3, 3], { all: face(ORANGE, (x, y, w, h) => (Math.hypot(x - w / 2 + 0.5, y - h / 2 + 0.5) > w / 2 ? CLEAR : undefined), { border: 0 }) });

  // Mandíbula (se abre para morder).
  const jaw = m.bone("sharky_mandibula", [0, 1.8, -10], "sharky_cuerpo");
  m.cube(jaw, [-5, 0.3, -14.5], [10, 1.5, 5], {
    all: belly,
    up: face(MOUTH, (x, y, w, h) => (y < 2 && x % 3 !== 0 ? WHITE : undefined)),
    north: face(WHITE, (x, y) => (y === 0 && x % 3 === 1 ? MOUTH : undefined)),
  });

  // Aletas laterales.
  m.pair(body, [5.5, 1.5, -6], [5, 1.2, 4], { all: fin, down: belly }, { rotation: [0, 0, -25], pivot: [6, 2.5, -4] });

  // Aleta dorsal (detrás de donde se para Mualani).
  const dorsal = m.bone("sharky_aleta", [0, 8, 6], "sharky_cuerpo");
  m.cube(dorsal, [-0.75, 8, 3.5], [1.5, 2.5, 6], { all: fin });
  m.cube(dorsal, [-0.75, 10.5, 5], [1.5, 2, 4.5], { all: fin });
  m.cube(dorsal, [-0.75, 12.5, 6.5], [1.5, 1.5, 3], { all: fin });
  m.cube(dorsal, [-0.75, 14, 8], [1.5, 1, 1.5], { all: fin });

  // Cola que colea.
  const tail = m.bone("sharky_cola", [0, 4.5, 8], "sharky_cuerpo");
  m.cube(tail, [-4.5, 2, 8], [9, 5.5, 4], { up: top, down: belly, west: flank("left"), east: flank("right"), all: face(BLUE) });
  m.cube(tail, [-2.75, 2.8, 12], [5.5, 4, 4], { up: face(BLUE), down: belly, west: flank("left"), east: flank("right"), all: face(BLUE) });
  m.cube(tail, [-1.25, 3.3, 16], [2.5, 3, 2], { all: face(BLUE), down: belly });
  m.cube(tail, [-0.75, 4.5, 17], [1.5, 3.5, 3], { all: fin });
  m.cube(tail, [-0.75, 8, 18], [1.5, 2.5, 2.5], { all: fin });
  m.cube(tail, [-0.75, 10.5, 19], [1.5, 2, 2], { all: fin });
  m.cube(tail, [-0.75, 1.5, 17.5], [1.5, 3, 2.5], { all: fin });
  m.cube(tail, [-0.75, 0.5, 18.5], [1.5, 1.5, 2], { all: fin });

  reserveClear(m);
  m.save([3, 2]);

  animations("sharky", {
    "animation.waifus.sharky.nadar": {
      loop: true,
      animation_length: 1.2,
      bones: {
        sharky_cola: { rotation: { "0.0": [0, -18, 0], "0.6": [0, 18, 0], "1.2": [0, -18, 0] } },
        sharky_aleta: { rotation: { "0.0": [0, -4, 0], "0.6": [0, 4, 0], "1.2": [0, -4, 0] } },
        sharky_cuerpo: { rotation: { "0.0": [0, 3, -2], "0.6": [0, -3, 2], "1.2": [0, 3, -2] } },
        sharky: { position: { "0.0": [0, 0, 0], "0.3": [0, 0.6, 0], "0.6": [0, 0, 0], "0.9": [0, 0.6, 0], "1.2": [0, 0, 0] } },
      },
    },
    "animation.waifus.sharky.morder": {
      loop: false,
      animation_length: 0.6,
      bones: { sharky_mandibula: { rotation: { "0.0": [0, 0, 0], "0.2": [35, 0, 0], "0.35": [0, 0, 0], "0.45": [20, 0, 0], "0.6": [0, 0, 0] } } },
    },
  });
}

// ===========================================================================
// MOTO DE MAVUIKA: deportiva negra con llamas, ruedas de fuego y cresta ardiente.
// Frente hacia -Z. El asiento queda a 13 unidades.
// ===========================================================================
function moto() {
  const m = new Model("moto");
  const BLACK = hex("#1C1B21"), GRAPH = hex("#33313B"), CRIMSON = hex("#B3241B"), ORANGE = hex("#FF7A1A");
  const GOLD = hex("#E8B33A"), YELLOW = hex("#FFD54A"), METAL = hex("#8E909C"), TIRE = hex("#141317"), WHITE = hex("#FFF6D8");

  // Llamas que suben desde abajo (para los costados del tanque y la carrocería).
  const flames = (dir) =>
    face(BLACK, (x, y, w, h) => {
      const fx = dir === "left" ? x : w - 1 - x; // 0 = frente
      const lick = h * (0.35 + 0.3 * Math.abs(Math.sin(fx * 0.55))) * (1 - fx / (w * 1.3));
      const fromBottom = h - 1 - y;
      if (fromBottom < lick * 0.45) return YELLOW;
      if (fromBottom < lick * 0.75) return ORANGE;
      if (fromBottom < lick) return CRIMSON;
      if (y === 1) return GOLD;
      return undefined;
    });
  const goldStripe = face(BLACK, (x, y, w) => (Math.abs(x - (w - 1) / 2) < 1.5 ? GOLD : undefined));
  const fins = face(METAL, (x, y) => (y % 3 === 0 ? GRAPH : undefined));
  const leather = face(CRIMSON, (x, y, w, h) => (x === 2 || x === w - 3 || y === 2 || y === h - 3 ? shade(CRIMSON, 0.7) : undefined));
  const exhaustTip = face(ORANGE, (x, y, w, h) => mix(YELLOW, CRIMSON, y / h), { border: 0 });

  const root = m.bone("moto", [0, 0, 0]);
  // Motor y bloque.
  m.cube(root, [-2.5, 4, -6], [5, 5, 9], { all: fins, up: face(GRAPH) });
  m.cube(root, [-3.5, 6, -5], [7, 2, 3], face(GOLD));
  // Tanque con llamas.
  m.cube(root, [-3, 9, -10], [6, 4.5, 8], { west: flames("left"), east: flames("right"), up: goldStripe, all: face(BLACK) });
  m.cube(root, [-0.75, 13.5, -7], [1.5, 0.5, 1.5], face(GOLD));
  // Asiento de cuero carmesí con respaldo.
  m.cube(root, [-2.75, 10, -2], [5.5, 3, 9], { up: leather, all: face(BLACK) });
  m.cube(root, [-2.75, 13, 5], [5.5, 1.5, 2], face(CRIMSON));
  // Guardabarros trasero y calavera (luz trasera).
  m.cube(root, [-2.5, 10, 7], [5, 2, 7], { west: flames("left"), east: flames("right"), up: goldStripe, all: face(BLACK) });
  m.cube(root, [-1.5, 10.5, 14], [3, 1, 0.5], face("#FF2E2E", undefined, { border: 0 }));
  // Basculante hasta la rueda trasera.
  m.pair(root, [2.2, 4.5, 2], [1, 1.5, 8], face(GRAPH));
  // Escapes dorados con fuego.
  m.pair(root, [2.9, 3.8, -2], [1.6, 1.6, 13], face(GOLD));
  m.pair(root, [2.8, 3.7, 11], [1.8, 1.8, 2.5], exhaustTip);
  // Estribos.
  m.pair(root, [3, 4.5, -1.5], [2, 0.8, 1.5], face(METAL));
  // Horquilla delantera inclinada.
  m.pair(root, [3, 5, -11.5], [1, 11, 1], face(METAL), { rotation: [-20, 0, 0], pivot: [3.5, 5, -11] });
  // Faro y carenado.
  m.cube(root, [-2.5, 11, -14], [5, 4.5, 4], {
    all: face(BLACK),
    north: face(BLACK, (x, y, w, h) => {
      const d = Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2);
      if (d < 2.2) return WHITE;
      if (d < 3.4) return YELLOW;
      if (d < 4.3) return ORANGE;
      return undefined;
    }),
    up: goldStripe,
  }, { rotation: [-20, 0, 0], pivot: [0, 11, -12] });
  // Cresta de fuego (como una melena encendida).
  m.cube(root, [-1, 15, -14], [2, 3, 2], face(ORANGE, (x, y, w, h) => mix(YELLOW, ORANGE, y / h)), { rotation: [-35, 0, 0], pivot: [0, 15, -13] });
  m.cube(root, [-0.75, 17, -13.2], [1.5, 2.5, 1.5], face(YELLOW), { rotation: [-55, 0, 0], pivot: [0, 17, -12.5] });
  m.pair(root, [1, 14.6, -13.5], [1, 2, 1.5], face(ORANGE), { rotation: [-40, 0, 15], pivot: [1.5, 15, -13] });
  // Manubrio con puños carmesí.
  m.cube(root, [-5.5, 15.4, -8.5], [11, 1, 1], face(BLACK));
  m.pair(root, [5.5, 15.3, -8.6], [1.8, 1.2, 1.2], face(CRIMSON));
  // Guardabarros delantero.
  m.cube(root, [-1.8, 10.3, -14], [3.6, 1, 5], { up: goldStripe, all: face(CRIMSON) });

  // Ruedas: neumático octogonal + disco de fuego con rayos dorados.
  const fireDisc = face(TIRE, (x, y, w, h) => {
    const cx = (w - 1) / 2, cy = (h - 1) / 2;
    const r = Math.hypot(x - cx, y - cy) / (w / 2);
    const a = Math.atan2(y - cy, x - cx);
    if (r > 0.98) return CLEAR;
    if (r > 0.86) return undefined; // borde del neumático
    if (r > 0.62) return mix(YELLOW, CRIMSON, (r - 0.62) / 0.24);
    if (r < 0.18) return GOLD;
    if (Math.abs(Math.sin(a * 2.5)) < 0.22) return GOLD;
    return CLEAR;
  }, { border: 0 });
  for (const [name, cz] of [["moto_rueda_del", -11], ["moto_rueda_tras", 10]]) {
    const wb = m.bone(name, [0, 5, cz], "moto");
    m.cube(wb, [-1.25, 0, cz - 2], [2.5, 10, 4], face(TIRE));
    m.cube(wb, [-1.25, 3, cz - 5], [2.5, 4, 10], face(TIRE));
    m.cube(wb, [-1.25, 1.5, cz - 3.5], [2.5, 7, 7], face(TIRE));
    m.cube(wb, [-1.4, 0.2, cz - 4.8], [2.8, 9.6, 9.6], { west: fireDisc, east: fireDisc, all: "none" });
  }

  reserveClear(m);
  m.save([3, 2]);

  animations("moto", {
    "animation.waifus.moto.ruedas": {
      loop: true,
      animation_length: 0.5,
      bones: {
        moto_rueda_del: { rotation: { "0.0": [0, 0, 0], "0.25": [-180, 0, 0], "0.5": [-360, 0, 0] } },
        moto_rueda_tras: { rotation: { "0.0": [0, 0, 0], "0.25": [-180, 0, 0], "0.5": [-360, 0, 0] } },
        moto: { position: { "0.0": [0, 0, 0], "0.25": [0, 0.15, 0], "0.5": [0, 0, 0] } },
      },
    },
  });
}

// ===========================================================================
// AUTÓMATA DE SANDRONE: muñeco-soldado de cuerda con máscara de porcelana,
// falda de muñeca, cañón láser en el brazo derecho y llave de cuerda en la espalda.
// ===========================================================================
function automata() {
  const m = new Model("automata");
  const IVORY = hex("#EDE3CF"), CREAM = hex("#CDBE9F"), BRASS = hex("#C8952E"), BRASSD = hex("#7E561C");
  const IRON = hex("#2E3138"), IRONL = hex("#4A4F5A"), ROSE = hex("#C95B6E"), RED = hex("#FF3B3B"), GLOW = hex("#FFD6D6");

  const brassTrim = (base) => face(base, (x, y, w, h) => (x < 2 || y < 2 || x >= w - 2 || y >= h - 2 ? BRASS : undefined), { border: 0.7 });
  const rivets = (base) => face(base, (x, y, w, h) => ((x === 2 || x === w - 3) && y % 4 === 2 ? BRASS : undefined));
  const gearFace = (base) =>
    face(base, (x, y, w, h) => {
      const cx = (w - 1) / 2, cy = (h - 1) / 2;
      const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
      const R = Math.min(w, h) / 2 - 0.5;
      if (r < R * 0.3) return BRASSD;
      if (r < R * 0.8 || (r < R && Math.cos(a * 8) > 0.2)) return BRASS;
      return undefined;
    });
  // Pecho: marco dorado y ventana redonda con un engranaje rojo brillante.
  const chest = face(IVORY, (x, y, w, h) => {
    const cx = (w - 1) / 2, cy = h * 0.45;
    const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
    if (r < 3.2) return r < 1.2 ? GLOW : Math.cos(a * 6) > 0 ? RED : hex("#A31B2A");
    if (r < 4.4) return BRASS;
    if (x < 2 || x >= w - 2 || y < 2) return BRASS;
    if (y > h - 4 && x % 4 === 1) return BRASS; // botones
    if (Math.abs(x - cx) < 0.6 && y > cy + 4.4) return BRASSD;
    return undefined;
  });
  // Espalda con placa de la cerradura.
  const back = face(IVORY, (x, y, w, h) => {
    const cx = (w - 1) / 2, cy = h * 0.4;
    if (Math.abs(x - cx) < 4 && Math.abs(y - cy) < 4) return Math.hypot(x - cx, y - cy) < 1.5 ? IRON : BRASS;
    if (x < 2 || x >= w - 2) return BRASS;
    return undefined;
  });
  // Máscara de porcelana: ojos huecos con brillo rojo, cachetes rosas y líneas de marioneta en la boca.
  const mask = face(IVORY, (x, y, w, h) => {
    for (const ex of [w * 0.3, w * 0.7 - 1]) {
      const d = Math.hypot(x - ex, y - h * 0.42);
      if (d < 1.2) return RED;
      if (d < 2.6) return IRON;
      if (d < 3.1 && y < h * 0.42) return BRASSD; // ceja/borde
    }
    for (const cx of [w * 0.2, w * 0.8 - 1]) if (Math.hypot(x - cx, y - h * 0.66) < 1.4) return ROSE;
    const mx0 = w * 0.38, mx1 = w * 0.62 - 1;
    if (y === Math.round(h * 0.72) && x >= mx0 && x <= mx1) return BRASSD;
    if ((Math.abs(x - mx0) < 0.6 || Math.abs(x - mx1) < 0.6) && y > h * 0.72 && y < h - 1) return BRASSD;
    if (y < 2) return BRASS;
    return undefined;
  }, { border: 0.85 });
  const muzzle = face(BRASS, (x, y, w, h) => {
    const r = Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2);
    if (r < 1.4) return GLOW;
    if (r < 2.6) return RED;
    if (r < 3.2) return IRON;
    return undefined;
  });
  // Lóbulo de la llave con agujero.
  const keyLobe = face(BRASS, (x, y, w, h) => (Math.hypot(x - (w - 1) / 2, y - (h - 1) / 2) < Math.min(w, h) * 0.22 ? CLEAR : undefined), { border: 0.6 });

  m.bone("root", [0, 0, 0]);
  // Piernas.
  for (const [name, sgn] of [["leftLeg", 1], ["rightLeg", -1]]) {
    const leg = m.bone(name, [3 * sgn, 13, 0], "root");
    const X = (x, sx) => (sgn > 0 ? x : -(x + sx));
    m.cube(leg, [X(1.5, 3), 11, -1.5], [3, 3, 3], { all: gearFace(BRASSD), up: face(BRASSD), down: face(BRASSD) });
    m.cube(leg, [X(1, 4), 7, -2], [4, 5, 4], rivets(IRON));
    m.cube(leg, [X(0.5, 5), 5.5, -2.5], [5, 2, 5], { all: face(BRASS), north: gearFace(BRASS) });
    m.cube(leg, [X(0.75, 4.5), 1.5, -2.25], [4.5, 4, 4.5], brassTrim(IVORY));
    m.cube(leg, [X(0.5, 5), 0, -4], [5, 1.5, 7], face(IRON));
    m.cube(leg, [X(1, 4), 0.2, -5], [4, 1.3, 1], face(BRASS));
  }
  // Cuerpo.
  const body = m.bone("body", [0, 13, 0], "root");
  m.cube(body, [-4.5, 12, -3], [9, 3, 6], face(IRON));
  // Falda de muñeca con borde dorado.
  m.cube(body, [-5.5, 11, -3.5], [11, 4, 7], { all: face(ROSE, (x, y) => (x % 4 === 0 ? shade(ROSE, 0.8) : undefined)), up: face(IRON), down: face(IRON) });
  m.cube(body, [-6, 10, -4], [12, 1.5, 8], { all: face(BRASS), up: face(ROSE), down: face(IRONL) });
  m.cube(body, [-3.5, 15, -2.5], [7, 2, 5], face(BRASSD));
  m.cube(body, [-6, 17, -4], [12, 10, 8], { north: chest, south: back, west: rivets(IVORY), east: rivets(IVORY), up: face(IVORY), down: face(IVORY) });
  m.cube(body, [-4.5, 27, -3.5], [9, 1.5, 7], face(BRASS));
  m.cube(body, [-1.5, 28.2, -1.5], [3, 1.3, 3], face(IRON));
  // Moño rosa en el cuello.
  m.cube(body, [-2.5, 25.5, -4.6], [5, 2, 1], face(ROSE, (x, y, w) => (Math.abs(x - (w - 1) / 2) < 1 ? shade(ROSE, 0.75) : undefined)));

  // Cabeza con sombrero de copa.
  const head = m.bone("head", [0, 29, 0], "body");
  m.cube(head, [-4, 29.5, -4], [8, 8, 8], { north: mask, west: gearFace(IVORY), east: gearFace(IVORY), south: face(IVORY), up: face(IVORY), down: face(CREAM) });
  m.cube(head, [-4.5, 37.5, -4.5], [9, 1, 9], face(IRON));
  m.cube(head, [-3, 38.5, -3], [6, 3.5, 6], face(IRON));
  m.cube(head, [-3.05, 38.8, -3.05], [6.1, 1, 6.1], face(ROSE));
  m.cube(head, [2.2, 39.2, -3.3], [1.5, 1.5, 1.5], face(BRASS), { rotation: [0, 45, 0] });

  // Brazos: izquierdo con garra, derecho con cañón láser.
  for (const [name, sgn] of [["leftArm", 1], ["rightArm", -1]]) {
    const arm = m.bone(name, [7.5 * sgn, 25, 0], "body");
    const X = (x, sx) => (sgn > 0 ? x : -(x + sx));
    m.cube(arm, [X(6, 5), 23, -3], [5, 4, 6], { all: face(BRASS), up: gearFace(BRASS) });
    m.cube(arm, [X(6.5, 3.5), 18, -1.75], [3.5, 5, 3.5], face(IRON));
    m.cube(arm, [X(6.25, 4), 16.5, -2], [4, 2, 4], gearFace(BRASSD));
    if (sgn > 0) {
      m.cube(arm, [X(6, 4.5), 10.5, -2.25], [4.5, 6, 4.5], brassTrim(IVORY));
      m.cube(arm, [X(6.25, 4), 8, -2], [4, 2.5, 4], face(IRON));
      m.cube(arm, [X(6.3, 1.2), 6, -1.8], [1.2, 2, 3.6], face(IRONL));
      m.cube(arm, [X(8.8, 1.2), 6, -1.8], [1.2, 2, 3.6], face(IRONL));
    } else {
      m.cube(arm, [X(6, 5), 9.5, -2.75], [5, 7, 5.5], { all: face(IRONL, (x, y, w, h) => (y % 5 === 1 ? BRASS : undefined)) });
      m.cube(arm, [X(6.5, 4), 7, -2.25], [4, 2.5, 4.5], { all: face(BRASS), down: muzzle });
    }
  }

  // Llave de cuerda en la espalda (gira).
  const key = m.bone("llave", [0, 21, 5], "body");
  m.cube(key, [-0.6, 20.4, 4], [1.2, 1.2, 4.5], face(BRASSD));
  m.cube(key, [-5, 18.5, 8.5], [4.5, 5, 1], { north: keyLobe, south: keyLobe, all: face(BRASS) });
  m.cube(key, [0.5, 18.5, 8.5], [4.5, 5, 1], { north: keyLobe, south: keyLobe, all: face(BRASS) });
  m.cube(key, [-1, 19.5, 8.3], [2, 3, 1.4], face(BRASSD));

  reserveClear(m);
  m.save([3, 3]);

  animations("automata", {
    "animation.waifus.automata.reposo": {
      loop: true,
      animation_length: 3,
      bones: {
        llave: { rotation: { "0.0": [0, 0, 0], "1.5": [0, 0, 180], "3.0": [0, 0, 360] } },
        body: { position: { "0.0": [0, 0, 0], "1.5": [0, 0.3, 0], "3.0": [0, 0, 0] } },
        head: { rotation: { "0.0": [0, 0, 0], "0.75": [0, 0, 4], "1.5": [0, 0, 0], "2.25": [0, 0, -4], "3.0": [0, 0, 0] } },
        leftArm: { rotation: { "0.0": [0, 0, -3], "1.5": [0, 0, -6], "3.0": [0, 0, -3] } },
        rightArm: { rotation: { "0.0": [0, 0, 3], "1.5": [0, 0, 6], "3.0": [0, 0, 3] } },
      },
    },
    "animation.waifus.automata.caminar": {
      loop: true,
      animation_length: 1,
      bones: {
        leftLeg: { rotation: { "0.0": [25, 0, 0], "0.5": [-25, 0, 0], "1.0": [25, 0, 0] } },
        rightLeg: { rotation: { "0.0": [-25, 0, 0], "0.5": [25, 0, 0], "1.0": [-25, 0, 0] } },
        leftArm: { rotation: { "0.0": [-20, 0, 0], "0.5": [20, 0, 0], "1.0": [-20, 0, 0] } },
        rightArm: { rotation: { "0.0": [20, 0, 0], "0.5": [-20, 0, 0], "1.0": [20, 0, 0] } },
        body: { position: { "0.0": [0, 0, 0], "0.25": [0, 0.6, 0], "0.5": [0, 0, 0], "0.75": [0, 0.6, 0], "1.0": [0, 0, 0] } },
        llave: { rotation: { "0.0": [0, 0, 0], "1.0": [0, 0, 360] } },
      },
    },
    "animation.waifus.automata.golpe": {
      loop: false,
      animation_length: 0.6,
      bones: {
        rightArm: { rotation: { "0.0": [0, 0, 0], "0.15": [-95, 0, 0], "0.3": [-80, 0, 0], "0.6": [0, 0, 0] } },
        leftArm: { rotation: { "0.0": [0, 0, 0], "0.15": [-30, 0, -10], "0.6": [0, 0, 0] } },
        body: { rotation: { "0.15": [0, -15, 0], "0.3": [0, -10, 0], "0.6": [0, 0, 0] } },
      },
    },
  });
}

sharky();
moto();
automata();
console.log("Modelos listos: automata, moto, sharky");
