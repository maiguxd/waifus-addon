// Genera las partículas propias de Mualani en RP/particles/waifu/mua_*.particle.json
// Uso: node tools/particulas_mualani.mjs
import { AGE, billboard, once, particle, tint, uv } from "./particulas_lib.mjs";

const WHITE = [1, 1, 1, 1];
const AQUA = [0.4, 0.85, 1.0, 1.0];
const BLUE = [0.2, 0.5, 0.95, 1.0];
const GONE = [0.2, 0.5, 0.95, 0.0];

// Sharky bajo ella (tabla de surf, persistente).
particle("mua_sharky", "tiburon", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": { size: [1.0, 1.0], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Sharky volando (misil): un poco más chico.
particle("mua_misil", "tiburon", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.7),
});

// Megatiburón gigante (vuela en arco).
particle("mua_mega", "tiburon", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(2.6),
});

// Mordida: la mandíbula se cierra sobre el enemigo.
particle("mua_mordida", "mandibula", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.35 },
  "minecraft:particle_appearance_billboard": {
    size: [`1.2 * (1 + 0.3 * ${AGE})`, `1.2 * (1 - 0.7 * ${AGE})`],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
});

// Marca de Ola sobre el enemigo (persistente).
particle("mua_marca", "marca_ola", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.5),
});

// Estela de olas al surfear.
particle("mua_estela", "ola", "particles_blend", {
  ...once(2),
  "minecraft:emitter_shape_disc": { radius: 0.5, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 0.6,
  "minecraft:particle_appearance_billboard": { size: [`0.5 * (1 - 0.4 * ${AGE})`, `0.5 * (1 - 0.4 * ${AGE})`], facing_camera_mode: "lookat_y", uv: uv(16) },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.7": [1, 1, 1, 0.8], "1.0": [1, 1, 1, 0] }),
});

// Salpicadura de agua.
particle("mua_splash", "drop", "particles_blend", {
  ...once(30),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.5 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "5 + v.particle_random_2 * 3",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -12, 0], linear_drag_coefficient: 1 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - 0.4 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": AQUA, "1.0": GONE }),
});

// Géiser de agua (Megatiburón).
particle("mua_geiser", "drop", "particles_blend", {
  ...once(80),
  "minecraft:emitter_shape_disc": { radius: 1.5, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.5" },
  "minecraft:particle_initial_speed": "9 + v.particle_random_2 * 6",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -14, 0], linear_drag_coefficient: 0.6 },
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.3 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": AQUA, "0.7": BLUE, "1.0": GONE }),
});
particle("mua_onda", "glow", "particles_add", {
  ...once(80),
  "minecraft:emitter_shape_disc": { radius: 0.5, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.7 },
  "minecraft:particle_initial_speed": 11,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2.6 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": AQUA, "0.8": BLUE, "1.0": GONE }),
});

// Impulso (Momentum): burbujas que suben alrededor según los puntos.
particle("mua_impulso", "burbuja", "particles_blend", {
  ...once(3),
  "minecraft:emitter_shape_disc": { radius: 0.6, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.7 },
  "minecraft:particle_initial_speed": 1.6,
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - 0.3 * ${AGE})`),
});

console.log("partículas de Mualani listas");
