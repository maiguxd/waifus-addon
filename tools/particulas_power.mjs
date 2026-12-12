// Genera las partículas propias de Power en RP/particles/waifu/power_*.particle.json
// Uso: node tools/particulas_power.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const BRIGHT = [1.0, 0.25, 0.3, 1.0];
const BLOOD = [0.7, 0.03, 0.1, 1.0];
const GONE = [0.35, 0.0, 0.05, 0.0];

const UV16 = { texture_width: 16, texture_height: 16, uv: [0, 0], uv_size: [16, 16] };

// Lanza de sangre que vuela: el script pasa la dirección (v.dx, v.dy, v.dz) y la duración (v.life).
particle("power_lanza", "lanza_sangre", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: ["v.dx", "v.dy", "v.dz"] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "v.life" },
  "minecraft:particle_initial_speed": 26,
  "minecraft:particle_appearance_billboard": { size: [0.3, 1.0], facing_camera_mode: "lookat_direction", uv: UV16 },
});

// Salpicadura de sangre.
particle("power_salpicadura", "drop", "particles_blend", {
  ...once(16),
  "minecraft:emitter_shape_sphere": { radius: 0.2, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.5 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 4,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -14, 0], linear_drag_coefficient: 1 },
  "minecraft:particle_appearance_billboard": billboard(0.14),
  "minecraft:particle_appearance_tinting": tint({ "0.0": BRIGHT, "0.5": BLOOD, "1.0": GONE }),
});

// Púa de sangre que brota del suelo.
particle("power_pua", "pua_sangre", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.8 },
  "minecraft:particle_appearance_billboard": {
    size: [0.55, `1.1 * math.min(1, v.particle_age * 12) * (v.particle_age > 0.6 ? (1 - (v.particle_age - 0.6) * 5) : 1)`],
    facing_camera_mode: "lookat_y",
    uv: UV16,
  },
});

// Martillo gigante que cae del cielo (se lanza 9 bloques arriba).
particle("power_martillo", "martillo_sangre_gigante", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": { direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_speed": 30,
  "minecraft:particle_appearance_billboard": { size: [1.5, 1.5], facing_camera_mode: "lookat_y", uv: UV16 },
});

// Onda de sangre en el suelo (martillazo).
particle("power_onda", "glow", "particles_add", {
  ...once(70),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 13,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": BRIGHT, "0.4": BLOOD, "1.0": GONE }),
});

// Coraza Carmesí: destellos rojos sobre su cuerpo.
particle("power_coraza", "shard", "particles_add", {
  ...once(5),
  "minecraft:emitter_shape_box": { offset: [0, 1, 0], half_dimensions: [0.35, 0.9, 0.35] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.35 },
  "minecraft:particle_appearance_billboard": billboard(`0.16 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.6, 0.6, 1], "0.5": BRIGHT, "1.0": GONE }),
});

// Modo Demonio (frenesí): neblina roja oscura y gotas.
particle("power_aura", "humo", "particles_blend", {
  ...once(4),
  "minecraft:emitter_shape_disc": { radius: 0.6, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.7 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 0.9,
  "minecraft:particle_appearance_billboard": billboard(`0.35 + 0.35 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.5, 0.0, 0.05, 0.0], "0.3": [0.5, 0.0, 0.05, 0.6], "1.0": [0.25, 0.0, 0.03, 0.0] }),
});

// Sangre que viaja de la víctima a Power (beber sangre).
particle("power_beber", "glow", "particles_add", {
  ...once(2),
  "minecraft:emitter_shape_sphere": { radius: 0.1, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_speed": 0.3,
  "minecraft:particle_appearance_billboard": billboard(`0.16 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": BRIGHT, "1.0": GONE }),
});

// "¡Inclínense!": estrellitas doradas sobre su cabeza.
particle("power_ego", "star", "particles_add", {
  ...once(10),
  "minecraft:emitter_shape_disc": { radius: 0.5, surface_only: true, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_speed": 1.4,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 1.5, 0], linear_drag_coefficient: 1.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.2 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 0.9, 0.3, 1], "1.0": [1, 0.4, 0.3, 0] }),
});

console.log("partículas de Power listas");
