// Genera las partículas propias de Ganyu en RP/particles/waifu/ganyu_*.particle.json
// Uso: node tools/particulas_ganyu.mjs
import { AGE, billboard, once, particle, tint, uv } from "./particulas_lib.mjs";

const WHITE = [0.95, 1.0, 1.0, 1.0];
const ICE = [0.6, 0.88, 1.0, 1.0];
const BLUE = [0.3, 0.6, 0.95, 1.0];
const GONE = [0.3, 0.5, 0.9, 0.0];

// Flecha de escarcha que vuela (dirección v.dx/dy/dz y duración v.life).
particle("ganyu_flecha", "flecha_hielo", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: ["v.dx", "v.dy", "v.dz"] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "v.life" },
  "minecraft:particle_initial_speed": 30,
  "minecraft:particle_appearance_billboard": { size: [0.3, 0.9], facing_camera_mode: "lookat_direction", uv: uv(16) },
});

// Escarcha que deja la flecha / brillos de hielo.
particle("ganyu_brillo", "glow", "particles_add", {
  ...once(10),
  "minecraft:emitter_shape_sphere": { radius: 0.25, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.35 + v.particle_random_1 * 0.2" },
  "minecraft:particle_initial_speed": 1.5,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.16 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": ICE, "1.0": GONE }),
});

// Carga de la flecha: copos que se juntan en el arco.
particle("ganyu_carga", "copo", "particles_blend", {
  ...once(8),
  "minecraft:emitter_shape_sphere": { radius: 1.0, direction: "inwards", surface_only: true },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_initial_speed": 2.5,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_1 * 360", rotation_rate: 180 },
  "minecraft:particle_appearance_billboard": billboard(`0.15 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0.3], "0.6": [1, 1, 1, 1], "1.0": [1, 1, 1, 0.5] }),
});

// Flor de Escarcha: estallido de hielo y copos.
particle("ganyu_flor", "copo", "particles_blend", {
  ...once(30),
  "minecraft:emitter_shape_sphere": { radius: 0.3, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.6 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "5 + v.particle_random_2 * 3",
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_3 * 360", rotation_rate: 240 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -3, 0], linear_drag_coefficient: 2.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.22 * (1 - 0.5 * ${AGE})`),
});
particle("ganyu_onda", "glow", "particles_add", {
  ...once(60),
  "minecraft:emitter_shape_disc": { radius: 0.3, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_speed": 8,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": ICE, "0.8": BLUE, "1.0": GONE }),
});

// Loto de hielo (persistente).
particle("ganyu_loto", "loto_hielo", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": { size: [0.8, 0.8], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Perla Cryo Sagrada (persistente, en el aire).
particle("ganyu_perla", "perla_cryo", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(1.4, "rotate_xyz", 32),
});

// Fragmentos de hielo que caen de la perla.
particle("ganyu_lluvia", "shard", "particles_add", {
  ...once(10),
  "minecraft:emitter_shape_disc": { radius: 4.5, direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 10,
  "minecraft:particle_appearance_billboard": { size: [0.08, 0.5], facing_camera_mode: "lookat_y", uv: uv(16) },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.6": ICE, "1.0": GONE }),
});

// Círculo de escarcha en el suelo (zona de la Lluvia Celestial).
particle("ganyu_zona", "glyph", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.05 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 25 },
  "minecraft:particle_appearance_billboard": billboard(9, "emitter_transform_xz"),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.6, 0.88, 1, 0.6], "0.5": [0.6, 0.88, 1, 0.8], "1.0": [0.6, 0.88, 1, 0.4] }),
});

// Espíritu de qilin: brillo verde-azulado que la envuelve al curarse.
particle("ganyu_qilin", "star", "particles_add", {
  ...once(20),
  "minecraft:emitter_shape_box": { offset: [0, 1, 0], half_dimensions: [0.5, 1, 0.5], direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 1.2,
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.8, 1, 0.95, 1], "0.5": [0.4, 0.9, 0.85, 1], "1.0": [0.3, 0.7, 0.9, 0] }),
});

console.log("partículas de Ganyu listas");
