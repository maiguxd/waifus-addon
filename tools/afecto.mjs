// Afecto: Anillo de Compromiso (objeto, textura, receta, textos) y animación de abrazo.
// Uso: node tools/afecto.mjs
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { png } from "./png.mjs";

const ROOT = new URL("../", import.meta.url);
const BP = new URL("behavior_packs/waifus_bp/", ROOT);
const RP = new URL("resource_packs/waifus_rp/", ROOT);
const write = (url, data) => {
  mkdirSync(new URL(".", url), { recursive: true });
  writeFileSync(url, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
};
const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
};

// Ícono 16x16: aro dorado con un diamante rosa y brillito.
png(new URL("textures/items/waifu/anillo_compromiso.png", RP), 16, (x, y) => {
  const cx = 7.5, cy = 10;
  const d = Math.hypot((x + 0.5 - cx) / 5.2, (y + 0.5 - cy) / 4.2);
  const gem = Math.abs(x - 7.5) + Math.abs(y - 3.5) <= 3.2;
  if (gem) return y < 3 ? hex("#ffe4f2") : x < 7 ? hex("#ff8cc6") : hex("#e0559c");
  if ((x === 7 || x === 8) && y === 7) return hex("#b8862b");
  if (d <= 1 && d >= 0.62) return y < cy ? hex("#ffd84a") : hex("#d9a520");
  if (d <= 1.15 && d > 1 && y > 6) return hex("#6b4a10");
  if ((x === 12 && y === 2) || (x === 13 && y === 1) || (x === 11 && y === 1) || (x === 12 && y === 0)) return hex("#ffffff");
  return [0, 0, 0, 0];
});

write(new URL("items/waifu/anillo_compromiso.json", BP), {
  format_version: "1.21.60",
  "minecraft:item": {
    description: { identifier: "waifu:anillo_compromiso", menu_category: { category: "items" } },
    components: {
      "minecraft:icon": "waifu_anillo_compromiso",
      "minecraft:display_name": { value: "item.waifu.anillo_compromiso.name" },
      "minecraft:max_stack_size": 1,
      "minecraft:glint": true,
      "minecraft:rarity": "epic",
    },
  },
});

const itPath = new URL("textures/item_texture.json", RP);
const it = JSON.parse(readFileSync(itPath, "utf8"));
it.texture_data.waifu_anillo_compromiso = { textures: "textures/items/waifu/anillo_compromiso" };
write(itPath, it);

write(new URL("recipes/anillo_compromiso.json", BP), {
  format_version: "1.20.10",
  "minecraft:recipe_shapeless": {
    description: { identifier: "waifus:receta_anillo_compromiso" },
    tags: ["crafting_table"],
    ingredients: [{ item: "minecraft:gold_ingot" }, { item: "minecraft:gold_ingot" }, { item: "minecraft:diamond" }, { item: "minecraft:amethyst_shard" }],
    result: { item: "waifu:anillo_compromiso" },
    unlock: [{ item: "minecraft:diamond" }],
  },
});

// Nombre del anillo (sin repetir).
for (const [loc, name] of [["es_MX", "Anillo de Compromiso"], ["es_ES", "Anillo de Compromiso"], ["en_US", "Engagement Ring"]]) {
  const file = new URL(`tools/lang_objetos_${loc}.lang`, ROOT);
  let text = readFileSync(file, "utf8").trimEnd() + "\n";
  const key = "item.waifu.anillo_compromiso.name";
  const re = new RegExp(`^${key.replace(/\./g, "\\.")}=.*$`, "m");
  text = re.test(text) ? text.replace(re, `${key}=${name}`) : text + `${key}=${name}\n`;
  writeFileSync(file, text);
}

// Animación de abrazo y estado "pet" que elige entre mimos y abrazo.
const ap = new URL("animations/waifus.animation.json", RP);
const a = JSON.parse(readFileSync(ap, "utf8"));
a.animations["animation.waifus.abrazo"] = {
  loop: true,
  bones: {
    waist: { rotation: [10, 0, 0] },
    head: { rotation: [5, 0, "10.0 + math.sin(q.life_time * 120.0) * 3.0"] },
    rightArm: { rotation: [-80, -35, 0] },
    leftArm: { rotation: [-80, 35, 0] },
  },
};
write(ap, a);

const cp = new URL("animation_controllers/waifus.animation_controllers.json", RP);
const c = JSON.parse(readFileSync(cp, "utf8"));
const pet = c.animation_controllers["controller.animation.waifus.main"].states.pet;
pet.animations = [
  { pet: "q.property('waifus:skill') < 6" },
  { celos: "q.property('waifus:skill') == 6" },
  { abrazo: "q.property('waifus:skill') == 7" },
  { sit: "q.property('waifus:sitting')" },
];
write(cp, c);
console.log("afecto listo");
