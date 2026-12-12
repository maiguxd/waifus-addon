// Genera las partículas propias de Hu Tao en RP/particles/waifu/hutao_*.particle.json
// Uso: node tools/particulas_hu_tao.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const YELLOW = [1.0, 0.85, 0.4, 1.0];
const ORANGE = [1.0, 0.45, 0.1, 1.0];
const RED = [0.85, 0.1, 0.08, 1.0];
const GONE = [0.4, 0.05, 0.02, 0.0];

// Fantasmita Boo Tao (el script lo hace flotar a su alrededor).
particle("hutao_fantasma", "fantasma", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.35),
});

// Alma que sube y se va (al morir un enemigo cerca).
particle("hutao_alma", "fantasma", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.6 },
  "minecraft:particle_initial_speed": 1.6,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 0.6 },
  "minecraft:particle_appearance_billboard": billboard(`0.35 * (1 - 0.3 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0.9], "0.7": [1, 1, 1, 0.8], "1.0": [1, 1, 1, 0] }),
});

// Mariposas carmesí que la rodean en Paramita Papilio.
particle("hutao_mariposas", "butterfly", "particles_blend", {
  ...once(3),
  "minecraft:emitter_shape_disc": { radius: 0.8, surface_only: true, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 1.0,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 40 - 20", rotation_rate: 0 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 0.6, 0], linear_drag_coefficient: 1 },
  "minecraft:particle_appearance_billboard": billboard(`0.2 * (1 - 0.4 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.5, 0.3, 1], "0.5": [0.95, 0.15, 0.15, 1], "1.0": [0.6, 0.05, 0.05, 0] }),
});

// Flor de Sangre sobre el enemigo (se vuelve a lanzar cada segundo).
particle("hutao_flor", "flor_sangre", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.05 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 40 },
  "minecraft:particle_appearance_billboard": billboard(`0.35 + 0.05 * math.sin(v.particle_age * 720)`),
});

// Llamas de pyro (golpes, estallidos).
particle("hutao_llamas", "glow", "particles_add", {
  ...once(22),
  "minecraft:emitter_shape_sphere": { radius: 0.3, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.4 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 3,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 3, 0], linear_drag_coefficient: 2.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.25 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": YELLOW, "0.35": ORANGE, "0.7": RED, "1.0": GONE }),
});

// Anillo de fuego al girar (Danza de la Mariposa).
particle("hutao_giro", "glow", "particles_add", {
  ...once(50),
  "minecraft:emitter_shape_disc": { radius: 0.5, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_speed": 8,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 2, 0], linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": YELLOW, "0.4": ORANGE, "1.0": GONE }),
});

// Espíritu Calmante: fantasmas de fuego que salen disparados.
particle("hutao_espiritu", "fantasma", "particles_blend", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 0.6, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "6 + v.particle_random_2 * 3",
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2.2 },
  "minecraft:particle_appearance_billboard": billboard(`0.45 * (1 - 0.4 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.9, 0.6, 1], "0.5": [1, 0.6, 0.3, 0.9], "1.0": [1, 0.3, 0.1, 0] }),
});
particle("hutao_estallido", "glow", "particles_add", {
  ...once(90),
  "minecraft:emitter_shape_sphere": { radius: 0.6, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.7 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "8 + v.particle_random_2 * 5",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 2, 0], linear_drag_coefficient: 2.6 },
  "minecraft:particle_appearance_billboard": billboard(`0.5 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": YELLOW, "0.3": ORANGE, "0.65": RED, "1.0": GONE }),
});

// Costo de vida de Paramita: llamita roja que sale de su pecho.
particle("hutao_coste", "glow", "particles_add", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 0.2, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 1.5,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 2.5, 0], linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.3, 0.3, 1], "1.0": [0.6, 0, 0, 0] }),
});

console.log("partículas de Hu Tao listas");
