// Genera las partículas propias de Mona en RP/particles/waifu/mona_*.particle.json
// Uso: node tools/particulas_mona.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const WHITE = [1, 1, 1, 1];
const AQUA = [0.45, 0.8, 1.0, 1.0];
const VIOLET = [0.6, 0.45, 1.0, 1.0];
const GONE = [0.4, 0.3, 0.9, 0.0];

// Orbe de agua astral que vuela (ataque básico).
particle("mona_orbe", "glow", "particles_add", {
  ...once(2),
  "minecraft:emitter_shape_sphere": { radius: 0.1 },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(`0.35 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": AQUA, "1.0": GONE }),
});

// Estrellas astrales (rastro, impactos, constelación).
particle("mona_estrellas", "estrella_astral", "particles_add", {
  ...once(6),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.5 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 1.5,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 90", rotation_rate: 90 },
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.2 * (1 - 0.6 * ${AGE})`, "rotate_xyz", 32),
});

// Constelación que gira sobre su cabeza (persistente).
particle("mona_constelacion", "estrella_astral", "particles_add", {
  ...once(5),
  "minecraft:emitter_shape_disc": { radius: 0.6, surface_only: true, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.1, "rotate_xyz", 32),
});

// Marca del Presagio sobre el enemigo (persistente).
particle("mona_presagio", "presagio_mona", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.6, "rotate_xyz", 32),
});

// Burbuja ilusoria que atrapa (persistente, morada).
particle("mona_burbuja", "burbuja", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(1.9),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.8, 0.7, 1, 0.75], "1.0": [0.8, 0.7, 1, 0.75] }),
});

// Estallido de agua astral (burbujas, ilusión).
particle("mona_estallido", "drop", "particles_blend", {
  ...once(50),
  "minecraft:emitter_shape_sphere": { radius: 0.5, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.6 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "6 + v.particle_random_2 * 4",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -9, 0], linear_drag_coefficient: 1.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - 0.4 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": AQUA, "0.7": VIOLET, "1.0": GONE }),
});
particle("mona_onda", "glow", "particles_add", {
  ...once(70),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 10,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.35": AQUA, "0.75": VIOLET, "1.0": GONE }),
});

// Círculo astrológico en el suelo (Reflejo Estelar).
particle("mona_circulo", "presagio_mona", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.0 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 40 },
  "minecraft:particle_appearance_billboard": billboard(`7 * math.min(1, v.particle_age * 5)`, "emitter_transform_xz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0.9], "0.8": [1, 1, 1, 0.8], "1.0": [1, 1, 1, 0] }),
});

// Torrente Ilusorio: rastro de agua cuando se vuelve agua y se desliza.
particle("mona_torrente", "drop", "particles_blend", {
  ...once(8),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 1.5,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -6, 0] },
  "minecraft:particle_appearance_billboard": billboard(`0.16 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": AQUA, "1.0": [0.4, 0.7, 1, 0] }),
});

console.log("partículas de Mona listas");
