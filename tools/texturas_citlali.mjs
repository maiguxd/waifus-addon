// Genera las texturas de partículas propias de Citlali (Itzpapa, cráneo de obsidiana, escudo de ópalo).
// Uso: node tools/texturas_citlali.mjs
import { png } from "./png.mjs";

/** @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => /** @type {[number,number,number,number]} */ (pal[rows[y]?.[x] ?? "."] ?? [0, 0, 0, 0]));
}

const P = {
  K: [30, 25, 45, 255], // obsidiana
  O: [70, 55, 100, 255], // obsidiana clara
  C: [120, 230, 255, 255], // brillo cian
  W: [235, 250, 255, 255],
  P: [255, 120, 200, 255], // rosa
  Y: [255, 220, 90, 255],
};

// Itzpapa: estrellita de obsidiana con ojos brillantes y lentes.
pixels("itzpapa.png", [
  ".......C........",
  "......CKC.......",
  "......KOK.......",
  ".C...KOOOK...C..",
  ".CKKKOOOOOKKKC..",
  "..KOOWWOWWOOK...",
  "...KOWCOWCOK....",
  "....KOOOOOK.....",
  "....KOPOOPOK....",
  "...KOOOKOOOOK...",
  "...KOOK.KOOOK...",
  "..KOK.....KOK...",
  "..CK.......KC...",
  "................",
  "................",
  "................",
], P);

// Cráneo espiritual de obsidiana con ojos cian.
pixels("craneo_obsidiana.png", [
  "................",
  "....KKKKKKK.....",
  "...KOOOOOOOK....",
  "..KOOOYOYOOOK...",
  "..KOOOOOOOOOK...",
  "..KOCCOOOCCOK...",
  "..KOCWOOOWCOK...",
  "..KOOOOKOOOOK...",
  "...KOOOKOOOK....",
  "....KOOOOOK.....",
  "....KWKWKWK.....",
  ".....KKKKK......",
  "................",
  "................",
  "................",
  "................",
], P);

// Escudo de ópalo (32x32): hexágono iridiscente translúcido.
png("escudo_opalo.png", 32, (x, y) => {
  const dx = x - 15.5, dy = y - 15.5;
  const a = Math.atan2(dy, dx);
  const r = Math.hypot(dx, dy);
  const sector = Math.PI / 3;
  const hex = 14 * Math.cos(sector / 2) / Math.cos(((a % sector) + sector) % sector - sector / 2);
  if (r > hex) return [0, 0, 0, 0];
  const edge = hex - r < 1.6;
  const hue = (a / (Math.PI * 2) + r / 28) * Math.PI * 2;
  const R = 180 + 60 * Math.sin(hue), G = 200 + 50 * Math.sin(hue + 2), B = 230 + 25 * Math.sin(hue + 4);
  return edge ? [Math.round(R), Math.round(G), Math.round(B), 255] : [Math.round(R), Math.round(G), Math.round(B), 70];
});

console.log("texturas de Citlali listas");
