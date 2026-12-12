// Genera las texturas de partículas propias de Mona (estrella astral y marca del Presagio).
// Uso: node tools/texturas_mona.mjs
import { png } from "./png.mjs";

// Estrella astral de 4 puntas (32x32), blanca al centro y morada-azul en las puntas.
png("estrella_astral.png", 32, (x, y) => {
  const dx = Math.abs(x - 15.5), dy = Math.abs(y - 15.5);
  const d = Math.pow(dx, 0.5) + Math.pow(dy, 0.5); // forma de estrella de 4 puntas
  if (d > 5.2) {
    const r = Math.hypot(dx, dy);
    return r < 7 ? [170, 140, 255, Math.round((1 - r / 7) * 120)] : [0, 0, 0, 0];
  }
  const k = 1 - d / 5.2;
  return [Math.round(150 + 105 * k), Math.round(120 + 135 * k), 255, 255];
});

// Marca del Presagio: círculo astrológico morado con estrella y anillo de agua.
png("presagio_mona.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const r = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  if (r > 14.5) return [0, 0, 0, 0];
  if (r > 13) return [120, 90, 230, 255]; // anillo exterior
  if (r > 11.5 && r <= 12.2) return [90, 200, 255, 230]; // anillo de agua
  // marcas del zodiaco
  if (r > 9.5 && r <= 11 && Math.cos(a * 12) > 0.85) return [200, 180, 255, 255];
  // estrella central de 4 puntas
  const s = Math.pow(Math.abs(dx), 0.5) + Math.pow(Math.abs(dy), 0.5);
  if (s < 4.2) return [235, 225, 255, 255];
  if (r < 9) return [70, 40, 140, 110];
  return [0, 0, 0, 0];
});

console.log("texturas de Mona listas");
