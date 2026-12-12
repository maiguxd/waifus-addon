// Genera las texturas de partículas propias de Zero Two (lanza, pluma de Strelizia, corazón).
// Uso: node tools/texturas_zero_two.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const PAL = {
  W: [255, 245, 245, 255], // blanco
  P: [255, 160, 190, 255], // rosa
  R: [215, 25, 45, 255], // rojo
  D: [120, 10, 25, 255], // rojo oscuro
  G: [240, 200, 90, 255], // dorado
  S: [190, 195, 210, 255], // plata
};

// Lanza de la Reina, vertical con la punta abajo (se estira en la partícula).
pixels("lanza_reina.png", [
  ".......WW.......",
  ".......RR.......",
  "......GRRG......",
  ".......RR.......",
  ".......RR.......",
  ".......RR.......",
  ".......DR.......",
  ".......RR.......",
  ".......RD.......",
  ".......RR.......",
  "......SWWS......",
  ".....SWWWWS.....",
  "......SWWS......",
  ".......WW.......",
  ".......SS.......",
  ".......W........",
], PAL);

// Pluma de las alas de Strelizia (blanca con punta roja).
pixels("pluma.png", [
  "................",
  "............RR..",
  "..........RRRR..",
  ".........WRRR...",
  "........WWWR....",
  ".......WWWW.....",
  "......WWWWW.....",
  ".....WWWWW......",
  "....WWWWP.......",
  "...WWWWP........",
  "...WWWP.........",
  "..WWP...........",
  "..WP............",
  ".S..............",
  "S...............",
  "................",
], PAL);

// Corazón rosa (Darling).
pixels("corazon.png", [
  "................",
  "................",
  "...RRR...RRR....",
  "..RPPPR.RPPPR...",
  ".RPWWPPRPPPPPR..",
  ".RPWPPPPPPPPPR..",
  ".RPPPPPPPPPPPR..",
  "..RPPPPPPPPPR...",
  "...RPPPPPPPR....",
  "....RPPPPPR.....",
  ".....RPPPR......",
  "......RPR.......",
  ".......R........",
  "................",
  "................",
  "................",
], PAL);

console.log("texturas de Zero Two listas");
