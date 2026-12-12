// Genera las partículas propias de Sandrone en RP/particles/waifu/san_*.particle.json
// Uso: node tools/particulas_sandrone.mjs
import { AGE, billboard, once, particle, tint, uv } from "./particulas_lib.mjs";

const WHITE = [1, 0.97, 0.9, 1];
const ORANGE = [1, 0.55, 0.2, 1];
const RED = [1, 0.2, 0.15, 1];
const BRASS = [0.85, 0.68, 0.3, 1];
const GONE = [0.6, 0.15, 0.1, 0];

// Llave de cuerda girando en su espalda (persistente, con v.rot).
particle("san_llave", "llave_cuerda", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": { size: ["0.55 * math.abs(math.cos(v.rot))", 0.55], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Engranajes que salen girando (invocar, reparar).
particle("san_engranajes", "gear", "particles_blend", {
  ...once(12),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.6 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 3.5,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 360", rotation_rate: 360 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -5, 0], linear_drag_coefficient: 1.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.25 * (1 - 0.3 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": BRASS, "1.0": [0.85, 0.68, 0.3, 0.6] }),
});

// Engranajes que vuelan HACIA ella (reparación).
particle("san_reparar", "gear", "particles_blend", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 2.5, direction: "inwards", surface_only: true },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_speed": 5,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 360", rotation_rate: 400 },
  "minecraft:particle_appearance_billboard": billboard(0.22),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.85, 0.68, 0.3, 0.3], "0.5": BRASS, "1.0": [1, 0.9, 0.5, 1] }),
});

// Mira láser sobre el objetivo.
particle("san_mira", "mira_laser", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 180 },
  "minecraft:particle_appearance_billboard": billboard(`0.9 * (1.6 - 0.6 * math.min(1, v.particle_age * 4))`, "rotate_xyz", 32),
});

// Mira en el suelo (donde caerán los misiles).
particle("san_mira_suelo", "mira_laser", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 120 },
  "minecraft:particle_appearance_billboard": billboard(2.2, "emitter_transform_xz", 32),
});

// Punto del rayo láser (lo usa beam()).
particle("san_laser", "glow", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.2 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": RED, "1.0": GONE }),
});

// Rayo Aniquilador: el haz grueso (lo usa beam() con muchos puntos).
particle("san_haz", "glow", "particles_add", {
  ...once(3),
  "minecraft:emitter_shape_sphere": { radius: 0.25 },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.35 },
  "minecraft:particle_appearance_billboard": billboard(`0.7 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": ORANGE, "0.7": RED, "1.0": GONE }),
});

// Núcleo de energía que se carga frente a ella.
particle("san_nucleo", "nucleo_alfa", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard("v.size", "rotate_xyz", 32),
});

// Misil que cae.
particle("san_misil", "misil", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_initial_speed": 25,
  "minecraft:particle_appearance_billboard": { size: [0.5, 1.0], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Explosión mecánica (fuego y chispas).
particle("san_explosion", "spark", "particles_add", {
  ...once(40),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.4 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": "6 + v.particle_random_2 * 4",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -6, 0], linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.25 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": ORANGE, "0.7": RED, "1.0": GONE }),
});

console.log("partículas de Sandrone listas");
