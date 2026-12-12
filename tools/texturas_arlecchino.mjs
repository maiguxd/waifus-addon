// Genera las texturas de partículas propias de Arlecchino (guadaña, luna carmesí, marca de la Directiva).
// Uso: node tools/texturas_arlecchino.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  W: [255, 225, 220, 255],
  R: [235, 30, 40, 255],
  D: [130, 10, 20, 255],
  K: [25, 15, 20, 255],
  G: [90, 80, 90, 255],
};

// Guadaña carmesí.
pixels("guadana_roja.png", [
  "................",
  "...WRRRRR.......",
  ".WRRRRRRRRR.....",
  "WRRDD...DRRKK...",
  "RD........KKK...",
  "R..........KGK..",
  "............KGK.",
  "............KGK.",
  "...........KGK..",
  "..........KGK...",
  ".........KGK....",
  "........KGK.....",
  ".......KGK......",
  "......KGK.......",
  ".....KRK........",
  "......K.........",
], P);

// Luna carmesí (32x32): disco rojo con borde brillante y sombra de luna creciente.
png("luna_carmesi.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  if (r > 15) return [0, 0, 0, 0];
  const shade = Math.hypot(dx - 5, dy + 3) < 11; // sombra interior
  if (r > 13.6) return [255, 120, 110, 255];
  if (shade) return [120, 8, 18, 255];
  const n = (Math.sin(x * 1.3) + Math.cos(y * 1.7)) * 12;
  return [Math.min(255, 215 + n), 25, 35, 255];
});

// Marca de la Directiva de la Deuda de Sangre: rombo rojo con una luna negra.
pixels("marca_directiva.png", [
  ".......R........",
  "......RRR.......",
  ".....RRWRR......",
  "....RRWDWRR.....",
  "...RRWDDDWRR....",
  "..RRWDKKDDWRR...",
  ".RRWDKKDDDDWRR..",
  "RRWDDKKDDDDDWRR.",
  ".RRWDKKDDDDWRR..",
  "..RRWDKKDDWRR...",
  "...RRWDDDWRR....",
  "....RRWDWRR.....",
  ".....RRWRR......",
  "......RRR.......",
  ".......R........",
  "................",
], P);

console.log("texturas de Arlecchino listas");
