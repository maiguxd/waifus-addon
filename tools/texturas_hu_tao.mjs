// Genera las texturas de partículas propias de Hu Tao (fantasmita Boo Tao y Flor de Sangre).
// Uso: node tools/texturas_hu_tao.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

// Fantasmita "Boo Tao": blanco, con carita y colita de llama.
pixels("fantasma.png", [
  "................",
  ".....WWWWW......",
  "....WWWWWWW.....",
  "...WWWWWWWWW....",
  "...WWKWWWKWW....",
  "...WWKWWWKWW....",
  "...WWWWWWWWW....",
  "...WWPWKWPWW....",
  "...WWWWWWWWW....",
  "...WWWWWWWWWW...",
  "....WWWWWWWWWO..",
  ".....WWWWWWWOO..",
  "......WWWWWOR...",
  ".......WWOOR....",
  ".........OR.....",
  "................",
], {
  W: [250, 245, 240, 240],
  K: [40, 25, 25, 255],
  P: [255, 150, 150, 255],
  O: [255, 150, 60, 230],
  R: [220, 60, 40, 200],
});

// Flor de Sangre (flor de ciruelo carmesí).
pixels("flor_sangre.png", [
  "................",
  "......RRR.......",
  ".....RBBBR......",
  "..RR.RBBBR.RR...",
  ".RBBRRBBBRRBBR..",
  ".RBBBRRRRRBBBR..",
  "..RBBRRYRRBBR...",
  "...RRRYYYRRR....",
  "..RBBRRYRRBBR...",
  ".RBBBRRRRRBBBR..",
  ".RBBRRBBBRRBBR..",
  "..RR.RBBBR.RR...",
  ".....RBBBR......",
  "......RRR.......",
  "................",
  "................",
], {
  R: [140, 10, 20, 255],
  B: [215, 35, 45, 255],
  Y: [255, 200, 80, 255],
});

console.log("texturas de Hu Tao listas");
