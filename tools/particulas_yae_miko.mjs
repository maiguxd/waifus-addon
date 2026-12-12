// Genera las partículas propias de Yae Miko en RP/particles/waifu/yae_*.particle.json
// Uso: node tools/particulas_yae_miko.mjs
import { AGE, billboard, once, particle, tint, uv } from "./particulas_lib.mjs";

const WHITE = [1.0, 0.95, 1.0, 1.0];
const PINK = [1.0, 0.5, 0.85, 1.0];
const VIOLET = [0.6, 0.25, 0.95, 1.0];
const GONE = [0.5, 0.1, 0.6, 0.0];

// Tótem Sesshou Sakura (persistente: el script lo vuelve a lanzar cada 5 ticks).
particle("yae_totem", "totem_sakura", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": { size: [0.55, 0.55], facing_camera_mode: "lookat_y", uv: uv(16) },
});

// Chispas rosas del tótem al disparar / al pegar.
particle("yae_chispa", "spark", "particles_add", {
  ...once(14),
  "minecraft:emitter_shape_sphere": { radius: 0.2, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.3 + v.particle_random_1 * 0.2" },
  "minecraft:particle_initial_speed": 4,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": PINK, "1.0": GONE }),
});

// Rastro del rayo del tótem (lo usa beam()).
particle("yae_haz", "glow", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.25 },
  "minecraft:particle_appearance_billboard": billboard(`0.22 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": PINK, "1.0": GONE }),
});

// Tenko: rayo gigante que cae del cielo (alto y delgado, siempre de pie).
particle("yae_tenko", "rayo_sakura", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.45 },
  "minecraft:particle_appearance_billboard": {
    size: [`1.4 * (1 - 0.5 * ${AGE})`, 9],
    facing_camera_mode: "lookat_y",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": PINK, "1.0": [0.7, 0.3, 1, 0] }),
});

// Onda en el suelo donde cae el Tenko.
particle("yae_onda", "glow", "particles_add", {
  ...once(60),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.55 },
  "minecraft:particle_initial_speed": 11,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3.2 },
  "minecraft:particle_appearance_billboard": billboard(`0.35 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.35": PINK, "0.7": VIOLET, "1.0": GONE }),
});

// Zorro kitsune (vuela con travel(); también es la ilusión del Engaño).
particle("yae_zorro", "zorro_kitsune", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.6),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0.95], "1.0": [1, 1, 1, 0.7] }),
});

// Fuego de zorro (llamitas rosas que deja el zorro).
particle("yae_fuego_zorro", "glow", "particles_add", {
  ...once(4),
  "minecraft:emitter_shape_sphere": { radius: 0.15 },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 1.5, 0] },
  "minecraft:particle_appearance_billboard": billboard(`0.15 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "1.0": GONE }),
});

// Pétalos de sakura que caen a su alrededor.
particle("yae_petalos", "petalo_sakura", "particles_blend", {
  ...once(6),
  "minecraft:emitter_shape_disc": { radius: 2, offset: [0, 2.6, 0], direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "1.4 + v.particle_random_1 * 0.6" },
  "minecraft:particle_initial_speed": 0.4,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 360", rotation_rate: 90 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: ["math.sin(v.particle_age * 200) * 0.8", -0.8, 0], linear_drag_coefficient: 0.6 },
  "minecraft:particle_appearance_billboard": billboard(0.13),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0], "0.15": [1, 1, 1, 1], "0.8": [1, 1, 1, 1], "1.0": [1, 1, 1, 0] }),
});

// Estallido de pétalos y rayo (ilusión que explota, invocar tótem).
particle("yae_estallido", "petalo_sakura", "particles_blend", {
  ...once(30),
  "minecraft:emitter_shape_sphere": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.7 + v.particle_random_1 * 0.5" },
  "minecraft:particle_initial_speed": "5 + v.particle_random_2 * 3",
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_3 * 360", rotation_rate: 200 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -2, 0], linear_drag_coefficient: 2.2 },
  "minecraft:particle_appearance_billboard": billboard(`0.18 * (1 - 0.4 * ${AGE})`),
});

// Sello de Kagura en el suelo (círculo rosa plano bajo el tótem / bajo ella).
particle("yae_sello", "glyph", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.8 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 90 },
  "minecraft:particle_appearance_billboard": billboard(`2.2 * math.min(1, v.particle_age * 6)`, "emitter_transform_xz"),
  "minecraft:particle_appearance_tinting": tint({ "0.0": PINK, "0.7": [1, 0.5, 0.85, 0.8], "1.0": GONE }),
});

console.log("partículas de Yae Miko listas");
