// Genera las partículas propias de Zero Two en RP/particles/waifu/zt_*.particle.json
// Uso: node tools/particulas_zero_two.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const WHITE = [1.0, 0.95, 0.95, 1.0];
const PINK = [1.0, 0.55, 0.7, 1.0];
const RED = [0.9, 0.08, 0.15, 1.0];
const GONE = [0.4, 0.02, 0.05, 0.0];

// Cuernos que brillan (dos puntos rojos sobre la cabeza).
particle("zt_cuernos", "glow", "particles_add", {
  ...once(2),
  "minecraft:emitter_shape_box": { half_dimensions: [0.16, 0.02, 0.02] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.12),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.15, 0.2, 1], "1.0": [1, 0.15, 0.2, 0.3] }),
});

// Neblina roja a su alrededor (Modo Franxx / Despertar Oni).
particle("zt_aura", "humo", "particles_blend", {
  ...once(5),
  "minecraft:emitter_shape_disc": { radius: 0.7, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 1.0,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1.2 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 + 0.4 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.9, 0.1, 0.2, 0.0], "0.3": [0.9, 0.1, 0.2, 0.55], "1.0": [0.5, 0.02, 0.08, 0.0] }),
});

// Pluma de las alas de Strelizia (el script las coloca en forma de ala).
particle("zt_pluma", "pluma", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.45),
});

// Plumas que caen al transformarse.
particle("zt_plumas_caen", "pluma", "particles_blend", {
  ...once(16),
  "minecraft:emitter_shape_sphere": { radius: 1.5, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "1.6 + v.particle_random_1 * 0.8" },
  "minecraft:particle_initial_speed": 2,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 360", rotation_rate: "v.particle_random_3 * 200 - 100" },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -1.2, 0], linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(0.35),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 1], "0.8": [1, 1, 1, 1], "1.0": [1, 1, 1, 0] }),
});

// Transformación: columna roja que sube y onda.
particle("zt_transformacion", "glow", "particles_add", {
  ...once(80),
  "minecraft:emitter_shape_disc": { radius: 1.3, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.7 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "9 + v.particle_random_2 * 6",
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.25": PINK, "0.6": RED, "1.0": GONE }),
});

// Lanza de la Reina que cae del cielo (se lanza 10 bloques arriba del objetivo).
particle("zt_lanza", "lanza_reina", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_speed": 32,
  "minecraft:particle_appearance_billboard": { size: [0.7, 3.2], facing_camera_mode: "lookat_y", uv: { texture_width: 16, texture_height: 16, uv: [0, 0], uv_size: [16, 16] } },
});

// Impacto de la lanza: esquirlas rojas y blancas + anillo.
particle("zt_impacto", "shard", "particles_add", {
  ...once(50),
  "minecraft:emitter_shape_disc": { radius: 0.3, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.5 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": "8 + v.particle_random_2 * 5",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 4, 0], linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": PINK, "0.6": RED, "1.0": GONE }),
});

// Estela roja para embestidas y ondas de la lanza.
particle("zt_estela", "glow", "particles_add", {
  ...once(3),
  "minecraft:emitter_shape_sphere": { radius: 0.15, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_initial_speed": 0.4,
  "minecraft:particle_appearance_billboard": billboard(`0.28 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": PINK, "1.0": GONE }),
});

// Corazones para Darling.
particle("zt_corazon", "corazon", "particles_blend", {
  ...once(3),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.0 },
  "minecraft:particle_initial_speed": 1.2,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.28 * (1 - 0.3 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 1], "0.8": [1, 1, 1, 1], "1.0": [1, 1, 1, 0] }),
});

console.log("partículas de Zero Two listas");
