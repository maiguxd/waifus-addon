// Genera las texturas de partículas propias de Furina (el Salón Solitario, la Cantante, burbuja, nota, confeti).
// Uso: node tools/texturas_furina.mjs
import { png } from "./png.mjs";

/** Dibuja un mapa de caracteres de 16x16 con una paleta. @param {string} file @param {string[]} rows @param {Record<string, number[]>} pal */
function pixels(file, rows, pal) {
  png(file, 16, (x, y) => {
    const ch = rows[y]?.[x] ?? ".";
    return /** @type {[number,number,number,number]} */ (pal[ch] ?? [0, 0, 0, 0]);
  });
}

const BLUE = {
  W: [235, 250, 255, 255], // brillo
  L: [140, 215, 255, 255], // azul claro
  B: [60, 150, 235, 255], // azul
  D: [25, 70, 160, 255], // azul oscuro
  K: [20, 20, 40, 255], // negro
  Y: [255, 215, 90, 255], // dorado
  R: [200, 40, 60, 255], // rojo
};

// Caballero Usher: burbuja con sombrero de copa.
pixels("furina_usher.png", [
  "................",
  ".....KKKKKK.....",
  ".....KKKKKK.....",
  ".....KYYYYK.....",
  "...KKKKKKKKKK...",
  "....LLLLLLLL....",
  "...LBBBBBBBBL...",
  "..LBWWBBBBBBBL..",
  "..LBWBBBBBBBBL..",
  "..LBBBKBBKBBBL..",
  "..LBBBBBBBBBBL..",
  "..LBBBBRRBBBBL..",
  "...LBBBBBBBBL...",
  "....LLLLLLLL....",
  "......D..D......",
  "................",
], BLUE);

// Surintendante Chevalmarin: caballito de mar.
pixels("furina_caballito.png", [
  "................",
  "......LLLL......",
  ".....LBBBBL.....",
  "....LBBWKBBBBL..",
  "....LBBBBBLLBBL.",
  ".....LBBBBL..LL.",
  "......LBBBL.....",
  ".....LBBBBDL....",
  ".....LBBBBDL....",
  "......LBBBBL....",
  ".......LBBBL....",
  "........LBBL....",
  ".......LBBL.....",
  "......LBBL......",
  ".......LL.......",
  "................",
], BLUE);

// Mademoiselle Crabaletta: cangrejo.
pixels("furina_cangrejo.png", [
  "................",
  "..BB........BB..",
  ".BLLB......BLLB.",
  ".BB.B......B.BB.",
  "..BB........BB..",
  "...B..W..W..B...",
  "....BBKBBKBB....",
  "...BBLLLLLLBB...",
  "..BBLLWLLLLLBB..",
  "..BBBBBBBBBBBB..",
  "...BBBBBBBBBB...",
  "..D.D.D..D.D.D..",
  ".D..D......D..D.",
  "................",
  "................",
  "................",
], BLUE);

// Cantante de Muchas Aguas: dama de agua con corona y nota.
pixels("furina_cantante.png", [
  "......Y.Y.Y.....",
  "......YYYYY.....",
  ".....LLLLLLL....",
  "....LWWBBBBBL...",
  "....LWBKBKBBL...",
  "....LBBBRBBBL...",
  ".....LBBBBBL....",
  "......LBBBL.....",
  ".....LBBBBBL....",
  "....LBBLBBBBL...",
  "...LBBLLBBBBBL..",
  "..LBBBBBBBBBBBL.",
  "..LBBBBBBBBBBBL.",
  "...LLBBBBBBBLL..",
  ".....LLLLLLL....",
  "................",
], BLUE);

// Burbuja: anillo con brillo (blanca; se tiñe).
png("burbuja.png", 16, (x, y) => {
  const r = Math.hypot(x - 7.5, y - 7.5);
  if (Math.hypot(x - 5, y - 5) < 1.3) return [255, 255, 255, 255];
  if (r > 6.2 && r < 7.6) return [255, 255, 255, 230];
  if (r <= 6.2) return [255, 255, 255, 50];
  return [0, 0, 0, 0];
});

// Nota musical (blanca; se tiñe).
pixels("nota.png", [
  "................",
  "........WWWW....",
  "........WWWWWW..",
  "........WW..WWW.",
  "........WW....W.",
  "........WW......",
  "........WW......",
  "........WW......",
  "........WW......",
  "....WWWWWW......",
  "...WWWWWWW......",
  "...WWWWWWW......",
  "....WWWWW.......",
  "................",
  "................",
  "................",
], { W: [255, 255, 255, 255] });

// Confeti: tirita blanca (cada partícula toma un color al azar).
png("confeti.png", 16, (x, y) => (x >= 4 && x <= 11 && y >= 6 && y <= 9 ? [255, 255, 255, 255] : [0, 0, 0, 0]));

console.log("texturas de Furina listas");
