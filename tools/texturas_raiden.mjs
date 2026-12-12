// Genera las texturas de partículas propias de Raiden (ojo y sello eléctrico).
// Uso: node tools/texturas_raiden.mjs
import { png } from "./png.mjs";

// Ojo del Juicio Tormentoso: ojo violeta con pupila rasgada, 16x16.
png("ojo_electro.png", 16, (x, y) => {
  const cx = 7.5, cy = 7.5;
  const dx = (x - cx) / 7.6, dy = (y - cy) / (4.6 * (1 - 0.35 * Math.abs((x - cx) / 7.6)));
  const lens = dx * dx + dy * dy; // forma de almendra
  if (lens > 1) return [0, 0, 0, 0];
  if (lens > 0.72) return [215, 170, 255, 255]; // borde brillante
  const r = Math.hypot(x - cx, y - cy);
  if (Math.abs(x - cx) < 0.6 && r < 2.6) return [30, 6, 50, 255]; // pupila rasgada
  if (r < 2.6) return [170, 90, 255, 255]; // iris
  if (r < 3.4) return [240, 220, 255, 255]; // anillo del iris
  return [70, 25, 120, 255]; // blanco del ojo, oscuro
});

// Sello eléctrico del suelo: círculos y un triángulo, blanco (se tiñe en la partícula), 32x32.
png("sello_electro.png", 32, (x, y) => {
  const cx = 15.5, cy = 15.5;
  const r = Math.hypot(x - cx, y - cy);
  const ang = Math.atan2(y - cy, x - cx);
  const ring = (rad, w) => Math.abs(r - rad) < w;
  if (ring(15, 0.8) || ring(12, 0.6)) return [255, 255, 255, 255];
  // marcas cada 30° entre los dos anillos
  if (r > 12 && r < 15 && Math.abs(((ang * 6) / Math.PI + 60) % 1 - 0.5) > 0.42) return [255, 255, 255, 200];
  // triángulo inscrito (radio 11)
  for (let i = 0; i < 3; i++) {
    const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / 3, a2 = a1 + (2 * Math.PI) / 3;
    const x1 = cx + Math.cos(a1) * 11, y1 = cy + Math.sin(a1) * 11;
    const x2 = cx + Math.cos(a2) * 11, y2 = cy + Math.sin(a2) * 11;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const d = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / len;
    const t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (len * len);
    if (d < 0.7 && t >= 0 && t <= 1) return [255, 255, 255, 235];
  }
  if (r < 2.2) return [255, 255, 255, 255]; // núcleo
  if (r < 11) return [255, 255, 255, 40]; // relleno tenue
  return [0, 0, 0, 0];
});

console.log("texturas de Raiden listas");
