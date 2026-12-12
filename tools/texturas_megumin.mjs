// Genera las texturas de partículas propias de Megumin (círculo mágico carmesí y humo).
// Uso: node tools/texturas_megumin.mjs
import { png } from "./png.mjs";

// Círculo mágico: doble anillo, hexagrama y runas. Blanco; la partícula lo tiñe de rojo. 32x32.
png("circulo_carmesi.png", 32, (x, y) => {
  const cx = 15.5, cy = 15.5;
  const r = Math.hypot(x - cx, y - cy);
  const ang = Math.atan2(y - cy, x - cx);
  if (Math.abs(r - 15.2) < 0.7 || Math.abs(r - 11.6) < 0.6) return [255, 255, 255, 255];
  // runas: puntitos entre los dos anillos
  if (r > 12.4 && r < 14.6) {
    const k = ((ang + Math.PI) / (2 * Math.PI)) * 16;
    if (Math.abs((k % 1) - 0.5) < 0.18 && Math.abs(r - 13.5) < 0.8) return [255, 255, 255, 230];
    return [0, 0, 0, 0];
  }
  // hexagrama: dos triángulos de radio 11.2
  for (const off of [-Math.PI / 2, Math.PI / 2]) {
    for (let i = 0; i < 3; i++) {
      const a1 = off + (i * 2 * Math.PI) / 3, a2 = a1 + (2 * Math.PI) / 3;
      const x1 = cx + Math.cos(a1) * 11.2, y1 = cy + Math.sin(a1) * 11.2;
      const x2 = cx + Math.cos(a2) * 11.2, y2 = cy + Math.sin(a2) * 11.2;
      const len = Math.hypot(x2 - x1, y2 - y1);
      const d = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / len;
      const t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (len * len);
      if (d < 0.65 && t >= 0 && t <= 1) return [255, 255, 255, 240];
    }
  }
  if (Math.abs(r - 5.6) < 0.55) return [255, 255, 255, 255];
  if (r < 1.6) return [255, 255, 255, 255];
  if (r < 11.6) return [255, 255, 255, 45];
  return [0, 0, 0, 0];
});

// Bocanada de humo suave (blanca; la partícula la tiñe de gris). 16x16.
png("humo.png", 16, (x, y) => {
  const r = Math.hypot(x - 7.5, y - 7.5) / 7.5;
  const noise = ((x * 7 + y * 13) % 5) / 25;
  const a = Math.max(0, 1 - r * r - noise);
  return [255, 255, 255, Math.round(a * 220)];
});

console.log("texturas de Megumin listas");
