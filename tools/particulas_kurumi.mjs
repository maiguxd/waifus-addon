// Genera las partículas propias de Kurumi en RP/particles/waifu/kurumi_*.particle.json
// Uso: node tools/particulas_kurumi.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const GOLD = [1.0, 0.8, 0.35, 1.0];
const RED = [0.8, 0.05, 0.12, 1.0];
const BLACK = [0.06, 0.02, 0.05, 1.0];
const GONE = [0.1, 0.02, 0.05, 0.0];

// Reloj Zafkiel gigante detrás de ella (se vuelve a lanzar cada 0.25 s).
particle("kurumi_reloj", "reloj_zafkiel", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(1.5, "rotate_xyz", 32),
});
// Manecillas: el script les pasa el ángulo en v.rot (giran como reloj, o al revés con Dalet).
for (const [id, size] of [["kurumi_manecilla_h", 0.95], ["kurumi_manecilla_m", 1.35]]) {
  particle(id, "manecilla", "particles_blend", {
    ...once(1),
    "minecraft:emitter_shape_point": {},
    "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
    "minecraft:particle_initial_spin": { rotation: "v.rot", rotation_rate: 0 },
    "minecraft:particle_appearance_billboard": billboard(size),
  });
}

// Bala que viaja (punto dorado y humo).
particle("kurumi_bala", "bala", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.12 },
  "minecraft:particle_appearance_billboard": billboard(0.16),
});
particle("kurumi_humo", "humo", "particles_blend", {
  ...once(2),
  "minecraft:emitter_shape_sphere": { radius: 0.08, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_speed": 0.3,
  "minecraft:particle_appearance_billboard": billboard(`0.12 + 0.15 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.35, 0.3, 0.32, 0.6], "1.0": [0.3, 0.3, 0.3, 0] }),
});

// Fogonazo al disparar.
particle("kurumi_fogonazo", "glow", "particles_add", {
  ...once(10),
  "minecraft:emitter_shape_sphere": { radius: 0.05, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.15 },
  "minecraft:particle_initial_speed": 3,
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 0.8, 1], "0.5": GOLD, "1.0": [1, 0.4, 0.1, 0] }),
});

// Ciudad del Tiempo Devorador: sombra negra sobre el suelo (8 bloques).
particle("kurumi_sombra", "humo", "particles_blend", {
  ...once(55),
  "minecraft:emitter_shape_disc": { radius: 8, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.2 },
  "minecraft:particle_initial_speed": 0,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_1 * 360", rotation_rate: 0 },
  "minecraft:particle_appearance_billboard": billboard(1.4, "emitter_transform_xz"),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.05, 0.0, 0.03, 0.0], "0.2": [0.05, 0.0, 0.03, 0.85], "0.8": [0.08, 0.0, 0.04, 0.85], "1.0": [0.08, 0.0, 0.04, 0.0] }),
});

// Manos de sombra que salen del suelo.
particle("kurumi_mano", "mano_sombra", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_speed": 1.6,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2.5 },
  "minecraft:particle_appearance_billboard": billboard(0.45, "lookat_y"),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0], "0.2": [1, 1, 1, 1], "0.75": [1, 1, 1, 1], "1.0": [1, 1, 1, 0] }),
});

// Tiempo robado que viaja del enemigo a Kurumi.
particle("kurumi_drenar", "glow", "particles_add", {
  ...once(2),
  "minecraft:emitter_shape_sphere": { radius: 0.1, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_speed": 0.3,
  "minecraft:particle_appearance_billboard": billboard(`0.14 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": RED, "1.0": GONE }),
});

// Alef: chispas doradas a su alrededor (acelerada).
particle("kurumi_alef", "spark", "particles_add", {
  ...once(6),
  "minecraft:emitter_shape_box": { offset: [0, 1, 0], half_dimensions: [0.35, 0.9, 0.35], direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.5 },
  "minecraft:particle_initial_speed": 0.8,
  "minecraft:particle_appearance_billboard": billboard(`0.12 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": GOLD, "1.0": [1, 0.8, 0.35, 0] }),
});

// Zayin: relojito gris sobre el enemigo detenido.
particle("kurumi_parado", "reloj_zafkiel", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.45, "rotate_xyz", 32),
  "minecraft:particle_appearance_tinting": { color: [0.65, 0.65, 0.7, 0.9] },
});

// Dalet: chispas que regresan (el tiempo retrocede) y curan.
particle("kurumi_dalet", "spark", "particles_add", {
  ...once(30),
  "minecraft:emitter_shape_sphere": { radius: 1.6, surface_only: true, direction: "inwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 2.6,
  "minecraft:particle_appearance_billboard": billboard(0.14),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.5, 1, 0.7, 0], "0.3": [0.6, 1, 0.6, 1], "1.0": GOLD }),
});

// Humo de sombra al salir los clones (Het).
particle("kurumi_sombra_burst", "humo", "particles_blend", {
  ...once(18),
  "minecraft:emitter_shape_disc": { radius: 0.6, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.8 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 2,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 + 0.3 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.1, 0.0, 0.06, 0.9], "1.0": [0.1, 0.0, 0.06, 0] }),
});

console.log("partículas de Kurumi listas");
