// Genera las texturas de partículas propias de Rias (alas de demonio, orbe de destrucción, sello Gremory).
// Uso: node tools/texturas_rias.mjs
import { png } from "./png.mjs";

const PAL = {
  K: [25, 10, 25, 255], // negro violáceo
  D: [60, 15, 45, 255], // membrana oscura
  M: [95, 20, 55, 255], // membrana
  R: [190, 25, 45, 255], // vena roja
};

// Ala de murciélago (la izquierda; la derecha es el espejo).
const WING = [
  "K...............",
  "KK..............",
  "KRK.............",
  "KDRK............",
  "KDMRKK..........",
  "KDMMRDKK........",
  "KDMMDRMDKKK.....",
  "KDMMDMRMMDDKK...",
  "KDMMDMMRMMMDDKK.",
  "KDMMDMMMRMMMMDDK",
  "KDMMDMMMMRMMMMK.",
  "KDMDKDMMKDRMMK..",
  "KDK..KDK..KDK...",
  "KK....K....K....",
  "K...............",
  "................",
];
const wingPx = (mirror) => (x, y) => {
  const ch = WING[y][mirror ? 15 - x : x];
  return /** @type {[number,number,number,number]} */ (PAL[ch] ?? [0, 0, 0, 0]);
};
png("ala_demonio_izq.png", 16, wingPx(false));
png("ala_demonio_der.png", 16, wingPx(true));

// Orbe de destrucción: núcleo negro, anillo carmesí y halo.
png("orbe_destruccion.png", 16, (x, y) => {
  const r = Math.hypot(x - 7.5, y - 7.5);
  if (r < 3.2) return [15, 0, 10, 255];
  if (r < 4.6) return [120, 5, 25, 255];
  if (r < 5.8) return [230, 40, 60, 255];
  if (r < 7.4) return [230, 40, 60, Math.round(150 * (1 - (r - 5.8) / 1.6))];
  return [0, 0, 0, 0];
});

// Sello del clan: doble círculo, estrella de 5 puntas y marcas. Blanco (se tiñe). 32x32.
png("sello_gremory.png", 32, (x, y) => {
  const cx = 15.5, cy = 15.5;
  const r = Math.hypot(x - cx, y - cy);
  const ang = Math.atan2(y - cy, x - cx);
  if (Math.abs(r - 15.2) < 0.7 || Math.abs(r - 12.4) < 0.55) return [255, 255, 255, 255];
  if (r > 12.9 && r < 14.7) {
    const k = ((ang + Math.PI) / (2 * Math.PI)) * 20;
    return Math.abs((k % 1) - 0.5) < 0.2 ? [255, 255, 255, 220] : [0, 0, 0, 0];
  }
  // estrella de 5 puntas inscrita (radio 12)
  const pts = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [cx + Math.cos(a) * 12, cy + Math.sin(a) * 12];
  });
  for (let i = 0; i < 5; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 2) % 5];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const d = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / len;
    const t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (len * len);
    if (d < 0.65 && t >= 0 && t <= 1) return [255, 255, 255, 240];
  }
  if (Math.abs(r - 4.5) < 0.5) return [255, 255, 255, 255];
  if (r < 12.4) return [255, 255, 255, 40];
  return [0, 0, 0, 0];
});

console.log("texturas de Rias listas");
