// Tiempo en familia: mesa y silla (bloques 3D) y las hijas (mini versión de su mamá).
// Uso: node tools/familia.mjs   (después corre node tools/generar_waifus.mjs para los textos)
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { png } from "./png.mjs";

const ROOT = new URL("../", import.meta.url);
const BP = new URL("behavior_packs/waifus_bp/", ROOT);
const RP = new URL("resource_packs/waifus_rp/", ROOT);

function write(url, data) {
  mkdirSync(new URL(".", url), { recursive: true });
  writeFileSync(url, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
}
const readJson = (url) => JSON.parse(readFileSync(url, "utf8"));

// Orden fijo: el número es la propiedad waifus:madre de la hija (main.js usa la misma lista).
export const MADRES = [
  "megumin", "raiden", "furina", "zero_two", "rias", "kurumi", "power", "hu_tao", "yae_miko",
  "mavuika", "arlecchino", "ganyu", "columbina", "mona", "citlali", "mualani", "sandrone", "varesa",
];

// ---------------------------------------------------------------------------
// Textura de los muebles: atlas de 64x64 en cuadros de 16x16
// ---------------------------------------------------------------------------
function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}
function rand(x, y, s) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const shade = (c, f) => [clamp(c[0] * f), clamp(c[1] * f), clamp(c[2] * f), 255];
const TILES = {
  madera: [0, 0, (x, y) => shade(hex("#b5834a"), (y % 4 === 0 ? 0.82 : 1) * (0.92 + rand(x, y, 1) * 0.16))],
  pata: [1, 0, (x, y) => shade(hex("#7a5230"), 0.9 + rand(x, y, 2) * 0.18)],
  cojin: [2, 0, (x, y) => ((x + y) % 6 === 0 ? hex("#f7a8c4") : shade(hex("#e45b8f"), 0.94 + rand(x, y, 3) * 0.1))],
  mantel: [3, 0, (x, y) => ((Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? hex("#ffffff") : hex("#f39ab9"))],
  // Plato de cerámica y la comida que se sirve encima.
  plato: [0, 1, (x, y) => ((x === 0 || y === 0 || x === 15 || y === 15) ? hex("#d9dde3") : (x + y) % 9 === 0 ? hex("#c8e4f5") : shade(hex("#f7f8fa"), 0.97 + rand(x, y, 4) * 0.05))],
  carne: [1, 1, (x, y) => (y % 5 === 2 ? hex("#3d1f12") : shade(hex("#7a3b22"), 0.85 + rand(x, y, 5) * 0.3))],
  pollo: [2, 1, (x, y) => shade(hex("#c98a3f"), 0.85 + rand(x, y, 6) * 0.3)],
  pescado: [3, 1, (x, y) => (x % 4 === 0 ? hex("#f6c9a8") : shade(hex("#ee8a5c"), 0.9 + rand(x, y, 7) * 0.2))],
  verdura: [0, 2, (x, y) => (rand(x, y, 8) < 0.45 ? shade(hex("#4caf50"), 0.85 + rand(x, y, 9) * 0.3) : rand(x, y, 10) < 0.5 ? hex("#f08a24") : hex("#e53935"))],
  pan: [1, 2, (x, y) => (y < 4 ? shade(hex("#a0622a"), 0.9 + rand(x, y, 11) * 0.2) : shade(hex("#e3b26b"), 0.9 + rand(x, y, 12) * 0.2))],
  // Cama: sábana blanca, cobija rosa con corazoncitos y almohada.
  sabana: [2, 2, (x, y) => shade(hex("#f4f1f6"), 0.95 + rand(x, y, 13) * 0.06)],
  cobija: [3, 2, (x, y) => {
    const hx = x % 8, hy = y % 8;
    const heart = (hy === 2 && (hx === 2 || hx === 4)) || (hy === 3 && hx >= 1 && hx <= 5) || (hy === 4 && hx >= 2 && hx <= 4) || (hy === 5 && hx === 3);
    return heart ? hex("#fff0f6") : shade(hex("#ec6fa0"), 0.93 + rand(x, y, 14) * 0.1);
  }],
  almohada: [0, 3, (x, y) => ((x === 0 || x === 15) ? hex("#e7dff0") : shade(hex("#fdfbff"), 0.96 + rand(x, y, 15) * 0.04))],
};
{
  const buf = Array.from({ length: 64 }, () => Array(64).fill([0, 0, 0, 0]));
  for (const [cx, cy, fn] of Object.values(TILES)) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) buf[cy * 16 + y][cx * 16 + x] = fn(x, y);
  mkdirSync(new URL("textures/blocks/waifus/", RP), { recursive: true });
  png(new URL("textures/blocks/waifus/muebles.png", RP), 64, (x, y) => buf[y][x]);
}

function cube(origin, size, tile) {
  const [cx, cy] = TILES[tile];
  const f = { uv: [cx * 16, cy * 16], uv_size: [16, 16] };
  const uv = {};
  for (const n of ["north", "south", "east", "west", "up", "down"]) uv[n] = { ...f };
  return { origin, size, uv };
}
function geo(id, cubes) {
  write(new URL(`models/blocks/${id}.geo.json`, RP), {
    format_version: "1.21.0",
    "minecraft:geometry": [
      { description: { identifier: `geometry.waifus.${id}`, texture_width: 64, texture_height: 64 }, bones: [{ name: id, pivot: [0, 0, 0], cubes }] },
    ],
  });
}

// Mesa: tablero grueso, cuatro patas y un camino de mantel a cuadros que cuelga a los lados.
geo("mesa", [
  cube([-8, 13, -8], [16, 3, 16], "madera"),
  ...[[-7, -7], [4.5, -7], [-7, 4.5], [4.5, 4.5]].map(([x, z]) => cube([x, 0, z], [2.5, 13, 2.5], "pata")),
  cube([-8.3, 16, -4], [16.6, 0.2, 8], "mantel"),
  cube([-8.3, 12, -4], [0.2, 4, 8], "mantel"),
  cube([8.1, 12, -4], [0.2, 4, 8], "mantel"),
]);
// Silla: patas, asiento con cojín rosa y respaldo atrás (+Z; el frente mira hacia quien la pone).
geo("silla", [
  ...[[-6, -6], [4.5, -6], [-6, 4.5], [4.5, 4.5]].map(([x, z]) => cube([x, 0, z], [1.5, 8, 1.5], "pata")),
  cube([-6, 8, -6], [12, 1.5, 12], "madera"),
  cube([-5.5, 9.5, -5.5], [11, 1, 11], "cojin"),
  cube([-6, 9.5, 4.5], [1.5, 12, 1.5], "pata"),
  cube([4.5, 9.5, 4.5], [1.5, 12, 1.5], "pata"),
  cube([-6, 14, 4.7], [12, 6, 1], "madera"),
]);

// Plato: un plato redondeado y la comida servida (un hueso por tipo; se muestra según waifus:comida).
write(new URL("models/blocks/plato.geo.json", RP), {
  format_version: "1.21.0",
  "minecraft:geometry": [
    {
      description: { identifier: "geometry.waifus.plato", texture_width: 64, texture_height: 64 },
      bones: [
        { name: "plato", pivot: [0, 0, 0], cubes: [cube([-4, 0, -4], [8, 0.6, 8], "plato"), cube([-5, 0.4, -3], [10, 0.8, 6], "plato"), cube([-3, 0.4, -5], [6, 0.8, 10], "plato")] },
        { name: "carne", pivot: [0, 0, 0], cubes: [cube([-3, 0.6, -2], [5, 1.6, 4], "carne"), cube([1.5, 0.6, -1], [1.5, 1.2, 2.5], "pan")] },
        { name: "pollo", pivot: [0, 0, 0], cubes: [cube([-2.5, 0.6, -2], [4, 2.2, 3.5], "pollo"), cube([1.5, 1.2, -0.6], [2.5, 1, 1], "plato")] },
        { name: "pescado", pivot: [0, 0, 0], cubes: [cube([-3.5, 0.6, -1.2], [6, 1.4, 2.4], "pescado"), cube([2.5, 0.6, -1.6], [1.2, 1.2, 3.2], "pescado")] },
        { name: "verdura", pivot: [0, 0, 0], cubes: [cube([-3, 0.6, -2.5], [2, 1.4, 2], "verdura"), cube([0, 0.6, -2], [2.5, 1.2, 2.5], "verdura"), cube([-2, 0.6, 0.8], [3, 1.6, 2], "verdura")] },
        { name: "pan", pivot: [0, 0, 0], cubes: [cube([-3, 0.6, -1.8], [6, 2.4, 3.6], "pan")] },
      ],
    },
  ],
});

const ROT = { north: 0, east: 270, south: 180, west: 90 };
// Cama Waifu (2 bloques): el pie (donde la pones, mira hacia ti: -Z) y la cabecera (+Z).
write(new URL("models/blocks/cama.geo.json", RP), {
  format_version: "1.21.0",
  "minecraft:geometry": [
    {
      description: { identifier: "geometry.waifus.cama", texture_width: 64, texture_height: 64 },
      bones: [
        {
          name: "pie",
          pivot: [0, 0, 0],
          cubes: [
            cube([-7.5, 0, -7.5], [2, 3, 2], "pata"),
            cube([5.5, 0, -7.5], [2, 3, 2], "pata"),
            cube([-8, 3, -8], [16, 2, 16], "madera"),
            cube([-7.5, 5, -7.5], [15, 3, 15.5], "sabana"),
            cube([-8, 8, -8], [16, 1, 16], "cobija"),
            cube([-8, 4.5, -8.2], [16, 4.5, 0.2], "cobija"),
            cube([-8.2, 4.5, -8], [0.2, 4.5, 16], "cobija"),
            cube([8, 4.5, -8], [0.2, 4.5, 16], "cobija"),
          ],
        },
        {
          name: "cabecera",
          pivot: [0, 0, 0],
          cubes: [
            cube([-7.5, 0, 5.5], [2, 3, 2], "pata"),
            cube([5.5, 0, 5.5], [2, 3, 2], "pata"),
            cube([-8, 3, -8], [16, 2, 16], "madera"),
            cube([-7.5, 5, -8], [15, 3, 14], "sabana"),
            cube([-8, 8, -8], [16, 1, 6], "cobija"),
            cube([-8.2, 4.5, -8], [0.2, 4.5, 6], "cobija"),
            cube([8, 4.5, -8], [0.2, 4.5, 6], "cobija"),
            cube([-8, 8, -2], [16, 1.4, 1.6], "sabana"),
            cube([-6, 8, 1], [12, 2.5, 4.5], "almohada"),
            cube([-8, 0, 6], [16, 15, 2], "madera"),
            cube([-8.5, 13, 5.5], [17, 2.5, 2.5], "pata"),
          ],
        },
      ],
    },
  ],
});
write(new URL("blocks/cama.json", BP), {
  format_version: "1.21.90",
  "minecraft:block": {
    description: {
      identifier: "waifus:cama",
      menu_category: { category: "items" },
      states: { "waifus:cabecera": [false, true] },
      traits: { "minecraft:placement_direction": { enabled_states: ["minecraft:cardinal_direction"], y_rotation_offset: 180 } },
    },
    components: {
      "minecraft:geometry": {
        identifier: "geometry.waifus.cama",
        bone_visibility: { pie: "!q.block_state('waifus:cabecera')", cabecera: "q.block_state('waifus:cabecera')" },
      },
      "minecraft:material_instances": { "*": { texture: "waifus_muebles", render_method: "opaque" } },
      "minecraft:collision_box": { origin: [-8, 0, -8], size: [16, 9, 16] },
      "minecraft:selection_box": { origin: [-8, 0, -8], size: [16, 9, 16] },
      "minecraft:destructible_by_mining": { seconds_to_destroy: 0.6 },
      "minecraft:destructible_by_explosion": { explosion_resistance: 1 },
      "minecraft:flammable": { catch_chance_modifier: 5, destroy_chance_modifier: 20 },
      "minecraft:light_dampening": 0,
      "minecraft:map_color": "#ec6fa0",
      "minecraft:display_name": "tile.waifus:cama.name",
      "waifus:cama": {},
    },
    permutations: [
      ...Object.entries(ROT).map(([dir, y]) => ({
        condition: `q.block_state('minecraft:cardinal_direction') == '${dir}'`,
        components: { "minecraft:transformation": { rotation: [0, y, 0] } },
      })),
      // La cabecera no suelta otra cama al romperse (ya la suelta el pie).
      { condition: "q.block_state('waifus:cabecera')", components: { "minecraft:loot": "loot_tables/empty.json" } },
    ],
  },
});

// terrain_texture.json y blocks.json: se agregan sin borrar lo del campamento.
{
  const tUrl = new URL("textures/terrain_texture.json", RP);
  const t = readJson(tUrl);
  t.texture_data.waifus_muebles = { textures: "textures/blocks/waifus/muebles" };
  write(tUrl, t);
  const bUrl = new URL("blocks.json", RP);
  const b = readJson(bUrl);
  b["waifus:mesa"] = { sound: "wood" };
  b["waifus:silla"] = { sound: "wood" };
  b["waifus:plato"] = { sound: "stone" };
  b["waifus:cama"] = { sound: "wood" };
  write(bUrl, b);
}


function block(id, box, color, custom) {
  write(new URL(`blocks/${id}.json`, BP), {
    format_version: "1.21.90",
    "minecraft:block": {
      description: {
        identifier: `waifus:${id}`,
        menu_category: { category: "items" },
        traits: { "minecraft:placement_direction": { enabled_states: ["minecraft:cardinal_direction"], y_rotation_offset: 180 } },
      },
      components: {
        "minecraft:geometry": `geometry.waifus.${id}`,
        "minecraft:material_instances": { "*": { texture: "waifus_muebles", render_method: "opaque" } },
        "minecraft:collision_box": box,
        "minecraft:selection_box": { origin: [-8, 0, -8], size: [16, 16, 16] },
        "minecraft:destructible_by_mining": { seconds_to_destroy: 1 },
        "minecraft:destructible_by_explosion": { explosion_resistance: 3 },
        "minecraft:flammable": { catch_chance_modifier: 5, destroy_chance_modifier: 20 },
        "minecraft:light_dampening": 0,
        "minecraft:map_color": color,
        "minecraft:display_name": `tile.waifus:${id}.name`,
        ...(custom ? { [custom]: {} } : {}),
      },
      permutations: Object.entries(ROT).map(([dir, y]) => ({
        condition: `q.block_state('minecraft:cardinal_direction') == '${dir}'`,
        components: { "minecraft:transformation": { rotation: [0, y, 0] } },
      })),
    },
  });
}
block("mesa", { origin: [-8, 0, -8], size: [16, 16, 16] }, "#b5834a");
block("silla", { origin: [-6, 0, -6], size: [12, 10, 12] }, "#e45b8f", "waifus:silla");

const PLATO_BONES = ["carne", "pollo", "pescado", "verdura", "pan"];
write(new URL("blocks/plato.json", BP), {
  format_version: "1.21.90",
  "minecraft:block": {
    description: {
      identifier: "waifus:plato",
      menu_category: { category: "items" },
      states: { "waifus:comida": [0, 1, 2, 3, 4, 5] },
    },
    components: {
      "minecraft:geometry": {
        identifier: "geometry.waifus.plato",
        bone_visibility: Object.fromEntries(PLATO_BONES.map((b, i) => [b, `q.block_state('waifus:comida') == ${i + 1}`])),
      },
      "minecraft:material_instances": { "*": { texture: "waifus_muebles", render_method: "alpha_test" } },
      "minecraft:collision_box": { origin: [-5, 0, -5], size: [10, 2, 10] },
      "minecraft:selection_box": { origin: [-5, 0, -5], size: [10, 4, 10] },
      "minecraft:destructible_by_mining": { seconds_to_destroy: 0.3 },
      "minecraft:destructible_by_explosion": { explosion_resistance: 1 },
      "minecraft:light_dampening": 0,
      "minecraft:map_color": "#f7f8fa",
      "minecraft:display_name": "tile.waifus:plato.name",
      "waifus:plato": {},
    },
  },
});

// Asiento invisible para que el jugador se siente en la silla.
write(new URL("entities/asiento.json", BP), {
  format_version: "1.21.90",
  "minecraft:entity": {
    description: { identifier: "waifus:asiento", is_spawnable: false, is_summonable: true },
    components: {
      "minecraft:type_family": { family: ["waifu_asiento", "inanimate"] },
      "minecraft:collision_box": { width: 0.2, height: 0.2 },
      "minecraft:health": { value: 1, max: 1 },
      "minecraft:damage_sensor": { triggers: [{ cause: "all", deals_damage: "no" }] },
      "minecraft:physics": { has_gravity: false, has_collision: false },
      "minecraft:pushable": { is_pushable: false, is_pushable_by_piston: false },
      "minecraft:knockback_resistance": { value: 1 },
      "minecraft:persistent": {},
      "minecraft:rideable": {
        seat_count: 1,
        family_types: ["player"],
        interact_text: "action.interact.ride.horse",
        pull_in_entities: false,
        crouching_skip_interact: true,
        seats: [{ position: [0, 0.45, 0], lock_rider_rotation: 100 }],
      },
    },
  },
});
write(new URL("entity/asiento.entity.json", RP), {
  format_version: "1.10.0",
  "minecraft:client_entity": {
    description: {
      identifier: "waifus:asiento",
      materials: { default: "entity_alphatest" },
      textures: { default: "textures/blocks/waifus/muebles" },
      geometry: { default: "geometry.waifus.plato" },
      render_controllers: ["controller.render.waifus.invisible"],
    },
  },
});

function recipe(id, ingredients, result, count, unlock) {
  write(new URL(`recipes/${id}.json`, BP), {
    format_version: "1.20.10",
    "minecraft:recipe_shapeless": {
      description: { identifier: `waifus:receta_${id}` },
      tags: ["crafting_table"],
      ingredients: ingredients.map((item) => ({ item })),
      result: { item: result, count },
      unlock: [{ item: unlock }],
    },
  });
}
recipe("mesa", ["minecraft:oak_planks", "minecraft:oak_planks", "minecraft:oak_planks", "minecraft:stick", "minecraft:stick", "minecraft:white_wool"], "waifus:mesa", 1, "minecraft:oak_planks");
recipe("plato", ["minecraft:clay_ball", "minecraft:clay_ball", "minecraft:clay_ball", "minecraft:white_dye"], "waifus:plato", 4, "minecraft:clay_ball");
recipe("cama", ["minecraft:pink_wool", "minecraft:pink_wool", "minecraft:white_wool", "minecraft:oak_planks", "minecraft:oak_planks", "minecraft:oak_planks"], "waifus:cama", 1, "minecraft:pink_wool");
recipe("silla", ["minecraft:oak_planks", "minecraft:oak_planks", "minecraft:stick", "minecraft:stick", "minecraft:pink_wool"], "waifus:silla", 2, "minecraft:oak_planks");

// ---------------------------------------------------------------------------
// La hija: una mini versión de su mamá (misma piel), que juega, llora y la cargan.
// ---------------------------------------------------------------------------
const geoOf = (id) => {
  const f = readFileSync(new URL(`entity/${id}.entity.json`, RP), "utf8");
  return f.includes("geometry.waifus.classic") ? "classic" : "slim";
};

write(new URL("entities/hija.json", BP), {
  format_version: "1.21.90",
  "minecraft:entity": {
    description: {
      identifier: "waifus:hija",
      is_spawnable: false,
      is_summonable: true,
      properties: {
        "waifus:madre": { type: "int", range: [0, MADRES.length - 1], default: 0, client_sync: true },
        "waifus:llora": { type: "bool", default: false, client_sync: true },
        "waifus:quieta": { type: "int", range: [0, 2], default: 0, client_sync: true }, // 0 juega, 1 sentada, 2 dormida
        // En brazos de mamá: 1 en cuna, 2 en su brazo (cuando mamá carga a dos), 3 en su regazo.
        "waifus:pose": { type: "int", range: [0, 4], default: 0, client_sync: true }, // 4: en tus brazos
        // El script la hace correr (escondite, travesura): mueve las piernas.
        "waifus:corre": { type: "bool", default: false, client_sync: true },
      },
    },
    component_groups: {
      "waifus:juega": {
        "minecraft:pushable": { is_pushable: true, is_pushable_by_piston: true },
        "minecraft:behavior.avoid_mob_type": {
          priority: 1,
          entity_types: [{ filters: { test: "is_family", subject: "other", value: "monster" }, max_dist: 8, walk_speed_multiplier: 1.3, sprint_speed_multiplier: 1.5 }],
        },
        "minecraft:behavior.random_stroll": { priority: 6, speed_multiplier: 1.15, interval: 40, xz_dist: 4, y_dist: 2 },
        "minecraft:behavior.look_at_player": { priority: 7, look_distance: 8 },
        "minecraft:behavior.random_look_around": { priority: 8 },
      },
      "waifus:dormida": { "minecraft:pushable": { is_pushable: false, is_pushable_by_piston: false } },
      "waifus:quieta": {
        "minecraft:behavior.look_at_player": { priority: 7, look_distance: 6 },
        "minecraft:pushable": { is_pushable: false, is_pushable_by_piston: false },
      },
      // En tus brazos: flota pegada a ti (el script la mueve cada tick).
      "waifus:en_brazos": { "minecraft:physics": { has_gravity: false, has_collision: false } },
      // En el suelo: física normal. (Quitar un grupo con physics deja a la niña sin física y sale volando,
      // por eso al bajarla se le pone este grupo en vez de solo quitar el de brazos.)
      "waifus:suelo": { "minecraft:physics": { has_gravity: true, has_collision: true } },
    },
    components: {
      "minecraft:type_family": { family: ["waifu_hija", "mob"] },
      "minecraft:collision_box": { width: 0.4, height: 1.0 },
      "minecraft:scale": { value: 0.55 },
      "minecraft:health": { value: 20, max: 20 },
      "minecraft:movement": { value: 0.3 },
      "minecraft:movement.basic": {},
      "minecraft:navigation.walk": { can_path_over_water: true, avoid_water: true, avoid_damage_blocks: true, can_pass_doors: true, can_open_doors: true },
      "minecraft:jump.static": {},
      "minecraft:can_climb": {},
      "minecraft:physics": {},
      "minecraft:pushable": { is_pushable: true, is_pushable_by_piston: true },
      "minecraft:nameable": { always_show: true },
      "minecraft:persistent": {},
      "minecraft:breathable": { total_supply: 15, suffocate_time: 0 },
      "minecraft:damage_sensor": { triggers: [{ cause: "all", deals_damage: "no" }] },
      "minecraft:behavior.float": { priority: 0 },
      "minecraft:interact": {
        interactions: [{ interact_text: "action.interact.waifus_cargar", on_interact: { filters: { test: "is_family", subject: "other", value: "player" }, event: "waifus:tocar", target: "self" } }],
      },
    },
    events: {
      "waifus:tocar": {},
      "waifus:alzar": { add: { component_groups: ["waifus:en_brazos"] } },
      "waifus:bajar": { add: { component_groups: ["waifus:suelo"] } },
      "waifus:soltar_brazos": { remove: { component_groups: ["waifus:en_brazos"] } },
      "waifus:soltar_suelo": { remove: { component_groups: ["waifus:suelo"] } },
      "minecraft:entity_spawned": { add: { component_groups: ["waifus:juega"] } },
      "waifus:jugar": { remove: { component_groups: ["waifus:quieta", "waifus:dormida"] }, add: { component_groups: ["waifus:juega"] } },
      "waifus:quedarse": { remove: { component_groups: ["waifus:juega", "waifus:dormida"] }, add: { component_groups: ["waifus:quieta"] } },
      "waifus:dormirse": { remove: { component_groups: ["waifus:juega", "waifus:quieta"] }, add: { component_groups: ["waifus:dormida"] } },
    },
  },
});

const textures = {};
const geometry = { classic: "geometry.waifus.classic", slim: "geometry.waifus.slim" };
MADRES.forEach((id, i) => (textures[`m${i}`] = `textures/entity/waifus/${id}`));
write(new URL("entity/hija.entity.json", RP), {
  format_version: "1.10.0",
  "minecraft:client_entity": {
    description: {
      identifier: "waifus:hija",
      materials: { default: "entity_alphatest" },
      textures,
      geometry,
      render_controllers: ["controller.render.waifus.hija"],
      scripts: {
        pre_animation: ["v.walk = q.property('waifus:corre') ? 1.0 : math.clamp(q.modified_move_speed * 2.0, 0.0, 1.0);"],
        animate: [{ look: "q.property('waifus:quieta') != 2" }, "ctrl"],
      },
      animations: {
        look: "animation.common.look_at_target",
        ctrl: "controller.animation.waifus.hija",
        idle: "animation.waifus.idle",
        walk: "animation.waifus.walk",
        sit: "animation.waifus.sit",
        cargada: "animation.waifus.cargada",
        cadera: "animation.waifus.cadera",
        dormir: "animation.waifus.dormir",
      },
    },
  },
});

write(new URL("render_controllers/waifus_hija.render_controllers.json", RP), {
  format_version: "1.8.0",
  render_controllers: {
    "controller.render.waifus.hija": {
      arrays: {
        textures: { "Array.pieles": MADRES.map((_, i) => `Texture.m${i}`) },
        geometries: { "Array.cuerpos": MADRES.map((id) => `Geometry.${geoOf(id)}`) },
      },
      geometry: "Array.cuerpos[q.property('waifus:madre')]",
      materials: [{ "*": "Material.default" }],
      textures: ["Array.pieles[q.property('waifus:madre')]"],
    },
  },
});

const animPath = new URL("animations/waifus.animation.json", RP);
const anims = JSON.parse(readFileSync(animPath, "utf8"));
const swing = "math.cos(q.modified_distance_moved * 38.17) * 45.0 * v.walk";
// Mamá: brazos en cuna bajo la niña (anula el balanceo de brazos al caminar) y la mira.
anims.animations["animation.waifus.cargar"] = {
  loop: true,
  bones: {
    rightArm: { rotation: [`-58.0 - ${swing}`, -28, 4] },
    leftArm: { rotation: [`-58.0 + ${swing}`, 28, -4] },
    head: { rotation: [18, 0, "math.sin(q.life_time * 90.0) * 4.0"] },
    waist: { rotation: [-4, 0, 0] },
  },
};
// Hija: abrazada al pecho de mamá, piernas alrededor de su cintura, se mece un poquito.
anims.animations["animation.waifus.cargada"] = {
  loop: true,
  bones: {
    root: { rotation: ["-6.0 + math.sin(q.life_time * 100.0) * 2.0", 0, 0] },
    head: { rotation: [-12, 0, "math.sin(q.life_time * 70.0) * 6.0"] },
    rightArm: { rotation: [-95, -40, 0] },
    leftArm: { rotation: [-95, 40, 0] },
    rightLeg: { rotation: [-70, 25, 0] },
    leftLeg: { rotation: [-70, -25, 0] },
  },
};
// Mamá con una hija en cada brazo: brazos abiertos y doblados bajo las niñas.
anims.animations["animation.waifus.cargar2"] = {
  loop: true,
  bones: {
    rightArm: { rotation: [`-38.0 - ${swing}`, 0, 22] },
    leftArm: { rotation: [`-38.0 + ${swing}`, 0, -22] },
    head: { rotation: [6, "math.sin(q.life_time * 60.0) * 14.0", 0] },
  },
};
// Mamá sentada con sus hijas en el regazo: las abraza (se suma a la pose de sentada).
anims.animations["animation.waifus.regazo_mama"] = {
  loop: true,
  bones: {
    rightArm: { rotation: [-22, -24, 0] },
    leftArm: { rotation: [-22, 24, 0] },
    head: { rotation: [14, 0, "math.sin(q.life_time * 80.0) * 3.0"] },
  },
};
// Mamá dormida en la cama abrazando a su hija (se suma a la pose acostada): brazos alrededor de ella.
anims.animations["animation.waifus.abrazo_dormir"] = {
  loop: true,
  bones: {
    rightArm: { rotation: ["-74.0 + math.sin(q.life_time * 40.0) * 2.0", -22, 0] },
    leftArm: { rotation: ["-66.0 + math.sin(q.life_time * 40.0) * 2.0", 26, 0] },
    head: { rotation: [16, 0, 0] },
  },
};
// Hija en el brazo de mamá: piernas abiertas a su cadera y un brazo alrededor de su cuello.
anims.animations["animation.waifus.cadera"] = {
  loop: true,
  bones: {
    root: { rotation: [0, 0, "math.sin(q.life_time * 100.0) * 2.0"] },
    rightArm: { rotation: [-120, 0, -20] },
    leftArm: { rotation: [-40, 0, 10] },
    rightLeg: { rotation: [-60, 30, 0] },
    leftLeg: { rotation: [-60, -30, 0] },
  },
};
write(animPath, anims);

write(new URL("animation_controllers/waifus_hija.animation_controllers.json", RP), {
  format_version: "1.10.0",
  animation_controllers: {
    "controller.animation.waifus.hija": {
      initial_state: "default",
      states: {
        default: {
          animations: ["idle", { walk: "v.walk > 0.01" }],
          transitions: [{ dormir: "q.property('waifus:quieta') == 2" }, { cargada: "q.is_riding || q.property('waifus:pose') == 4" }, { sit: "q.property('waifus:quieta') == 1" }],
          blend_transition: 0.2,
        },
        cargada: {
          animations: [{ cargada: "q.property('waifus:pose') <= 1 || q.property('waifus:pose') == 4" }, { cadera: "q.property('waifus:pose') == 2" }, { sit: "q.property('waifus:pose') == 3" }],
          transitions: [{ dormir: "q.property('waifus:quieta') == 2" }, { sit: "!q.is_riding && q.property('waifus:pose') != 4 && q.property('waifus:quieta') == 1" }, { default: "!q.is_riding && q.property('waifus:pose') != 4" }],
          blend_transition: 0.25,
        },
        sit: {
          animations: ["sit"],
          transitions: [{ dormir: "q.property('waifus:quieta') == 2" }, { cargada: "q.is_riding || q.property('waifus:pose') == 4" }, { default: "q.property('waifus:quieta') == 0" }],
          blend_transition: 0.2,
        },
        dormir: {
          animations: ["dormir"],
          transitions: [{ default: "q.property('waifus:quieta') != 2" }],
          blend_transition: 0.3,
        },
      },
    },
  },
});

// ---------------------------------------------------------------------------
// Textos (en tools/lang_objetos_*.lang; generar_waifus.mjs los copia al pack)
// ---------------------------------------------------------------------------
const NAMES = {
  es: { cama: "Cama Waifu", mesa: "Mesa Familiar", silla: "Silla Familiar", hija: "Hija", plato: "Plato", asiento: "Asiento" },
  en: { cama: "Waifu Bed", mesa: "Family Table", silla: "Family Chair", hija: "Daughter", plato: "Plate", asiento: "Seat" },
};
for (const [loc, key] of [["es_MX", "es"], ["es_ES", "es"], ["en_US", "en"]]) {
  const file = new URL(`tools/lang_objetos_${loc}.lang`, ROOT);
  let text = existsSync(file) ? readFileSync(file, "utf8").trimEnd() + "\n" : "";
  const add = (k, v) => {
    const re = new RegExp(`^${k.replace(/[.:]/g, "\\$&")}=.*$`, "m");
    text = re.test(text) ? text.replace(re, `${k}=${v}`) : text + `${k}=${v}\n`;
  };
  add("tile.waifus:mesa.name", NAMES[key].mesa);
  add("tile.waifus:cama.name", NAMES[key].cama);
  add("action.interact.waifus_cargar", key === "es" ? "Cargar" : "Carry");
  add("tile.waifus:silla.name", NAMES[key].silla);
  add("entity.waifus:hija.name", NAMES[key].hija);
  add("tile.waifus:plato.name", NAMES[key].plato);
  add("entity.waifus:asiento.name", NAMES[key].asiento);
  add("entity.waifus:disparo.name", key === "es" ? "Disparo" : "Shot");
  writeFileSync(file, text);
}

console.log("familia lista: mesa, silla e hija para", MADRES.length, "mamás");
