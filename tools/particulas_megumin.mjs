// Genera las partículas propias de Megumin en RP/particles/waifu/megumin_*.particle.json
// Uso: node tools/particulas_megumin.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const WHITE = [1.0, 0.97, 0.9, 1.0];
const YELLOW = [1.0, 0.85, 0.3, 1.0];
const ORANGE = [1.0, 0.45, 0.08, 1.0];
const RED = [0.85, 0.08, 0.05, 1.0];
const DARK = [0.25, 0.02, 0.02, 0.0];

// Círculo mágico grande en el suelo, gira durante el conjuro (9 bloques).
particle("megumin_circulo", "circulo_carmesi", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.1 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 60 },
  "minecraft:particle_appearance_billboard": billboard(`4.5 * math.min(1, v.particle_age * 8)`, "emitter_transform_xz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.25, 0.15, 0.9], "0.8": [1, 0.15, 0.1, 0.9], "1.0": [0.8, 0.05, 0.05, 0.0] }),
});

// Círculos más chicos apilados encima del objetivo.
particle("megumin_circulo_alto", "circulo_carmesi", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.1 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: -90 },
  "minecraft:particle_appearance_billboard": billboard(`2.6 * math.min(1, v.particle_age * 8)`, "emitter_transform_xz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.5, 0.2, 0.9], "0.8": [1, 0.3, 0.1, 0.9], "1.0": [0.8, 0.1, 0.05, 0.0] }),
});

// Sus ojos carmesí brillan mientras conjura.
particle("megumin_ojos", "glow", "particles_add", {
  ...once(2),
  "minecraft:emitter_shape_box": { half_dimensions: [0.12, 0.02, 0.12] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.09),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.1, 0.1, 1], "1.0": [1, 0.1, 0.1, 0.2] }),
});

// Brasas que suben en espiral a su alrededor durante el conjuro.
particle("megumin_canto", "glow", "particles_add", {
  ...once(8),
  "minecraft:emitter_shape_disc": { radius: 1.1, surface_only: true, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.5" },
  "minecraft:particle_initial_speed": 1.6,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 0.8, 0], linear_drag_coefficient: 1 },
  "minecraft:particle_appearance_billboard": billboard(`0.14 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": YELLOW, "0.5": ORANGE, "1.0": DARK }),
});

// Pilar de luz que cae del cielo justo antes de la explosión (20 bloques).
particle("megumin_pilar", "spark", "particles_add", {
  ...once(70),
  "minecraft:emitter_shape_box": { offset: [0, 10, 0], half_dimensions: [0.6, 10, 0.6], direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.3 + v.particle_random_1 * 0.2" },
  "minecraft:particle_initial_speed": 6,
  "minecraft:particle_appearance_billboard": { size: [0.25, 1.2], facing_camera_mode: "lookat_y", uv: { texture_width: 16, texture_height: 16, uv: [0, 0], uv_size: [16, 16] } },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": YELLOW, "1.0": [1, 0.4, 0.1, 0] }),
});

// Destello blanco del centro.
particle("megumin_destello", "glow", "particles_add", {
  ...once(3),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.35 },
  "minecraft:particle_appearance_billboard": billboard(`7 * (0.4 + ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": [1, 0.8, 0.5, 0.8], "1.0": [1, 0.5, 0.2, 0] }),
});

// Bola de fuego que se expande.
particle("megumin_bola", "glow", "particles_add", {
  ...once(140),
  "minecraft:emitter_shape_sphere": { radius: 0.8, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "1.0 + v.particle_random_1 * 0.6" },
  "minecraft:particle_initial_speed": "8 + v.particle_random_2 * 6",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 1.5, 0], linear_drag_coefficient: 2.6 },
  "minecraft:particle_appearance_billboard": billboard(`1.3 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.15": YELLOW, "0.4": ORANGE, "0.7": RED, "1.0": DARK }),
});

// Onda expansiva a ras de suelo.
particle("megumin_onda", "glow", "particles_add", {
  ...once(110),
  "minecraft:emitter_shape_disc": { radius: 0.6, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_speed": 22,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2.4 },
  "minecraft:particle_appearance_billboard": billboard(`0.7 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": YELLOW, "0.5": ORANGE, "1.0": [0.6, 0.15, 0.05, 0] }),
});

// Columna de humo que sube.
particle("megumin_humo_columna", "humo", "particles_blend", {
  ...once(45),
  "minecraft:emitter_shape_disc": { radius: 1.6, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "2.2 + v.particle_random_1 * 1.0" },
  "minecraft:particle_initial_speed": "5 + v.particle_random_2 * 4",
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 0.6 },
  "minecraft:particle_appearance_billboard": billboard(`1.4 + 1.4 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.55, 0.25, 0.15, 0.9], "0.4": [0.3, 0.27, 0.26, 0.8], "1.0": [0.2, 0.2, 0.2, 0] }),
});

// Sombrero del hongo, arriba de la columna.
particle("megumin_humo_hongo", "humo", "particles_blend", {
  ...once(60),
  "minecraft:emitter_shape_disc": { radius: 1.2, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "2.4 + v.particle_random_1 * 1.0" },
  "minecraft:particle_initial_speed": "4 + v.particle_random_2 * 2",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 0.6, 0], linear_drag_coefficient: 0.9 },
  "minecraft:particle_appearance_billboard": billboard(`2.0 + 1.6 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.6, 0.3, 0.15, 0.9], "0.5": [0.33, 0.3, 0.29, 0.75], "1.0": [0.22, 0.22, 0.22, 0] }),
});

// Estela de la bola de fuego carmesí (ataque normal).
particle("megumin_bola_fuego", "glow", "particles_add", {
  ...once(4),
  "minecraft:emitter_shape_sphere": { radius: 0.12, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.35 },
  "minecraft:particle_initial_speed": 0.4,
  "minecraft:particle_appearance_billboard": billboard(`0.32 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": YELLOW, "0.4": ORANGE, "1.0": DARK }),
});

// Impacto de la bola de fuego.
particle("megumin_chispazo", "glow", "particles_add", {
  ...once(22),
  "minecraft:emitter_shape_sphere": { radius: 0.2, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.4 + v.particle_random_1 * 0.2" },
  "minecraft:particle_initial_speed": 4,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.25 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": ORANGE, "1.0": DARK }),
});

// Estrellitas de mareo tras el bastonazo.
particle("megumin_aturdido", "star", "particles_add", {
  ...once(5),
  "minecraft:emitter_shape_disc": { radius: 0.45, surface_only: true, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_speed": 0.3,
  "minecraft:particle_appearance_billboard": billboard(0.18),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.95, 0.4, 1], "1.0": [1, 0.8, 0.2, 0] }),
});

console.log("partículas de Megumin listas");
