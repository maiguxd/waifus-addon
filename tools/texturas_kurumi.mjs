// Genera las texturas de partículas propias de Kurumi (reloj Zafkiel, manecilla, mano de sombra, bala).
// Uso: node tools/texturas_kurumi.mjs
import { png } from "./png.mjs";

const GOLD = [235, 190, 80, 255];
const DARK = [25, 15, 20, 235];

// Esfera del reloj Zafkiel: aro dorado, 12 marcas y fondo oscuro. 32x32.
png("reloj_zafkiel.png", 32, (x, y) => {
  const cx = 15.5, cy = 15.5;
  const r = Math.hypot(x - cx, y - cy);
  const ang = Math.atan2(y - cy, x - cx);
  if (r > 15.6) return [0, 0, 0, 0];
  if (r > 14.2) return GOLD;
  if (r > 13.4) return [120, 20, 30, 255];
  // 12 marcas (las de 12, 3, 6 y 9 más largas)
  const k = ((ang + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI)) / ((2 * Math.PI) / 12);
  const near = Math.abs(k - Math.round(k)) < (Math.round(k) % 3 === 0 ? 0.3 : 0.2);
  const main = Math.round(k) % 3 === 0;
  if (near && r > (main ? 8.8 : 10.4) && r < 13.3) return GOLD;
  if (Math.abs(r - 8.4) < 0.45) return [150, 110, 50, 255];
  if (r < 1.6) return GOLD;
  return DARK;
});

// Manecilla: barra dorada vertical que sale del centro hacia arriba (gira con la partícula).
png("manecilla.png", 16, (x, y) => {
  if (x >= 7 && x <= 8 && y >= 1 && y <= 8) return GOLD;
  if (y === 1 && x >= 6 && x <= 9) return GOLD;
  return [0, 0, 0, 0];
});

// Mano de sombra que sale del suelo.
const HAND = [
  "................",
  "....K..K........",
  "...KK.KK.K......",
  "...KK.KK.KK.....",
  "...KK.KK.KK.K...",
  "...KK.KK.KK.KK..",
  "...KKKKKKKKKKK..",
  "KK.KKKKKKKKKKK..",
  ".KKKKKKKKKKKK...",
  "..KKKKKKKKKKK...",
  "...KKKKKKKKK....",
  "....KKKKKKK.....",
  ".....KKKKK......",
  ".....KKKKK......",
  ".....KKKKK......",
  ".....KKKKK......",
];
png("mano_sombra.png", 16, (x, y) => (HAND[y][x] === "K" ? [20, 5, 15, 230] : [0, 0, 0, 0]));

// Bala: punto dorado con brillo.
png("bala.png", 16, (x, y) => {
  const r = Math.hypot(x - 7.5, y - 7.5);
  if (r < 2.2) return [255, 240, 200, 255];
  if (r < 3.6) return GOLD;
  if (r < 6) return [235, 190, 80, Math.round(140 * (1 - (r - 3.6) / 2.4))];
  return [0, 0, 0, 0];
});

console.log("texturas de Kurumi listas");
