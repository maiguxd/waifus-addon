// Genera las texturas de partículas propias de Power (lanza, púa y martillo de sangre).
// Uso: node tools/texturas_power.mjs
import { png } from "./png.mjs";

const PAL = {
  B: [235, 50, 60, 255], // brillo
  R: [175, 15, 30, 255], // sangre
  D: [95, 5, 15, 255], // sangre oscura
};
/** @param {string} file @param {string[]} rows */
function pixels(file, rows) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (PAL[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

// Lanza de sangre: punta arriba (la partícula la alinea con la dirección en que vuela).
pixels("lanza_sangre.png", [
  ".......B........",
  ".......BB.......",
  "......BRR.......",
  "......RRRD......",
  ".....BRRRD......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  "......DRDD......",
  ".......RD.......",
  ".......D........",
  ".......D........",
]);

// Púa que brota del suelo (punta arriba, base ancha).
pixels("pua_sangre.png", [
  ".......B........",
  ".......BR.......",
  "......BRR.......",
  "......BRRD......",
  "......BRRD......",
  ".....BRRRD......",
  ".....BRRRDD.....",
  ".....BRRRRD.....",
  "....BRRRRRDD....",
  "....BRRRRRRD....",
  "....BRRRRRRDD...",
  "...BRRRRRRRRD...",
  "...BRRRRRRRRDD..",
  "..BRRRRRRRRRRD..",
  "..DDRRRRRRRRDDD.",
  ".DDDDDDDDDDDDDD.",
]);

// Martillo gigante de sangre: cabeza abajo (cae sobre el enemigo).
pixels("martillo_sangre_gigante.png", [
  ".......DD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  ".......RD.......",
  "..BBBBBBBBBBBB..",
  ".BRRRRRRRRRRRRD.",
  ".BRRRRRRRRRRRRD.",
  ".BRRRBRRRRRRRRD.",
  ".BRRRRRRRRRRRRD.",
  ".BRRRRRRRRRRRRD.",
  "..DDDDDDDDDDDD..",
  "................",
]);

console.log("texturas de Power listas");
