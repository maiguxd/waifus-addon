// Genera las partículas propias de Rias Gremory en RP/particles/waifu/rias_*.particle.json
// Uso: node tools/particulas_rias.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const CRIMSON = [0.9, 0.1, 0.18, 1.0];
const DARK = [0.18, 0.0, 0.06, 1.0];
const GONE = [0.3, 0.0, 0.05, 0.0];
const PINK = [1.0, 0.45, 0.5, 1.0];

// Alas de demonio (una por lado; el script las pone detrás de ella).
for (const side of ["izq", "der"]) {
  particle(`rias_ala_${side}`, `ala_demonio_${side}`, "particles_blend", {
    ...once(1),
    "minecraft:emitter_shape_point": {},
    "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
    "minecraft:particle_appearance_billboard": billboard(0.75),
  });
}

// Orbe de destrucción que viaja (estela).
particle("rias_orbe", "orbe_destruccion", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.15 },
  "minecraft:particle_appearance_billboard": billboard(0.45),
});
particle("rias_estela", "glow", "particles_add", {
  ...once(3),
  "minecraft:emitter_shape_sphere": { radius: 0.15, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.35 },
  "minecraft:particle_initial_speed": 0.5,
  "minecraft:particle_appearance_billboard": billboard(`0.22 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "0.4": CRIMSON, "1.0": GONE }),
});

// Aniquilación: lo que toca el orbe se "borra" (chispas que se juntan hacia el centro).
particle("rias_aniquilar", "glow", "particles_add", {
  ...once(26),
  "minecraft:emitter_shape_sphere": { radius: 1.1, surface_only: true, direction: "inwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.45 },
  "minecraft:particle_initial_speed": 2.4,
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": CRIMSON, "0.7": DARK, "1.0": [0.05, 0, 0.02, 0] }),
});

// Esfera de destrucción grande: crece y luego implota (para el Poder de Destrucción).
particle("rias_esfera", "orbe_destruccion", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_appearance_billboard": billboard(`v.particle_age < 0.6 ? (0.6 + v.particle_age * 6.0) : (4.2 * (1 - (v.particle_age - 0.6) / 0.3))`),
});
particle("rias_implosion", "glow", "particles_add", {
  ...once(70),
  "minecraft:emitter_shape_sphere": { radius: 3.2, surface_only: true, direction: "inwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_speed": 6,
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "0.4": CRIMSON, "1.0": DARK }),
});
particle("rias_estallido", "glow", "particles_add", {
  ...once(60),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.5 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": "9 + v.particle_random_2 * 5",
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 * (1 - 0.6 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "0.3": CRIMSON, "0.7": DARK, "1.0": GONE }),
});

// Estrella Extinta: esfera gigante que se carga sobre ella.
particle("rias_estrella", "orbe_destruccion", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(2.6),
});
particle("rias_carga", "glow", "particles_add", {
  ...once(24),
  "minecraft:emitter_shape_sphere": { radius: 3.5, surface_only: true, direction: "inwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 5,
  "minecraft:particle_appearance_billboard": billboard(0.2),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.9, 0.1, 0.18, 0], "0.3": CRIMSON, "1.0": DARK }),
});

// Sello Gremory (círculo mágico carmesí, plano).
particle("rias_sello", "sello_gremory", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.1 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 70 },
  "minecraft:particle_appearance_billboard": billboard(`2.2 * math.min(1, v.particle_age * 8)`, "emitter_transform_xz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.2, 0.3, 0.9], "0.8": [0.9, 0.1, 0.2, 0.9], "1.0": [0.6, 0.0, 0.1, 0.0] }),
});

// Pieza Malvada: peón de ajedrez que baja sobre el aliado.
particle("rias_peon", "textures/items/waifu/peon_ajedrez", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.0 },
  "minecraft:particle_initial_speed": 1.2,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1.2 },
  "minecraft:particle_appearance_billboard": billboard(0.6, "rotate_xyz", 32),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0], "0.2": [1, 1, 1, 1], "0.8": [1, 1, 1, 1], "1.0": [1, 1, 1, 0] }),
});

// Plumas/destellos rojos al reencarnar.
particle("rias_reencarnar", "glow", "particles_add", {
  ...once(30),
  "minecraft:emitter_shape_disc": { radius: 0.8, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 2.2,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1.4 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "0.5": CRIMSON, "1.0": GONE }),
});

console.log("partículas de Rias listas");
