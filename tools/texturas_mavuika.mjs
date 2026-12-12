// Genera las texturas de partículas propias de Mavuika (sol, moto de fuego, espadón de fuego, llama).
// Uso: node tools/texturas_mavuika.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  W: [255, 250, 220, 255], // núcleo blanco
  Y: [255, 215, 80, 255], // amarillo
  O: [255, 140, 30, 255], // naranja
  R: [215, 50, 20, 255], // rojo
  D: [120, 25, 15, 255], // rojo oscuro
  K: [40, 30, 30, 255], // metal oscuro
  G: [150, 150, 160, 255], // metal claro
};

// Sol con rayos (procedural, 32x32).
png("sol_ardiente.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  const ray = Math.cos(a * 12) > 0.6 && r < 15.5 && r > 9;
  if (r < 6) return [255, 250, 220, 255];
  if (r < 8) return [255, 220, 90, 255];
  if (r < 9.2) return [255, 150, 40, 255];
  if (ray) return r < 12 ? [255, 180, 50, 230] : [230, 80, 25, 200];
  return [0, 0, 0, 0];
});

// Moto de fuego (de lado).
pixels("moto_fuego.png", [
  "................",
  "................",
  "................",
  "..........KK....",
  ".........KGK....",
  "....RRRRRKK.....",
  "..YORRRRRRRK....",
  ".YOORRRRRRRRK...",
  "..OOKKKKKKRRK...",
  "..OKK...KKK.K...",
  ".OK.YKK.KY.KK...",
  "OK.YOOYKYOOY.K..",
  "K..YOOY.YOOY.K..",
  "...YOOYKYOOY....",
  "....YY...YY.....",
  "................",
], P);

// Espadón de fuego gigante (punta abajo).
pixels("espadon_fuego.png", [
  "......KGK.......",
  "......KGK.......",
  "......KGK.......",
  "....YYYYYYY.....",
  ".....ROWOR......",
  ".....RWYWR......",
  ".....RWYWR......",
  ".....OWYWO......",
  ".....OWYWO......",
  ".....OWYWO......",
  ".....RWYWR......",
  "......WYW.......",
  "......OWO.......",
  "......OYO.......",
  ".......Y........",
  ".......W........",
], P);

// Llama (para ráfagas y estela).
pixels("llama.png", [
  "................",
  ".......R........",
  ".......RR.......",
  "......RRO.......",
  "......ROOR......",
  ".....RROOR......",
  ".....ROOYOR.....",
  "....RROYYOR.....",
  "....ROYYYOR.....",
  "....ROYWYYOR....",
  "....ROYWWYOR....",
  "....RRYWWYOR....",
  ".....ROYWYOR....",
  ".....RROOORR....",
  "......RRRRR.....",
  "................",
], P);

console.log("texturas de Mavuika listas");
