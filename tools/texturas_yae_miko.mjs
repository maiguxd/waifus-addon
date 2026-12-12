// Genera las texturas de partículas propias de Yae Miko (zorro kitsune, tótem, pétalo y rayo).
// Uso: node tools/texturas_yae_miko.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  W: [255, 240, 250, 255], // blanco rosado
  P: [255, 150, 205, 255], // rosa
  D: [190, 70, 150, 255], // rosa oscuro
  V: [140, 60, 200, 255], // morado (rayo)
  K: [60, 20, 50, 255], // ojos
  R: [230, 40, 60, 255], // rojo (marcas)
  G: [255, 210, 90, 255], // dorado
};

// Zorro kitsune espiritual (de lado, cola grande).
pixels("zorro_kitsune.png", [
  "................",
  "..P.P...........",
  "..PWPP..........",
  ".PWWWPP.........",
  ".PWKWWP.........",
  "PWWWWWWP........",
  "RWWWWWPP....PP..",
  ".PPWWWPPP..PWWP.",
  "...PWWWWPPPWWWP.",
  "...PWWWWWWWWWP..",
  "...PWWWWWWWWP...",
  "...PPWPPPPWP....",
  "...P.P...P.P....",
  "...D.D...D.D....",
  "................",
  "................",
], P);

// Tótem Sesshou Sakura: pilar con cabeza de zorro y orbe de rayo.
pixels("totem_sakura.png", [
  "......VVV.......",
  ".....VPWPV......",
  "......VVV.......",
  ".....P...P......",
  ".....PP.PP......",
  "....PWWWWWP.....",
  "....PWKWKWP.....",
  "....PWWRWWP.....",
  ".....PWWWP......",
  "......DGD.......",
  "......DPD.......",
  "......DPD.......",
  "......DGD.......",
  "......DPD.......",
  ".....DDPDD......",
  "....DDDDDDD.....",
], P);

// Pétalo de sakura.
pixels("petalo_sakura.png", [
  "................",
  "................",
  "................",
  "......P.P.......",
  ".....PWPWP......",
  "....PWWWWWP.....",
  "....PWWWWWP.....",
  "....PPWWWPP.....",
  ".....PWWWP......",
  ".....PPWPP......",
  "......PPP.......",
  ".......P........",
  "................",
  "................",
  "................",
  "................",
], P);

// Rayo vertical en zigzag (para el Tenko).
pixels("rayo_sakura.png", [
  ".......WP.......",
  "......WP........",
  ".....WWP........",
  "....PWP.........",
  "....PWWP........",
  ".....PWWP.......",
  "......PWWP......",
  ".......PWP......",
  "......PWP.......",
  ".....PWWP.......",
  "....PWWP........",
  "....PWP.........",
  ".....PWP........",
  "......PWP.......",
  ".......PW.......",
  "........W.......",
], P);

console.log("texturas de Yae Miko listas");
