// Genera las texturas de partículas propias de Sandrone (llave de cuerda, mira láser, núcleo, misil).
// Uso: node tools/texturas_sandrone.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  G: [215, 175, 80, 255], // latón
  D: [140, 100, 40, 255], // latón oscuro
  S: [170, 170, 180, 255], // acero
  K: [60, 60, 70, 255], // acero oscuro
  R: [240, 50, 50, 255], // rojo
  O: [255, 150, 60, 255],
  W: [255, 245, 230, 255],
};

// Llave de cuerda dorada (la que lleva en la espalda).
pixels("llave_cuerda.png", [
  "................",
  "..GGG.....GGG...",
  ".GDDDG...GDDDG..",
  ".GD.DG...GD.DG..",
  ".GDDDGGGGGDDDG..",
  "..GGGGDDDGGGG...",
  "......GDG.......",
  "......GDG.......",
  "......GDG.......",
  "......GDG.......",
  ".....GGDGG......",
  "......GDG.......",
  "......KSK.......",
  "......KSK.......",
  ".......K........",
  "................",
], P);

// Mira láser roja (32x32).
png("mira_laser.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  const ring = r > 11 && r < 13;
  const inner = r > 5 && r < 6.3;
  const cross = (Math.abs(dx) < 0.8 && r > 7 && r < 15) || (Math.abs(dy) < 0.8 && r > 7 && r < 15);
  if (r < 1.6) return [255, 230, 230, 255];
  if (ring || cross) return [255, 50, 50, 255];
  if (inner) return [255, 110, 110, 220];
  return [0, 0, 0, 0];
});

// Núcleo de energía del autómata Alfa (32x32).
png("nucleo_alfa.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  if (r > 15) return [0, 0, 0, 0];
  const k = 1 - r / 15;
  if (r < 5) return [255, 245, 220, 255];
  return [255, Math.round(80 + 150 * k), Math.round(40 + 100 * k), Math.round(255 * Math.pow(k, 0.6))];
});

// Misil del autómata (punta abajo).
pixels("misil.png", [
  "......O.O.......",
  ".....ORORO......",
  "......ROR.......",
  ".....KSSSK......",
  ".....KSSSK......",
  "....KKSSSKK.....",
  "....K.SSS.K.....",
  "......SSS.......",
  "......SRS.......",
  "......SSS.......",
  "......SSS.......",
  "......SSS.......",
  "......KSK.......",
  ".......K........",
  "................",
  "................",
], P);

console.log("texturas de Sandrone listas");
