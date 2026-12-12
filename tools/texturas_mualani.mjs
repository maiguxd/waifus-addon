// Genera las texturas de partículas propias de Mualani (tiburón Sharky, mandíbula, ola, marca de ola).
// Uso: node tools/texturas_mualani.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  B: [60, 140, 220, 255], // azul tiburón
  D: [30, 80, 160, 255], // azul oscuro
  L: [200, 235, 255, 255], // panza clara
  W: [255, 255, 255, 255],
  K: [20, 25, 45, 255],
  R: [230, 80, 90, 255], // boca
  A: [90, 200, 240, 255], // agua
  O: [255, 170, 60, 255], // naranja (detalles tropicales)
};

// Sharky: tiburón de lado, mirando a la derecha.
pixels("tiburon.png", [
  "................",
  "........D.......",
  ".......DB.......",
  "......DBB.......",
  "D....DBBBBBB....",
  "DD.DBBBBBBBBBB..",
  "DBBBBBBBBBBKBBB.",
  "DBBBBBBBBBBBBBBB",
  "DD.LLLLLLLLLWRWB",
  "D...LLLLLLLLLWR.",
  ".....LL.DL.LL...",
  "......D...D.....",
  "................",
  "................",
  "................",
  "................",
], P);

// Mandíbula de tiburón abierta (de frente).
pixels("mandibula.png", [
  "..DDDDDDDDDDDD..",
  ".DBBBBBBBBBBBBD.",
  "DBBKBBBBBBBBKBBD",
  "DBBBBBBBBBBBBBBD",
  "DLWLWLWLWLWLWLLD",
  "DRWRWRWRWRWRWRRD",
  "DRRRRRRRRRRRRRRD",
  "DRRRRRRRRRRRRRRD",
  "DRRRRRRRRRRRRRRD",
  "DRWRWRWRWRWRWRRD",
  "DLWLWLWLWLWLWLLD",
  "DBBBBBBBBBBBBBBD",
  ".DBBBBBBBBBBBBD.",
  "..DDDDDDDDDDDD..",
  "................",
  "................",
], P);

// Cresta de ola.
pixels("ola.png", [
  "................",
  "................",
  ".........WWW....",
  ".......WWAAAW...",
  "......WAAAAAAW..",
  ".....WAAABBAAW..",
  "....WAABB..WAW..",
  "...WAABB....W...",
  "..WAABBB........",
  ".WAABBBBB.......",
  "WAABBBBBBB...W..",
  "AABBBBBBBBBWWAW.",
  "ABBBBBBBBBBBAAAA",
  "BBBBBBBBBBBBBBBB",
  "................",
  "................",
], P);

// Marca de Ola (sobre el enemigo): círculo naranja con una ola.
pixels("marca_ola.png", [
  "................",
  ".....OOOOOO.....",
  "...OO......OO...",
  "..O..........O..",
  ".O.....WWW....O.",
  ".O....WAAAW...O.",
  "O....WAA..W....O",
  "O...WAA........O",
  "O..WAAAA....W..O",
  "O.WAAAAAAAWWA..O",
  ".OAAAAAAAAAAAAO.",
  ".OBBBBBBBBBBBBO.",
  "..OBBBBBBBBBBO..",
  "...OO......OO...",
  ".....OOOOOO.....",
  "................",
], P);

console.log("texturas de Mualani listas");
