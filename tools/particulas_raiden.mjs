// Genera las partículas propias de Raiden Shogun en RP/particles/waifu/raiden_*.particle.json
// Uso: node tools/particulas_raiden.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const OUT = new URL("../resource_packs/waifus_rp/particles/waifu/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const PURPLE = [0.62, 0.35, 1.0, 1.0];
const VIOLET = [0.42, 0.16, 0.85, 1.0];
const WHITE = [1.0, 0.95, 1.0, 1.0];
const GONE = [0.35, 0.1, 0.7, 0.0];
const AGE = "v.particle_age / v.particle_lifetime";

const uv = (size) => ({ texture_width: size, texture_height: size, uv: [0, 0], uv_size: [size, size] });
const tint = (stops) => ({ color: { interpolant: AGE, gradient: stops } });

function particle(id, texture, material, components) {
  const json = {
    format_version: "1.10.0",
    particle_effect: {
      description: {
        identifier: `waifu:${id}`,
        basic_render_parameters: { material, texture: `textures/particle/waifu/${texture}` },
      },
      components,
    },
  };
  writeFileSync(new URL(`${id}.particle.json`, OUT), JSON.stringify(json, null, 2));
}

const once = (n) => ({
  "minecraft:emitter_rate_instant": { num_particles: n },
  "minecraft:emitter_lifetime_once": { active_time: 0.05 },
});

// Sello eléctrico que gira en el suelo mientras carga el Musou (plano, 6 bloques).
particle("raiden_sello", "sello_electro", "particles_add", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 1.4 },
  "minecraft:particle_initial_spin": { rotation: 0, rotation_rate: 120 },
  "minecraft:particle_appearance_billboard": {
    size: [`3.0 * math.min(1, v.particle_age * 6)`, `3.0 * math.min(1, v.particle_age * 6)`],
    facing_camera_mode: "emitter_transform_xz",
    uv: uv(32),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.3": PURPLE, "1.0": GONE }),
});

// Ojo del Juicio Tormentoso flotando sobre ella (se vuelve a lanzar cada 0.25 s).
particle("raiden_ojo", "ojo_electro", "particles_blend", {
  ...once(1),
  "minecraft:emitter_shape_point": {},
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.3 },
  "minecraft:particle_appearance_billboard": {
    size: [0.6, 0.6],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
});

// Brillo alrededor del ojo.
particle("raiden_ojo_brillo", "glow", "particles_add", {
  ...once(5),
  "minecraft:emitter_shape_sphere": { radius: 0.5, surface_only: true, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.4 },
  "minecraft:particle_initial_speed": 0.6,
  "minecraft:particle_appearance_billboard": {
    size: [`0.18 * (1 - ${AGE})`, `0.18 * (1 - ${AGE})`],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": PURPLE, "1.0": GONE }),
});

// Rayo vertical de 8 bloques que cae sobre el objetivo.
particle("raiden_rayo", "spark", "particles_add", {
  ...once(36),
  "minecraft:emitter_shape_box": { offset: [0, 4, 0], half_dimensions: [0.18, 4, 0.18], direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.25 + v.particle_random_1 * 0.2" },
  "minecraft:particle_initial_speed": 0.4,
  "minecraft:particle_appearance_billboard": {
    size: [0.1, 0.55],
    facing_camera_mode: "lookat_y",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": PURPLE, "1.0": GONE }),
});

// Trozo de corte: se pone en fila por el script para dibujar los arcos del Musou.
particle("raiden_corte", "shard", "particles_add", {
  ...once(3),
  "minecraft:emitter_shape_sphere": { radius: 0.15, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.35 + v.particle_random_1 * 0.15" },
  "minecraft:particle_initial_speed": 0.5,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 2 },
  "minecraft:particle_appearance_billboard": {
    size: [`0.32 * (1 - 0.7 * ${AGE})`, `0.32 * (1 - 0.7 * ${AGE})`],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.35": PURPLE, "1.0": GONE }),
});

// Chispa pequeña para los rayos que van de un punto a otro.
particle("raiden_chispa", "spark", "particles_add", {
  ...once(2),
  "minecraft:emitter_shape_sphere": { radius: 0.08, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.25 },
  "minecraft:particle_initial_speed": 0.8,
  "minecraft:particle_appearance_billboard": {
    size: [0.12, 0.12],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "1.0": GONE }),
});

// Energía que se junta en ella antes del Musou.
particle("raiden_carga", "glow", "particles_add", {
  ...once(30),
  "minecraft:emitter_shape_sphere": { radius: 2.4, surface_only: true, direction: "inwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 3.6,
  "minecraft:particle_appearance_billboard": {
    size: [`0.16 + 0.1 * ${AGE}`, `0.16 + 0.1 * ${AGE}`],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": VIOLET, "0.8": WHITE, "1.0": GONE }),
});

// Aura del Musou Isshin: chispas violetas que suben a su alrededor.
particle("raiden_aura", "spark", "particles_add", {
  ...once(6),
  "minecraft:emitter_shape_disc": { radius: 0.55, surface_only: true, direction: [0, 1, 0] },
  "minecraft:particle_lifetime_expression": { max_lifetime: "0.6 + v.particle_random_1 * 0.4" },
  "minecraft:particle_initial_speed": 1.2,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 1.5 },
  "minecraft:particle_appearance_billboard": {
    size: [`0.14 * (1 - ${AGE})`, `0.14 * (1 - ${AGE})`],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": PURPLE, "1.0": GONE }),
});

// Cúpula del Plano de la Eutimia.
particle("raiden_cupula", "glow", "particles_add", {
  ...once(70),
  "minecraft:emitter_shape_sphere": { radius: 2.6, surface_only: true, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.6 },
  "minecraft:particle_initial_speed": 0.1,
  "minecraft:particle_appearance_billboard": {
    size: [0.16, 0.16],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": [0.7, 0.5, 1.0, 0.0], "0.3": [0.7, 0.5, 1.0, 0.8], "1.0": GONE }),
});

// Onda expansiva eléctrica en el suelo (al terminar el Musou o la Eutimia).
particle("raiden_onda", "spark", "particles_add", {
  ...once(60),
  "minecraft:emitter_shape_disc": { radius: 0.4, direction: "outwards" },
  "minecraft:particle_lifetime_expression": { max_lifetime: 0.55 },
  "minecraft:particle_initial_speed": 11,
  "minecraft:particle_motion_dynamic": { linear_drag_coefficient: 4 },
  "minecraft:particle_appearance_billboard": {
    size: [0.22, 0.22],
    facing_camera_mode: "rotate_xyz",
    uv: uv(16),
  },
  "minecraft:particle_appearance_tinting": tint({ "0.0": WHITE, "0.4": PURPLE, "1.0": GONE }),
});

console.log("partículas de Raiden listas");
