// Genera las partículas propias de Arlecchino en RP/particles/waifu/arle_*.particle.json
// Uso: node tools/particulas_arlecchino.mjs
import { AGE, billboard, once, particle, tint, uv } from "./particulas_lib.mjs";

const PALE = [1.0, 0.7, 0.65, 1.0];
const RED = [0.95, 0.1, 0.15, 1.0];
const DARK = [0.35, 0.0, 0.05, 1.0];
const GONE = [0.1, 0.0, 0.0, 0.0];

// Marca de la Directiva sobre el enemigo (persistente).
particle("arle_marca", "marca_directiva", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 + 0.04 * math.sin(v.particle_age * 900)`),
});

// Corte en media luna roja (barrido de la guadaña).
particle("arle_corte", "crescent", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.35 },
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_1 * 60 - 30", rotation_rate: 0 },
  "minecraft:particle_appearance_billboard": billboard(`2.6 * (0.7 + 0.3 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PALE, "0.3": RED, "1.0": GONE }),
});

// Llamas carmesí y negras.
particle("arle_llamas", "llama", "particles_blend", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.45 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 3,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 3, 0], linear_drag_coefficient: 2.5 },
  "minecraft:particle_appearance_billboard": { size: [`0.3 * (1 - 0.5 * ${AGE})`, `0.4 * (1 - 0.5 * ${AGE})`], facing_camera_mode: "lookat_y", uv: uv(16) },
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.35, 0.4, 1], "0.5": [0.8, 0.05, 0.1, 1], "1.0": [0.15, 0, 0.02, 0] }),
});

// Lazo de Vida: neblina roja y negra a su alrededor.
particle("arle_lazo", "humo", "particles_blend", {
  ...once(3),
  "minecraft:emitter_shape_disc": { radius: 0.5, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.6 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 1,
  "minecraft:particle_appearance_billboard": billboard(`0.3 + 0.3 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.7, 0.0, 0.08, 0.0], "0.3": [0.7, 0.0, 0.08, 0.6], "1.0": [0.1, 0.0, 0.02, 0.0] }),
});

// La deuda viaja de la marca hacia ella (beam).
particle("arle_absorber", "glow", "particles_add", {
  ...once(2),
  "minecraft:emitter_shape_sphere": { radius: 0.1 },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": RED, "1.0": GONE }),
});

// Guadaña girando a su alrededor (Danza de la Guadaña, persistente con v.rot).
particle("arle_guadana", "guadana_roja", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_spin": { rotation: "v.rot", rotation_rate: 0 },
  "minecraft:particle_appearance_billboard": billboard(1.1),
});

// Luna Carmesí en el cielo (Balemoon).
particle("arle_luna", "luna_carmesi", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.8 },
  "minecraft:particle_appearance_billboard": billboard(`4.5 * math.min(1, v.particle_age * 2.5)`, "rotate_xyz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0], "0.15": [1, 1, 1, 1], "0.8": [1, 1, 1, 1], "1.0": [1, 1, 1, 0] }),
});

// Onda carmesí en el suelo.
particle("arle_onda", "glow", "particles_add", {
  ...once(90),
  "minecraft:emitter_shape_disc": { radius: 0.5, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.7 },
  "minecraft:particle_initial_speed": 12,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 1, 0], linear_drag_coefficient: 2.4 },
  "minecraft:particle_appearance_billboard": billboard(`0.45 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PALE, "0.3": RED, "0.7": DARK, "1.0": GONE }),
});

console.log("partículas de Arlecchino listas");
