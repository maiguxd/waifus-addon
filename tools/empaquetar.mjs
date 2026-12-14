// Empaqueta el addon en dist/Waifus_vX.Y.Z.mcaddon con el script ofuscado.
// El código fuente (behavior_packs/.../main.js) NO se toca: se ofusca una copia.
// Uso: node tools/empaquetar.mjs            (normal, sin ofuscar)
//      node tools/empaquetar.mjs --ofuscar  (script ofuscado, opcional)
import { execFileSync } from "node:child_process";
import { renameSync, cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync, existsSync } from "node:fs";
import { readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const R = (p) => join(ROOT, p);
const ver = JSON.parse(readFileSync(R("behavior_packs/waifus_bp/manifest.json"), "utf8")).header.version.join(".");

const work = mkdtempSync(join(tmpdir(), "waifus-pkg-"));
const bp = join(work, "waifus_bp");
const rp = join(work, "waifus_rp");
cpSync(R("behavior_packs/waifus_bp"), bp, { recursive: true });
cpSync(R("resource_packs/waifus_rp"), rp, { recursive: true });

// Ofusca el script en la copia (no el original), solo si se pide con --ofuscar.
if (process.argv.includes("--ofuscar")) {
  const script = join(bp, "scripts", "main.js");
  console.log("Ofuscando el script...");
  execFileSync("npx", ["--yes", "javascript-obfuscator", script, "--output", script,
    "--compact", "true",
    "--control-flow-flattening", "false",
    "--dead-code-injection", "false",
    "--string-array", "true", "--string-array-threshold", "0.75",
    "--identifier-names-generator", "mangled",
    "--rename-globals", "false",
    "--self-defending", "false",
  ], { stdio: "inherit", shell: true });

  // Aviso de copyright arriba del script ofuscado.
  const banner = `/* Waifus Add-On v${ver} © maiguxd (TikTok @maigu.xd) — Todos los derechos reservados.\n` +
    ` * Prohibido redistribuir, revender o reclamar como propio. github.com/maiguxd/waifus-addon */\n`;
  writeFileSync(script, banner + readFileSync(script, "utf8"));


}

mkdirSync(R("dist"), { recursive: true });
// Borra .mcaddon viejos.
for (const f of (existsSync(R("dist")) ? readdirSync(R("dist")) : [])) if (f.endsWith(".mcaddon")) rmSync(R(join("dist", f)));
const out = R(`dist/Waifus_v${ver}.mcaddon`);
const tar = process.env.SystemRoot ? join(process.env.SystemRoot, "System32", "tar.exe") : "tar";
// tar -a solo arma un zip si la extensión es .zip; se crea así y se renombra a .mcaddon.
const zip = join(work, "waifus.zip");
execFileSync(tar, ["-a", "-cf", zip, "-C", work, "waifus_bp", "waifus_rp"], { stdio: "inherit" });
renameSync(zip, out);
rmSync(work, { recursive: true, force: true });
console.log(`\nListo: dist/Waifus_v${ver}.mcaddon`);
