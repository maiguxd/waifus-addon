// Genera las partículas propias de Mavuika en RP/particles/waifu/mav_*.particle.json
// Uso: node tools/particulas_mavuika.mjs
import { AGE, billboard, once, particle, tint, uv } from "./particulas_lib.mjs";

const WHITE = [1.0, 0.98, 0.85, 1.0];
const YELLOW = [1.0, 0.82, 0.3, 1.0];
const ORANGE = [1.0, 0.5, 0.1, 1.0];
const RED = [0.85, 0.15, 0.05, 1.0];
const GONE = [0.4, 0.05, 0.0, 0.0];

// Moto de fuego bajo ella (persistente, se vuelve a lanzar cada 5 ticks).
particle("mav_moto", "moto_fuego", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": { size: [0.9, 0.9], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Estela de fuego que deja la moto.
particle("mav_estela", "llama", "particles_blend", {
  ...once(3),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.5 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 0.8,
  "minecraft:particle_appearance_billboard": { size: [`0.35 * (1 - 0.5 * ${AGE})`, `0.45 * (1 - 0.5 * ${AGE})`], facing_camera_mode: "lookat_y", uv: uv(16) },
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 1], "0.7": [1, 0.8, 0.7, 0.8], "1.0": [1, 0.5, 0.4, 0] }),
});

// Anillo de Radiancia Ardiente (orbita a su alrededor).
particle("mav_anillo", "glow", "particles_add", {
  ...once(14),
  "minecraft:emitter_shape_disc": { radius: 1.6, surface_only: true, offset: [0, 1, 0], direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_speed": 0.2,
  "minecraft:particle_appearance_billboard": billboard(`0.2 * (1 - 0.4 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": YELLOW, "0.5": ORANGE, "1.0": GONE }),
});

// Ráfaga de llamas (impactos).
particle("mav_llamas", "llama", "particles_blend", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.4 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 3.5,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 3, 0], linear_drag_coefficient: 2.5 },
  "minecraft:particle_appearance_billboard": { size: [`0.3 * (1 - 0.5 * ${AGE})`, `0.4 * (1 - 0.5 * ${AGE})`], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Ola de fuego que se expande por el suelo (Sol Ardiente).
particle("mav_ola", "glow", "particles_add", {
  ...once(110),
  "minecraft:emitter_shape_disc": { radius: 0.5, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_speed": 11,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 1.5, 0], linear_drag_coefficient: 1.6 },
  "minecraft:particle_appearance_billboard": billboard(`0.45 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.25": YELLOW, "0.55": ORANGE, "0.8": RED, "1.0": GONE }),
});

// Sol gigante que aparece en el cielo (Corte Solar).
particle("mav_sol", "sol_ardiente", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.6 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 45 },
  "minecraft:particle_appearance_billboard": billboard(`5 * math.min(1, v.particle_age * 3)`, "rotate_xyz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0], "0.15": [1, 1, 1, 1], "0.8": [1, 1, 1, 1], "1.0": [1, 0.6, 0.3, 0] }),
});

// Espadón de fuego gigante que cae del sol.
particle("mav_espada", "espadon_fuego", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_speed": 28,
  "minecraft:particle_appearance_billboard": { size: [1.4, 3.2], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Columna de fuego donde cae la espada.
particle("mav_columna", "llama", "particles_blend", {
  ...once(40),
  "minecraft:emitter_shape_disc": { radius: 1.2, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.6 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "6 + v.particle_random_2 * 5",
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1.8 },
  "minecraft:particle_appearance_billboard": { size: [`0.5 * (1 - 0.5 * ${AGE})`, `0.7 * (1 - 0.5 * ${AGE})`], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Voluntad de Combate: chispas doradas que suben (más cuando está llena).
particle("mav_espiritu", "spark", "particles_add", {
  ...once(4),
  "minecraft:emitter_shape_box": { offset: [0, 1, 0], half_dimensions: [0.4, 0.9, 0.4], direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 1.4,
  "minecraft:particle_appearance_billboard": billboard(`0.14 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": YELLOW, "1.0": GONE }),
});

console.log("partículas de Mavuika listas");
