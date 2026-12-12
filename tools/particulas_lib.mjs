// Ayudas para escribir partículas en RP/particles/waifu/.
import { writeFileSync, mkdirSync } from "node:fs";

const OUT = new URL("../resource_packs/waifus_rp/particles/waifu/", import.meta.url);
mkdirSync(OUT, { recursive: true });

export const AGE = "v.particle_age / v.particle_lifetime";
export const uv = (size) => ({ texture_width: size, texture_height: size, uv: [0, 0], uv_size: [size, size] });
export const tint = (stops) => ({ color: { interpolant: AGE, gradient: stops } });
export const once = (n) => ({
  "minecraft:emitter_rate_instant": { num_particles: n },
  "minecraft:emitter_lifetime_once": { active_time: 0.05 },
});
/** Tamaño cuadrado, en número o expresión Molang. */
export const billboard = (size, facing = "rotate_xyz", tex = 16) => ({
  size: [size, size],
  facing_camera_mode: facing,
  uv: uv(tex),
});

export function particle(id, texture, material, components) {
  const json = {
    format_version: "1.10.0",
    particle_effect: {
      description: {
        identifier: `waifu:${id}`,
        basic_render_parameters: { material, texture: texture.startsWith("textures/") ? texture : `textures/particle/waifu/${texture}` },
      },
      components,
    },
  };
  writeFileSync(new URL(`${id}.particle.json`, OUT), JSON.stringify(json, null, 2));
}
