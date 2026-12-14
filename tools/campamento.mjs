// Campamento de las waifus: platillos, carpa y parrilla (bloques 3D), partículas y textos.
// Uso: node tools/campamento.mjs
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { png } from "./png.mjs";
import { particle, once, uv, AGE, tint } from "./particulas_lib.mjs";

const ROOT = new URL("../", import.meta.url);
const BP = new URL("behavior_packs/waifus_bp/", ROOT);
const RP = new URL("resource_packs/waifus_rp/", ROOT);

function write(url, data) {
  mkdirSync(new URL(".", url), { recursive: true });
  writeFileSync(url, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
}

// ---------------------------------------------------------------------------
// Pixel art de 16x16: se dibuja con figuras sencillas sobre una cuadrícula.
// ---------------------------------------------------------------------------
function hex(h, a = 255) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
}
const CLEAR = [0, 0, 0, 0];

/** @param {(g: { set: Function, rect: Function, disc: Function, line: Function }) => void} draw */
function sprite(size, draw) {
  const buf = Array.from({ length: size }, () => Array(size).fill(CLEAR));
  const set = (x, y, c) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < size && y < size) buf[y][x] = typeof c === "string" ? hex(c) : c;
  };
  const rect = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  };
  const disc = (cx, cy, rx, ry, c) => {
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) set(x, y, c);
  };
  const line = (x0, y0, x1, y1, c) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) set(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c);
  };
  draw({ set, rect, disc, line });
  return buf;
}

/** Contorno oscuro alrededor de lo pintado (estilo ícono de Minecraft). */
function outline(buf, c = "#2a1508") {
  const n = buf.length;
  const out = buf.map((r) => r.slice());
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (buf[y][x][3]) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => buf[y + dy]?.[x + dx]?.[3]);
      if (near) out[y][x] = hex(c);
    }
  return out;
}

function savePng(url, buf) {
  mkdirSync(new URL(".", url), { recursive: true });
  png(url, buf.length, (x, y) => buf[y][x]);
}

// ---------------------------------------------------------------------------
// Platillos
// ---------------------------------------------------------------------------
const DISHES = {
  carne_asada: {
    es: "Carne Asada", en: "Grilled Steak", nutrition: 8, sat: 0.8,
    draw: (g) => {
      g.disc(8.5, 8.5, 6.5, 5, "#7a3b1c");
      g.disc(8.5, 8.2, 5.6, 4.1, "#9c4f26");
      for (const k of [-3, 0, 3]) g.line(5 + k, 4, 10 + k, 13, "#4a210d");
      g.disc(10.5, 9.5, 1.6, 1.4, "#f2e6d0"); // hueso
      g.set(11, 9, "#ffffff");
    },
  },
  pollo_asado: {
    es: "Pollo Asado", en: "Roasted Chicken", nutrition: 6, sat: 0.7,
    draw: (g) => {
      g.disc(6.5, 7, 5, 4.6, "#c9852e");
      g.disc(6, 6.4, 3.6, 3.2, "#e3a443");
      g.line(9, 9, 13, 13, "#f2e6d0");
      g.line(10, 9, 13, 12, "#f2e6d0");
      g.rect(12, 12, 3, 3, "#ffffff");
      g.set(5, 5, "#f6cf7a");
      g.set(6, 5, "#f6cf7a");
    },
  },
  pescado_asado: {
    es: "Pescado Asado", en: "Grilled Fish", nutrition: 6, sat: 0.7,
    draw: (g) => {
      g.disc(7.5, 8, 6, 3.4, "#b87a3a");
      g.disc(7.5, 7.5, 5, 2.4, "#d69a52");
      g.line(13, 8, 15, 5, "#8a5426");
      g.line(13, 8, 15, 11, "#8a5426");
      g.line(14, 8, 15, 8, "#8a5426");
      for (const k of [4, 7, 10]) g.line(k, 6, k + 1, 10, "#5a3212");
      g.set(3, 7, "#1a1a1a");
      g.rect(1, 13, 14, 1, "#8fd06a"); // limón/hojas
    },
  },
  papas_asadas: {
    es: "Papas Asadas", en: "Baked Potatoes", nutrition: 5, sat: 0.6,
    draw: (g) => {
      g.disc(5.5, 9.5, 4.5, 3.6, "#a8743a");
      g.disc(11, 8, 4, 3.4, "#b98443");
      g.disc(5.5, 8.8, 2.6, 1.6, "#f4dc8c");
      g.disc(11, 7.3, 2.3, 1.4, "#f4dc8c");
      g.rect(5, 8, 2, 1, "#fff3b0");
      g.rect(10, 7, 2, 1, "#fff3b0");
    },
  },
  hamburguesa: {
    es: "Hamburguesa del Campamento", en: "Camp Burger", nutrition: 10, sat: 0.9,
    draw: (g) => {
      g.disc(8, 5, 6.5, 3.4, "#d98c34");
      g.rect(2, 5, 13, 3, "#d98c34");
      for (const [x, y] of [[5, 3], [8, 2], [11, 3], [7, 4]]) g.set(x, y, "#fbe7b0");
      g.rect(1, 8, 15, 1, "#6cc04a");
      g.rect(2, 9, 13, 2, "#5a2b12");
      g.rect(2, 11, 13, 1, "#f2c230");
      g.rect(2, 12, 13, 2, "#c97b2e");
    },
  },
  brocheta: {
    es: "Brocheta Mixta", en: "Mixed Skewer", nutrition: 9, sat: 0.8,
    draw: (g) => {
      g.line(1, 15, 15, 1, "#c9a56a");
      const bits = [["#8b3f1d", 4, 12], ["#e0b35a", 6, 10], ["#4fae3c", 8, 8], ["#8b3f1d", 10, 6], ["#d9452b", 12, 4]];
      for (const [c, x, y] of bits) g.rect(x - 1.5, y - 1.5, 3, 3, c);
    },
  },
};

const ITEMS_TEX = new URL("textures/items/waifu/", RP);
for (const [id, d] of Object.entries(DISHES)) {
  savePng(new URL(`${id}.png`, ITEMS_TEX), outline(sprite(16, d.draw)));
  write(new URL(`items/waifu/${id}.json`, BP), {
    format_version: "1.21.60",
    "minecraft:item": {
      description: { identifier: `waifu:${id}`, menu_category: { category: "items" } },
      components: {
        "minecraft:icon": `waifu_${id}`,
        "minecraft:display_name": { value: `item.waifu.${id}.name` },
        "minecraft:max_stack_size": 64,
        "minecraft:food": { nutrition: d.nutrition, saturation_modifier: d.sat },
        "minecraft:use_modifiers": { use_duration: 1.6, movement_modifier: 0.35 },
        "minecraft:use_animation": "eat",
      },
    },
  });
}

// Íconos de los bloques en el menú (la carpa en 3D es muy grande para el inventario).
// (Los bloques usan su propio modelo; estos íconos son para el libro de recetas y los mensajes.)

// item_texture.json
const itPath = new URL("textures/item_texture.json", RP);
const itJson = JSON.parse(readFileSync(itPath, "utf8"));
for (const id of Object.keys(DISHES)) itJson.texture_data[`waifu_${id}`] = { textures: `textures/items/waifu/${id}` };
write(itPath, itJson);

// ---------------------------------------------------------------------------
// Texturas de los bloques (atlas de 64x64 en cuadros de 16x16)
// ---------------------------------------------------------------------------
function rand(x, y, s) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const shade = (c, f) => [clamp(c[0] * f), clamp(c[1] * f), clamp(c[2] * f), c[3]];

/** Cuadros del atlas: nombre -> [columna, fila] y cómo se pinta cada píxel (x, y de 0 a 15). */
const TILES = {
  lona: [0, 0, (x, y) => (Math.floor(x / 4) % 2 ? hex("#c0392b") : hex("#e04a3a"))],
  lona_borde: [1, 0, (x, y) => (y < 3 ? hex("#f4d03f") : Math.floor(x / 4) % 2 ? hex("#c0392b") : hex("#e04a3a"))],
  interior: [2, 0, () => hex("#3b1a16")],
  madera: [3, 0, (x, y) => shade(hex("#8a5a2b"), (y % 4 === 0 ? 0.8 : 1) * (0.9 + rand(x, y, 3) * 0.2))],
  metal: [0, 1, (x, y) => shade(hex("#3a3d42"), 0.85 + rand(x, y, 5) * 0.25)],
  rejilla: [1, 1, (x, y) => (x % 3 === 0 || y % 4 === 0 ? hex("#9aa0a6") : CLEAR)],
  brasas: [2, 1, (x, y) => {
    const r = rand(x, y, 9);
    return r > 0.75 ? hex("#ffb13b") : r > 0.45 ? hex("#e5531a") : hex("#2b1b14");
  }],
  bandera: [3, 1, () => hex("#f4d03f")],
  saco: [0, 2, (x, y) => (y % 5 === 0 ? hex("#5b3f8c") : hex("#7a57b5"))],
  hierro: [1, 2, (x, y) => shade(hex("#c9cdd2"), 0.85 + rand(x, y, 7) * 0.2)],
  cuerda: [2, 2, (x, y) => ((x + y) % 3 === 0 ? hex("#b8975e") : hex("#d9bd84"))],
  rojo_parrilla: [3, 2, (x, y) => shade(hex("#b3261e"), 0.85 + rand(x, y, 11) * 0.2)],
  almohada: [0, 3, () => hex("#f2efe6")],
};

function atlas(file, names) {
  const buf = Array.from({ length: 64 }, () => Array(64).fill(CLEAR));
  for (const n of names) {
    const [cx, cy, fn] = TILES[n];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) buf[cy * 16 + y][cx * 16 + x] = fn(x, y);
  }
  savePng(new URL(`textures/blocks/waifus/${file}.png`, RP), buf);
}
atlas("campamento", Object.keys(TILES));

// ---------------------------------------------------------------------------
// Geometría de bloques: cada cubo usa un cuadro del atlas en todas sus caras.
// ---------------------------------------------------------------------------
function cube(origin, size, tile, opt = {}) {
  const [cx, cy] = TILES[tile];
  const f = { uv: [cx * 16, cy * 16], uv_size: [16, 16] };
  const faces = {};
  for (const n of ["north", "south", "east", "west", "up", "down"]) faces[n] = { ...f };
  if (opt.faces) Object.assign(faces, opt.faces);
  const c = { origin, size, uv: faces };
  if (opt.rotation) {
    c.rotation = opt.rotation;
    c.pivot = opt.pivot;
  }
  return c;
}

function geo(id, bones) {
  write(new URL(`models/blocks/${id}.geo.json`, RP), {
    format_version: "1.21.0",
    "minecraft:geometry": [
      {
        description: { identifier: `geometry.waifus.${id}`, texture_width: 64, texture_height: 64 },
        bones,
      },
    ],
  });
}

// Carpa: dos paneles de lona a 45° (vértice a 14 de alto), pared trasera escalonada,
// entrada al frente (-Z) con las solapas abiertas, saco de dormir y banderita.
{
  const L = 19.6; // ancho de cada panel (14 * raíz de 2)
  const cubes = [
    cube([-L, 14, -13], [L, 0.6, 26], "lona", { rotation: [0, 0, -45], pivot: [0, 14, 0] }),
    cube([0, 14, -13], [L, 0.6, 26], "lona", { rotation: [0, 0, 45], pivot: [0, 14, 0] }),
    // Vigas y cuerda del vértice
    cube([-0.75, 13.6, -14], [1.5, 1.5, 28], "madera"),
    cube([-0.6, 0, -14], [1.2, 14, 1.2], "madera"),
    cube([-0.6, 0, 12.8], [1.2, 14, 1.2], "madera"),
  ];
  // Pared trasera: escalones que imitan el triángulo.
  for (let k = 0; k < 7; k++) {
    const h = 2;
    const half = 13 - k * 2;
    cubes.push(cube([-half, k * h, 12.4], [half * 2, h, 0.6], "lona"));
  }
  // Solapas de la entrada, abiertas hacia los lados.
  cubes.push(cube([-13, 0, -13.6], [5, 10, 0.5], "lona_borde", { rotation: [0, 30, 0], pivot: [-8, 0, -13.4] }));
  cubes.push(cube([8, 0, -13.6], [5, 10, 0.5], "lona_borde", { rotation: [0, -30, 0], pivot: [8, 0, -13.4] }));
  // Piso oscuro, saco de dormir y almohada
  cubes.push(cube([-12, 0, -12], [24, 0.3, 24], "interior"));
  cubes.push(cube([-5, 0.3, -6], [10, 1.2, 16], "saco"));
  cubes.push(cube([-4, 1.5, 6], [8, 1.5, 3.5], "almohada"));
  // Banderita en la punta
  cubes.push(cube([-0.3, 15, -13.5], [0.6, 6, 0.6], "madera"));
  cubes.push(cube([0.3, 18, -13.5], [4, 3, 0.3], "bandera"));
  // Estacas y cuerdas
  for (const s of [-1, 1]) {
    cubes.push(cube([s * 14 - 0.5, 0, -14.5], [1, 2, 1], "madera"));
    cubes.push(cube([s * 14 - 0.5, 0, 13.5], [1, 2, 1], "madera"));
  }
  geo("carpa", [{ name: "carpa", pivot: [0, 0, 0], cubes }]);
}

// Parrilla: patas, caja de metal roja, brasas, rejilla, repisa de madera y la comida encima.
{
  const cubes = [];
  for (const [x, z] of [[-6, -4], [5, -4], [-6, 3], [5, 3]]) cubes.push(cube([x, 0, z], [1, 8, 1], "hierro"));
  cubes.push(cube([-6, 2, -4], [12, 0.5, 8], "metal")); // repisa baja
  cubes.push(cube([-7, 8, -5], [14, 5, 10], "rojo_parrilla"));
  cubes.push(cube([-6.5, 11.5, -4.5], [13, 1, 9], "brasas"));
  cubes.push(cube([-7, 13, -5], [14, 0.3, 10], "rejilla", { faces: { north: { uv: [16, 16], uv_size: [16, 1] } } }));
  cubes.push(cube([7, 10, -3], [5, 0.6, 6], "madera")); // repisa lateral
  cubes.push(cube([-8.5, 11, -1], [1.5, 1, 2], "hierro")); // asa
  const food = (name) => ({
    name,
    parent: "parrilla",
    pivot: [0, 13.4, 0],
    cubes: [
      {
        origin: [-4, 13.35, -4],
        size: [8, 0.1, 8],
        uv: {
          up: { uv: [0, 0], uv_size: [64, 64], material_instance: name },
          down: { uv: [0, 0], uv_size: [64, 64], material_instance: name },
        },
      },
    ],
  });
  geo("parrilla", [
    { name: "parrilla", pivot: [0, 0, 0], cubes },
    food("carne"),
    food("pollo"),
    food("pescado"),
    food("papas"),
  ]);
}

// terrain_texture.json
const terrain = {
  resource_pack_name: "waifus",
  texture_name: "atlas.terrain",
  padding: 8,
  num_mip_levels: 4,
  texture_data: {
    waifus_campamento: { textures: "textures/blocks/waifus/campamento" },
    waifus_carne_cruda: { textures: "textures/items/beef_raw" },
    waifus_pollo_crudo: { textures: "textures/items/chicken_raw" },
    waifus_pescado_crudo: { textures: "textures/items/fish_raw" },
    waifus_papa_cruda: { textures: "textures/items/potato" },
    waifus_carne_asada: { textures: "textures/items/waifu/carne_asada" },
    waifus_pollo_asado: { textures: "textures/items/waifu/pollo_asado" },
    waifus_pescado_asado: { textures: "textures/items/waifu/pescado_asado" },
    waifus_papas_asadas: { textures: "textures/items/waifu/papas_asadas" },
  },
};
// Se mezcla con lo que ya hay (los muebles de tools/familia.mjs también escriben aquí).
const old = (u) => (existsSync(u) ? JSON.parse(readFileSync(u, "utf8")) : {});
const terrainUrl = new URL("textures/terrain_texture.json", RP);
terrain.texture_data = { ...(old(terrainUrl).texture_data ?? {}), ...terrain.texture_data };
write(terrainUrl, terrain);
const blocksUrl = new URL("blocks.json", RP);
write(blocksUrl, { ...old(blocksUrl), format_version: "1.21.40", "waifus:carpa": { sound: "cloth" }, "waifus:parrilla": { sound: "metal" } });

// ---------------------------------------------------------------------------
// Bloques (behavior pack)
// ---------------------------------------------------------------------------
const mat = (texture) => ({ texture, render_method: "alpha_test" });
const foodMats = (cooked) => ({
  "*": mat("waifus_campamento"),
  carne: mat(cooked ? "waifus_carne_asada" : "waifus_carne_cruda"),
  pollo: mat(cooked ? "waifus_pollo_asado" : "waifus_pollo_crudo"),
  pescado: mat(cooked ? "waifus_pescado_asado" : "waifus_pescado_crudo"),
  papas: mat(cooked ? "waifus_papas_asadas" : "waifus_papa_cruda"),
});

const ROT = { north: 0, east: 270, south: 180, west: 90 };
write(new URL("blocks/carpa.json", BP), {
  format_version: "1.21.90",
  "minecraft:block": {
    description: {
      identifier: "waifus:carpa",
      menu_category: { category: "items" },
      traits: { "minecraft:placement_direction": { enabled_states: ["minecraft:cardinal_direction"], y_rotation_offset: 180 } },
    },
    components: {
      "minecraft:geometry": "geometry.waifus.carpa",
      "minecraft:material_instances": { "*": mat("waifus_campamento") },
      "minecraft:collision_box": { origin: [-8, 0, -8], size: [16, 14, 16] },
      "minecraft:selection_box": { origin: [-8, 0, -8], size: [16, 14, 16] },
      "minecraft:destructible_by_mining": { seconds_to_destroy: 0.8 },
      "minecraft:destructible_by_explosion": { explosion_resistance: 3 },
      "minecraft:flammable": { catch_chance_modifier: 5, destroy_chance_modifier: 10 },
      "minecraft:light_dampening": 0,
      "minecraft:map_color": "#c0392b",
      "minecraft:display_name": "tile.waifus:carpa.name",
      "waifus:carpa": {},
    },
    permutations: Object.entries(ROT).map(([dir, y]) => ({
      condition: `q.block_state('minecraft:cardinal_direction') == '${dir}'`,
      components: { "minecraft:transformation": { rotation: [0, y, 0] } },
    })),
  },
});

write(new URL("blocks/parrilla.json", BP), {
  format_version: "1.21.90",
  "minecraft:block": {
    description: {
      identifier: "waifus:parrilla",
      menu_category: { category: "items" },
      states: {
        "waifus:comida": [0, 1, 2, 3, 4],
        "waifus:listo": [false, true],
        "waifus:progreso": [0, 1, 2, 3, 4, 5],
      },
    },
    components: {
      "minecraft:geometry": {
        identifier: "geometry.waifus.parrilla",
        bone_visibility: {
          carne: "q.block_state('waifus:comida') == 1",
          pollo: "q.block_state('waifus:comida') == 2",
          pescado: "q.block_state('waifus:comida') == 3",
          papas: "q.block_state('waifus:comida') == 4",
        },
      },
      "minecraft:material_instances": foodMats(false),
      "minecraft:collision_box": { origin: [-7, 0, -5], size: [14, 14, 10] },
      "minecraft:selection_box": { origin: [-7, 0, -5], size: [14, 14, 10] },
      "minecraft:destructible_by_mining": { seconds_to_destroy: 1.5 },
      "minecraft:destructible_by_explosion": { explosion_resistance: 6 },
      "minecraft:light_emission": 10,
      "minecraft:light_dampening": 0,
      "minecraft:map_color": "#b3261e",
      "minecraft:display_name": "tile.waifus:parrilla.name",
      "minecraft:tick": { interval_range: [40, 40], looping: true },
      "waifus:parrilla": {},
    },
    permutations: [
      { condition: "q.block_state('waifus:listo')", components: { "minecraft:material_instances": foodMats(true) } },
    ],
  },
});

// ---------------------------------------------------------------------------
// Recetas
// ---------------------------------------------------------------------------
function recipe(id, ingredients, result, unlock) {
  write(new URL(`recipes/${id}.json`, BP), {
    format_version: "1.20.10",
    "minecraft:recipe_shapeless": {
      description: { identifier: `waifus:receta_${id}` },
      tags: ["crafting_table"],
      ingredients: ingredients.map((item) => ({ item })),
      result: { item: result },
      unlock: [{ item: unlock }],
    },
  });
}
recipe("carpa", ["minecraft:red_wool", "minecraft:red_wool", "minecraft:red_wool", "minecraft:stick", "minecraft:stick", "minecraft:string"], "waifus:carpa", "minecraft:red_wool");
recipe("parrilla", ["minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:iron_bars", "minecraft:coal"], "waifus:parrilla", "minecraft:iron_ingot");
recipe("parrilla_carbon_vegetal", ["minecraft:iron_ingot", "minecraft:iron_ingot", "minecraft:iron_bars", "minecraft:charcoal"], "waifus:parrilla", "minecraft:iron_ingot");
recipe("hamburguesa", ["minecraft:bread", "waifu:carne_asada"], "waifu:hamburguesa", "waifu:carne_asada");
recipe("brocheta", ["minecraft:stick", "waifu:carne_asada", "waifu:papas_asadas"], "waifu:brocheta", "waifu:carne_asada");

// ---------------------------------------------------------------------------
// Partículas: Zzz al dormir y el platillo favorito flotando cuando tiene hambre.
// ---------------------------------------------------------------------------
savePng(new URL("textures/particle/waifu/zzz.png", RP), sprite(16, (g) => {
  g.rect(3, 3, 10, 2, "#ffffff");
  g.line(12, 5, 3, 11, "#ffffff");
  g.line(12, 4, 4, 11, "#ffffff");
  g.rect(3, 11, 10, 2, "#ffffff");
}));


particle("zzz", "zzz", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 2 },
  "minecraft:particle_initial_speed": 0.4,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0.15, 0.25, 0] },
  "minecraft:particle_appearance_billboard": { size: [`0.12 + 0.12 * ${AGE}`, `0.12 + 0.12 * ${AGE}`], facing_camera_mode: "rotate_xyz", uv: uv(16) },
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.85, 0.92, 1], "0.7": [1, 0.75, 0.85, 1], "1.0": [1, 1, 1, 0] }),
});
for (const id of Object.keys(DISHES)) {
  particle(`antojo_${id}`, `textures/items/waifu/${id}`, "particles_blend", {
    ...once(1),
    "minecraft:emitter_shape_point": {},
    "minecraft:particle_lifetime_expression": { max_lifetime: 1.6 },
    "minecraft:particle_appearance_billboard": { size: [0.28, 0.28], facing_camera_mode: "rotate_xyz", uv: uv(16) },
  });
}

// ---------------------------------------------------------------------------
// Textos (se agregan a tools/lang_objetos_*.lang sin repetir)
// ---------------------------------------------------------------------------
const NAMES = {
  es: { carpa: "Carpa del Campamento", parrilla: "Parrilla" },
  en: { carpa: "Camp Tent", parrilla: "Grill" },
};
for (const [loc, key] of [["es_MX", "es"], ["es_ES", "es"], ["en_US", "en"]]) {
  const file = new URL(`tools/lang_objetos_${loc}.lang`, ROOT);
  let text = existsSync(file) ? readFileSync(file, "utf8").trimEnd() + "\n" : "";
  const add = (k, v) => {
    const re = new RegExp(`^${k.replace(/[.:]/g, "\\$&")}=.*$`, "m");
    text = re.test(text) ? text.replace(re, `${k}=${v}`) : text + `${k}=${v}\n`;
  };
  for (const [id, d] of Object.entries(DISHES)) add(`item.waifu.${id}.name`, d[key]);
  add("tile.waifus:carpa.name", NAMES[key].carpa);
  add("tile.waifus:parrilla.name", NAMES[key].parrilla);
  writeFileSync(file, text);
}

console.log("campamento listo:", Object.keys(DISHES).length, "platillos, carpa y parrilla");
