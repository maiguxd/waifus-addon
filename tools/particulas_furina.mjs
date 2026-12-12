// Genera las partículas propias de Furina en RP/particles/waifu/furina_*.particle.json
// Uso: node tools/particulas_furina.mjs
import { AGE, billboard, once, particle, tint } from "./particulas_lib.mjs";

const WHITE = [0.92, 0.98, 1.0, 1.0];
const AQUA = [0.45, 0.85, 1.0, 1.0];
const BLUE = [0.2, 0.55, 0.95, 1.0];
const GONE = [0.15, 0.4, 0.85, 0.0];
const GOLD = [1.0, 0.85, 0.35, 1.0];

// Invocaciones: se vuelven a lanzar cada 0.25 s en su órbita, con un vaivén.
for (const [id, size] of [["furina_usher", 0.6], ["furina_caballito", 0.6], ["furina_cangrejo", 0.6], ["furina_cantante", 0.95]]) {
  particle(id, id, "particles_blend", {
    ...once(1),
    "minecraft:emitter_shape_point": {},
    "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
    "minecraft:particle_appearance_billboard": billboard(size),
  });
}

// Disparo de burbuja (estela).
particle("furina_burbuja", "burbuja", "particles_blend", {
  ...once(2),
  "minecraft:emitter_shape_sphere": { radius: 0.1, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_initial_speed": 0.3,
  "minecraft:particle_appearance_billboard": billboard(`0.22 + 0.1 * ${AGE}`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": AQUA, "1.0": [0.45, 0.85, 1.0, 0.0] }),
});

// Burbujas que revientan al pegar.
particle("furina_estallido", "burbuja", "particles_blend", {
  ...once(12),
  "minecraft:emitter_shape_sphere": { radius: 0.3, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.35 + v.particle_random_1 * 0.25" },
  "minecraft:particle_initial_speed": 2.5,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 3 },
  "minecraft:particle_appearance_billboard": billboard(`0.25 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": AQUA, "1.0": GONE }),
});

// Golpe del cangrejo: anillo de agua en el suelo.
particle("furina_golpe_cangrejo", "drop", "particles_blend", {
  ...once(36),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 7,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -6, 0], linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": billboard(0.2),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": BLUE, "1.0": GONE }),
});

// Curación: notas y burbujas que suben.
particle("furina_curacion", "nota", "particles_blend", {
  ...once(4),
  "minecraft:emitter_shape_disc": { radius: 0.5, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_speed": 1.4,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1.2 },
  "minecraft:particle_appearance_billboard": billboard(0.22),
  "minecraft:particle_appearance_tinting": tint({ "0.0": AQUA, "0.7": [0.6, 1.0, 0.85, 1.0], "1.0": [0.6, 1.0, 0.85, 0.0] }),
});

// Confeti de colores para "¡Que el pueblo celebre!".
particle("furina_confeti", "confeti", "particles_blend", {
  ...once(110),
  "minecraft:emitter_shape_sphere": { radius: 0.5, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "2.0 + v.particle_random_1 * 1.2" },
  "minecraft:particle_initial_speed": "7 + v.particle_random_2 * 5",
  "minecraft:particle_initial_spin": { rotation: "v.particle_random_3 * 360", rotation_rate: "v.particle_random_1 * 600 - 300" },
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -5, 0], linear_drag_coefficient: 1.8 },
  "minecraft:particle_appearance_billboard": billboard(0.22),
  "minecraft:particle_appearance_tinting": {
    color: ["0.4 + v.particle_random_1 * 0.6", "0.4 + v.particle_random_2 * 0.6", "0.5 + v.particle_random_3 * 0.5", "1.0 - math.max(0, v.particle_age / v.particle_lifetime - 0.7) * 3.3"],
  },
});

// Foco de escenario sobre Furina: columna de luz.
particle("furina_foco", "glow", "particles_add", {
  ...once(40),
  "minecraft:emitter_shape_box": { offset: [0, 6, 0], half_dimensions: [0.9, 6, 0.9], direction: [0, -1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.9 },
  "minecraft:particle_initial_speed": 0.8,
  "minecraft:particle_appearance_billboard": billboard(0.35),
  "minecraft:particle_appearance_tinting": tint({ "0.0": [1, 1, 0.9, 0], "0.3": [1, 1, 0.9, 0.5], "1.0": [0.8, 0.9, 1, 0] }),
});

// Ola de agua que sale del escenario.
particle("furina_ola", "drop", "particles_blend", {
  ...once(80),
  "minecraft:emitter_shape_disc": { radius: 0.6, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.8 },
  "minecraft:particle_initial_speed": 14,
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, 3, 0], linear_drag_coefficient: 2.5 },
  "minecraft:particle_appearance_billboard": billboard(`0.35 * (1 - 0.5 * ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": AQUA, "1.0": GONE }),
});

// Espina de agua que brota del suelo bajo el enemigo.
particle("furina_espina", "drop", "particles_add", {
  ...once(30),
  "minecraft:emitter_shape_box": { offset: [0, 0.2, 0], half_dimensions: [0.25, 0.2, 0.25], direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.35 + v.particle_random_1 * 0.2" },
  "minecraft:particle_initial_speed": "7 + v.particle_random_2 * 4",
  "minecraft:particle_motion_dynamic": { linear_acceleration: [0, -12, 0] },
  "minecraft:particle_appearance_billboard": { size: [0.12, 0.45], facing_camera_mode: "lookat_y", uv: { texture_width: 16, texture_height: 16, uv: [0, 0], uv_size: [16, 16] } },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.5": AQUA, "1.0": GONE }),
});

// Destellos dorados y azules a su alrededor durante la Fanfarria.
particle("furina_fanfarria", "star", "particles_add", {
  ...once(4),
  "minecraft:emitter_shape_disc": { radius: 0.8, surface_only: true, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.8 },
  "minecraft:particle_initial_speed": 1.0,
  "minecraft:particle_appearance_billboard": billboard(`0.16 * (1 - ${AGE})`),
  "minecraft:particle_appearance_tinting": tint({ "0.0": GOLD, "0.5": AQUA, "1.0": GONE }),
});

console.log("partículas de Furina listas");
