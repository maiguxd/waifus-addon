// Genera las partículas propias de Columbina en RP/particles/waifu/col_*.particle.json
// Uso: node tools/particulas_columbina.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const WHITE = [1, 1, 1, 1];
const LILAC = [0.8, 0.75, 1.0, 1.0];
const PURPLE = [0.5, 0.4, 0.9, 1.0];
const GONE = [0.5, 0.45, 0.9, 0.0];

// Paloma (persistente / también vuela con travel()).
particle("col_paloma", "paloma", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(0.45),
});

// Pluma blanca que vuela (ataque básico, rastro).
particle("col_pluma", "pluma_blanca", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_1 * 360", rotation_rate: 300 },
  "minecraft:particle_appearance_billboard": billboard(0.35),
});

// Plumas que caen suavemente (al cantar, alrededor de ella).
particle("col_plumas", "pluma_blanca", "particles_blend", {
  ...once(8),
  "minecraft:emitter_shape_disc": { radius: 1.6, offset: [0, 2.6, 0], direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "1.4 + v.particle_random_1 * 0.6" },
  "minecraft:particle_initial_speed": 0.3,
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_2 * 360", rotation_rate: 60 },
  "minecraft:particle_motion_dynamic": { linear_acceleration: ["math.sin(v.particle_age * 180) * 0.6", -0.6, 0], linear_drag_coefficient: 0.8 },
  "minecraft:particle_appearance_billboard": billboard(0.18),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 1, 0], "0.15": WHITE, "0.8": WHITE, "1.0": [1, 1, 1, 0] }),
});

// Ondas de canto: notas lilas que se expanden en anillo.
particle("col_canto", "nota", "particles_blend", {
  ...once(24),
  "minecraft:emitter_shape_disc": { radius: 0.5, surface_only: true, offset: [0, 1.3, 0], direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.0 },
  "minecraft:particle_initial_speed": 7,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.3 * (1 - 0.4 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": LILAC, "1.0": GONE }),
});

// Sueño profundo: lunita que flota sobre los dormidos.
particle("col_sueno", "luna_plateada", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(`0.4 + 0.04 * math.sin(v.particle_age * 600)`, "rotate_xyz", 32),
});

// Gran Luna en el cielo (Bendición de la Luna).
particle("col_luna", "luna_plateada", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": billboard(3.5, "rotate_xyz", 32),
});

// Rayos de luz de luna que bajan.
particle("col_rayos", "glow", "particles_add", {
  ...once(10),
  "minecraft:emitter_shape_disc": { radius: 6, direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.7 },
  "minecraft:particle_initial_speed": 8,
  "minecraft:particle_appearance_billboard": { size: [0.08, 0.9], facing_camera_mode: "lookat_y", uv: { texture_width: 16, texture_height: 16, uv: [0, 0], uv_size: [16, 16] } },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": LILAC, "1.0": GONE }),
});

// Círculo lunar en el suelo.
particle("col_circulo", "glyph", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.05 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: -20 },
  "minecraft:particle_appearance_billboard": billboard(12, "emitter_transform_xz"),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.8, 0.75, 1, 0.5], "0.5": [0.8, 0.75, 1, 0.75], "1.0": [0.8, 0.75, 1, 0.4] }),
});

// Brillos lilas (impactos, curación).
particle("col_brillo", "star", "particles_add", {
  ...once(12),
  "minecraft:emitter_shape_sphere": { radius: 0.3, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.5 + v.particle_random_1 * 0.3" },
  "minecraft:particle_initial_speed": 2,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 1, 0], linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(`0.16 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": LILAC, "0.8": PURPLE, "1.0": GONE }),
});

console.log("partículas de Columbina listas");
