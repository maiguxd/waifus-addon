// Genera las texturas de partículas propias de Columbina (paloma, luna plateada, pluma blanca).
// Uso: node tools/texturas_columbina.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  W: [255, 255, 255, 255],
  L: [225, 225, 240, 255],
  G: [170, 165, 200, 255],
  K: [40, 35, 60, 255],
  O: [240, 170, 90, 255],
};

// Paloma blanca con las alas abiertas.
pixels("paloma.png", [
  "................",
  "................",
  "W.............W.",
  "LW...........WL.",
  ".LWW.......WWL..",
  "..LWWW...WWWL...",
  "...LWWWWWWWL....",
  "....LWWKWWL.....",
  ".....LWWWOO.....",
  "......LWWL......",
  ".......WL.......",
  "......WLW.......",
  ".....W.L.W......",
  "................",
  "................",
  "................",
], P);

// Pluma blanca.
pixels("pluma_blanca.png", [
  "...........W....",
  "..........WWL...",
  ".........WWWL...",
  "........WWWLG...",
  ".......WWWWLG...",
  "......WWWWLG....",
  ".....WWWWLLG....",
  "....WWWWLLG.....",
  "....WWWLLG......",
  "...WWWLLG.......",
  "...WWLLG........",
  "..WWLG..........",
  "..WLG...........",
  ".GG.............",
  ".G..............",
  "................",
], P);

// Luna plateada creciente (32x32) con halo suave.
png("luna_plateada.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  const inner = Math.hypot(dx - 7, dy - 5) < 11;
  if (r <= 12 && inner) return [0, 0, 0, 0];
  if (r <= 12) {
    const k = (Math.sin(x * 0.9) + Math.cos(y * 1.1)) * 8;
    return [Math.round(235 + k), Math.round(235 + k), 255, 255];
  }
  if (r <= 15) {
    const a = Math.max(0, 1 - (r - 12) / 3);
    return [220, 220, 255, Math.round(a * 90)];
  }
  return [0, 0, 0, 0];
});

console.log("texturas de Columbina listas");
