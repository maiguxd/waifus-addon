// Genera las partículas propias de Citlali en RP/particles/waifu/cit_*.particle.json
// Uso: node tools/particulas_citlali.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const WHITE = [0.95, 1.0, 1.0, 1.0];
const CYAN = [0.5, 0.9, 1.0, 1.0];
const VIOLET = [0.55, 0.4, 0.85, 1.0];
const GONE = [0.3, 0.3, 0.7, 0.0];

// Itzpapa (persistente: el script la mueve).
particle("cit_itzpapa", "itzpapa", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.6),
});

// Fuego de ópalo alrededor de Itzpapa (modo ataque).
particle("cit_opalo", "glow", "particles_add", {
  ...once(6),
  "minecraft:emitter_shape_sphere": { radius: 0.35, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_initial_speed": 0.8,
  "minecraft:particle_appearance_billboard": billboard(`0.15 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": CYAN, "0.8": VIOLET, "1.0": GONE }),
});

// Escudo de ópalo sobre un aliado (persistente).
particle("cit_escudo", "escudo_opalo", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(1.6, "rotate_xyz", 32),
});

// Aparece el escudo: destello hexagonal que crece.
particle("cit_escudo_nuevo", "escudo_opalo", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_appearance_billboard": billboard(`1.0 + 1.4 * ${AGE}`, "rotate_xyz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 1], "1.0": [1, 1, 1, 0] }),
});

// Cráneo espiritual (vuela con travel()).
particle("cit_craneo", "craneo_obsidiana", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.7),
});

// Escarcha (rastro, impactos).
particle("cit_escarcha", "shard", "particles_add", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 0.3, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.4 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 3,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 360", rotation_rate: 200 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -4, 0], linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.16 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": CYAN, "1.0": GONE }),
});

// Explosión de cráneo / tormenta.
particle("cit_estallido", "glow", "particles_add", {
  ...once(70),
  "minecraft:emitter_shape_sphere": { radius: 0.5, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.6 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": "7 + v.particle_random_2 * 4",
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2.6 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": CYAN, "0.7": VIOLET, "1.0": GONE }),
});

// Tormenta de hielo: remolino que gira hacia afuera.
particle("cit_tormenta", "copo", "particles_blend", {
  ...once(60),
  "minecraft:emitter_shape_disc": { radius: 1, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.0 },
  "minecraft:particle_initial_speed": 9,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_1 * 360", rotation_rate: 300 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 2, 0], linear_drag_coefficient: 1.8 },
  "minecraft:particle_appearance_billboard": billboard(`0.25 * (1 - 0.5 * ${AGE})`),
});

// Brillitos de "modo gamer" (cuando está tranquila contigo).
particle("cit_gamer", "star", "particles_add", {
  ...once(4),
  "minecraft:emitter_shape_sphere": { radius: 0.2, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 1,
  "minecraft:particle_appearance_billboard": billboard(`0.14 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.6, 0.9, 1], "0.5": [0.6, 0.9, 1, 1], "1.0": [0.6, 0.9, 1, 0] }),
});

console.log("partículas de Citlali listas");
