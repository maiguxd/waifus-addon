// Genera las partículas propias de Varesa en RP/particles/waifu/var_*.particle.json
// Uso: node tools/particulas_varesa.mjs
import { AGE, billboard, once, particle, tint, uv } from "./particulas_lib.mjs";

const WHITE = [1, 0.97, 1, 1];
const VIOLET = [0.75, 0.45, 1, 1];
const PINK = [1, 0.55, 0.78, 1];
const DEEP = [0.45, 0.2, 0.75, 1];
const GONE = [0.45, 0.2, 0.75, 0];

// Puño de rayo que vuela hacia el enemigo.
particle("var_puno", "puno_rayo", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.25 },
  "minecraft:particle_appearance_billboard": billboard(0.8),
});

// Golpe de puño: chispas moradas.
particle("var_golpe", "spark", "particles_add", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 0.2, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.25 + v.particle_random_1 * 0.2" },
  "minecraft:particle_initial_speed": 6,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.2 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": VIOLET, "1.0": GONE }),
});

// ¡KABLAM! de cómic.
particle("var_kablam", "kablam", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_1 * 40 - 20", rotation_rate: 0 },
  "minecraft:particle_appearance_billboard": billboard(`v.size * (0.6 + 0.6 * math.min(1, v.particle_age * 8))`, "rotate_xyz", 32),
});

// Máscara del Héroe Enmascarado sobre su cabeza (persistente).
particle("var_mascara", "mascara_heroe", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.6),
});

// Aura de Pasión Ardiente (fuego morado que sube).
particle("var_aura", "llama", "particles_add", {
  ...once(5),
  "minecraft:emitter_shape_box": { half_dimensions: [0.35, 0.9, 0.35], direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.4 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 1.5,
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "0.5": VIOLET, "1.0": GONE }),
});

// Rayo vertical de la caída.
particle("var_rayo", "glow", "particles_add", {
  ...once(30),
  "minecraft:emitter_shape_box": { half_dimensions: [0.15, 4, 0.15] },
  "minecraft:emitter_local_space": { position: true, rotation: false },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(`0.5 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": VIOLET, "1.0": GONE }),
});

// Onda de choque en el suelo (anillo que se expande).
particle("var_onda", "glow", "particles_add", {
  ...once(60),
  "minecraft:emitter_shape_disc": { radius: 0.5, surface_only: true, direction: "outwards", plane_normal: "y" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_speed": "v.size * 2",
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1 },
  "minecraft:particle_appearance_billboard": billboard(`0.45 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": PINK, "0.7": VIOLET, "1.0": GONE }),
});

// Estela del salto (chispas que caen detrás).
particle("var_estela", "spark", "particles_add", {
  ...once(4),
  "minecraft:emitter_shape_sphere": { radius: 0.3 },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -3, 0] },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "1.0": GONE }),
});

// Patada voladora: estrellas de rayo en espiral.
particle("var_patada", "star", "particles_add", {
  ...once(16),
  "minecraft:emitter_shape_sphere": { radius: 0.6, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 4,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_1 * 360", rotation_rate: 300 },
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": DEEP, "1.0": GONE }),
});

// Merienda: fruta tropical y corazoncitos.
particle("var_fruta", "textures/items/waifu/fruta_tropical", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.8 },
  "minecraft:particle_initial_speed": 0.6,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 1, 0] },
  "minecraft:particle_appearance_billboard": { size: [0.35, 0.35], facing_camera_mode: "rotate_xyz", uv: uv(16) },
});

console.log("partículas de Varesa listas");
