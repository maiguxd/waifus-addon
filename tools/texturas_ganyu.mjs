// Genera las texturas de partículas propias de Ganyu (flecha de escarcha, loto de hielo, perla cryo, copo).
// Uso: node tools/texturas_ganyu.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  W: [245, 252, 255, 255],
  C: [170, 225, 255, 255],
  B: [90, 165, 235, 255],
  D: [45, 90, 170, 255],
  G: [255, 215, 120, 255],
};

// Flecha de escarcha (punta arriba; se alinea con su dirección).
pixels("flecha_hielo.png", [
  ".......W........",
  "......WCW.......",
  ".....WCBCW......",
  "......CBC.......",
  ".......B........",
  ".......B........",
  ".......B........",
  ".......B........",
  ".......B........",
  ".......B........",
  ".......B........",
  "......CBC.......",
  ".....C.B.C......",
  "....C..B..C.....",
  ".......B........",
  "................",
], P);

// Loto de hielo (Rastro del Qilin).
pixels("loto_hielo.png", [
  "................",
  ".......W........",
  "......WCW.......",
  "......CBC.......",
  "..W...CBC...W...",
  "..CW..CBC..WC...",
  "..CBW.CBC.WBC...",
  "...CBWCBCWBC....",
  ".W.CBBCGCBBC.W..",
  ".CWWCBBGBBCWWC..",
  "..CCBBBBBBBCC...",
  "...DCCBBBCCD....",
  "....DDDDDDD.....",
  "................",
  "................",
  "................",
], P);

// Copo de nieve.
pixels("copo.png", [
  "................",
  ".......W........",
  ".....W.W.W......",
  "......WWW.......",
  "..W....W....W...",
  "...W...W...W....",
  "....W.CWC.W.....",
  ".WWWWWCWCWWWWW..",
  "....W.CWC.W.....",
  "...W...W...W....",
  "..W....W....W...",
  "......WWW.......",
  ".....W.W.W......",
  ".......W........",
  "................",
  "................",
], P);

// Perla cryo sagrada (32x32): esfera azul clara con brillo.
png("perla_cryo.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  if (r > 12) {
    const halo = Math.max(0, 1 - (r - 12) / 4);
    return halo > 0 ? [170, 225, 255, Math.round(halo * 140)] : [0, 0, 0, 0];
  }
  const spec = Math.hypot(dx + 4, dy + 4) < 3.5;
  if (spec) return [255, 255, 255, 255];
  const k = 1 - r / 12;
  return [Math.round(120 + 120 * k), Math.round(190 + 60 * k), 255, 255];
});

console.log("texturas de Ganyu listas");
