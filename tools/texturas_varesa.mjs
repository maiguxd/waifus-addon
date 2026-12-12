// Genera las texturas de partículas propias de Varesa (puño de rayo, máscara de héroe, impacto ¡KABLAM!).
// Uso: node tools/texturas_varesa.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  W: [255, 250, 255, 255],
  V: [190, 110, 255, 255], // violeta rayo
  D: [110, 50, 180, 255],
  P: [255, 140, 190, 255], // rosa
  K: [40, 30, 60, 255],
  Y: [255, 220, 80, 255],
  R: [235, 60, 80, 255],
};

// Puño envuelto en rayos (golpe hacia adelante).
pixels("puno_rayo.png", [
  "................",
  "..V.......V.....",
  "...V.....V......",
  "....DDDDDD...V..",
  "...DPPPPPPD.V...",
  "..DPPWPWPWPD....",
  "..DPPPPPPPPDVV..",
  "..DPPPPPPPPD....",
  "..DPPPPPPPPD.V..",
  "...DPPPPPPD...V.",
  "...DDDDDDDD.....",
  "....DKKKKD......",
  "....DKKKKD..V...",
  "..V.DKKKKD...V..",
  ".V..DDDDDD......",
  "................",
], P);

// Máscara del Héroe Enmascarado.
pixels("mascara_heroe.png", [
  "................",
  "................",
  "................",
  "..R..........R..",
  ".RRR........RRR.",
  ".RRRRRRRRRRRRRR.",
  "RRRYYRRRRRRYYRRR",
  "RRYKKYRRRRYKKYRR",
  "RRYKWYRRRRYKWYRR",
  "RRRYYRRRRRRYYRRR",
  ".RRRRRRYYRRRRRR.",
  "..RRRRRYYRRRRR..",
  "...RR......RR...",
  "................",
  "................",
  "................",
], P);

// ¡KABLAM!: estallido de cómic (32x32), estrella de puntas amarilla con borde morado.
png("kablam.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  const spikes = 11 + 4 * Math.cos(a * 9);
  if (r > spikes) return [0, 0, 0, 0];
  if (r > spikes - 2) return [130, 60, 210, 255];
  if (r < 5) return [255, 255, 240, 255];
  return [255, 215, 70, 255];
});

console.log("texturas de Varesa listas");
