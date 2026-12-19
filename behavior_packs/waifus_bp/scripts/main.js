import { world, system, EntityDamageCause, ItemStack, EquipmentSlot, MolangVariableMap, BlockVolume } from "@minecraft/server";

// ---------------------------------------------------------------------------
// Estado compartido con el resource pack (animaciones)
// waifus:state  0 = normal, 1 = mimos, 2 = lanzando habilidad, 3 = agotada
// waifus:sitting  true si está sentada
// ---------------------------------------------------------------------------
const STATE = "waifus:state";
const SITTING = "waifus:sitting";
const ST_IDLE = 0;
const ST_PET = 1;
const ST_CAST = 2;
const ST_TIRED = 3;

/** @type {Record<string, { name: string, food: string, color: string, petLines: string[], tiredLines?: string[] }>} */
const WAIFUS = {
  "waifus:megumin": {
    name: "Megumin",
    food: "waifu:pocion_mana",
    color: "§c",
    petLines: [
      "¡N-no me despeines! ...bueno, un poquito más.",
      "Una gran archimaga también merece mimos.",
      "Si sigues así, te dedico mi próxima explosión.",
    ],
    tiredLines: ["No puedo moverme... pero no pares.", "Cárgame a casa... digo, sigue."],
  },
  "waifus:raiden": {
    name: "Raiden Shogun",
    food: "waifu:dango_tricolor",
    color: "§5",
    petLines: [
      "...Esto no estaba en mis planes. No te detengas.",
      "Qué sensación tan extraña... y agradable.",
      "La eternidad puede esperar un momento.",
    ],
  },
  "waifus:furina": {
    name: "Furina",
    food: "waifu:macaron_fontaine",
    color: "§b",
    petLines: [
      "¡Por fin alguien reconoce a la estrella del espectáculo!",
      "Hmph, sigue así y te ganarás un aplauso.",
      "¡Esto merece una ovación de pie!",
    ],
  },
  "waifus:arlecchino": {
    name: "Arlecchino", food: "waifu:rosa_carmesi", color: "§4",
    petLines: ["Bajar la guardia... solo contigo, ¿entendido?", "Que los niños de la Casa no vean esto.", "Mmm. Tu mano es cálida."],
  },
  "waifus:citlali": {
    name: "Citlali", food: "waifu:craneo_obsidiana", color: "§b",
    petLines: ["¡Oye! Me vas a despeinar... bueno, sigue.", "Esto es mejor que jugar videojuegos toda la noche.", "Te leo la fortuna: hoy me das más mimos."],
  },
  "waifus:columbina": {
    name: "Columbina", food: "waifu:caja_musical", color: "§f",
    petLines: ["Shh... déjame cantarte algo mientras tanto.", "Qué tranquilidad... como una noche de luna.", "Mmm~ podría quedarme dormida así."],
  },
  "waifus:ganyu": {
    name: "Ganyu", food: "waifu:flor_qingxin", color: "§9",
    petLines: ["¡Ah! ¡N-no los cuernos! ...el cabello sí.", "Esto relaja más que una siesta en el campo.", "Gracias... trabajaré aún más duro."],
  },
  "waifus:hu_tao": {
    name: "Hu Tao", food: "waifu:tarjeta_funeraria", color: "§6",
    petLines: ["¡Jeje! ¿Quieres un descuento en la funeraria?", "¡Más mimos, más mimos!", "Hasta los fantasmitas están celosos."],
  },
  "waifus:kurumi": {
    name: "Kurumi Tokisaki", food: "waifu:reloj_zafkiel", color: "§4",
    petLines: ["Ara ara~ qué atrevido.", "Ufufu... ahora tu tiempo me pertenece.", "Sigue así y quizás te perdone... por hoy."],
  },
  "waifus:mavuika": {
    name: "Mavuika", food: "waifu:brasa_solar", color: "§6",
    petLines: ["¡Ja! Esto calienta más que cualquier fuego.", "Una guerrera también sabe disfrutar esto.", "Bien hecho, compañero."],
  },
  "waifus:mona": {
    name: "Mona", food: "waifu:carta_astral", color: "§5",
    petLines: ["¡Las estrellas predijeron esto! ...creo.", "No es por el dinero, es por la experiencia.", "Mi horóscopo dijo que hoy sería un buen día."],
  },
  "waifus:mualani": {
    name: "Mualani", food: "waifu:brocheta_pescado", color: "§3",
    petLines: ["¡Wuuu! ¡Esto es mejor que surfear!", "¡Jeje, me haces cosquillas!", "¡Vamos a la playa después!"],
  },
  "waifus:power": {
    name: "Power", food: "waifu:filete_crudo", color: "§c",
    petLines: ["¡Claro que te dejo! ¡Soy la mejor, después de todo!", "Hmm... no está mal, humano.", "¡Esto no significa que te dé mi carne!"],
  },
  "waifus:rias": {
    name: "Rias Gremory", food: "waifu:peon_ajedrez", color: "§4",
    petLines: ["Qué lindo eres... sigue así.", "Un buen sirviente merece su recompensa.", "Mmm, me gusta esto."],
  },
  "waifus:sandrone": {
    name: "Sandrone", food: "waifu:engranaje_dorado", color: "§7",
    petLines: ["...No estoy hecha para esto. Continúa.", "Análisis: sensación agradable. Repetir.", "No le cuentes a mis autómatas."],
  },
  "waifus:varesa": {
    name: "Varesa", food: "waifu:fruta_tropical", color: "§d",
    petLines: ["¡Jaja! ¡Ya me dio hambre otra vez!", "¡Esto me da energía para saltar más alto!", "¡Gracias, compañero de equipo!"],
  },
  "waifus:yae_miko": {
    name: "Yae Miko", food: "waifu:tofu_frito", color: "§d",
    petLines: ["Fufu~ ¿intentas ganarte mi favor?", "Qué zorrito tan obediente eres.", "Bien, te concedo cinco minutos más."],
  },
  "waifus:zero_two": {
    name: "Zero Two", food: "waifu:pan_miel", color: "§c",
    petLines: ["Darling~ no pares.", "Te encontré, darling.", "¿Quieres probar mi miel?"],
  },
};

const busyUntil = new Map(); // id -> tick en que termina el estado actual
const cooldowns = new Map(); // id+clave -> tick en que vuelve a estar lista
const lastHurt = new Map(); // id -> último tick en que recibió daño
const salonUntil = new Map(); // id -> tick en que se va el Salón de Furina
/** @type {Map<string, { entity: import("@minecraft/server").Entity, tick: number }>} */
const combatTarget = new Map(); // id -> enemigo con el que está peleando

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
const now = () => system.currentTick;
const cdReady = (e, key) => (cooldowns.get(e.id + key) ?? 0) <= now();
const setCd = (e, key, ticks) => cooldowns.set(e.id + key, now() + ticks);

const OWNER_PROP = "waifus:owner";

/** ID del jugador dueño. Se guarda en la waifu porque el juego no siempre lo expone al script.
 * @param {import("@minecraft/server").Entity} w @returns {string | undefined} */
function ownerIdOf(w) {
  if (!w.hasComponent("minecraft:is_tamed")) return undefined;
  const saved = w.getDynamicProperty(OWNER_PROP);
  if (typeof saved === "string") return saved;
  const id = w.getComponent("minecraft:tameable")?.tamedToPlayerId;
  if (id) {
    w.setDynamicProperty(OWNER_PROP, id);
    return id;
  }
  // Waifus domadas antes de la v3.7.3: si solo hay un jugador en el mundo, es él.
  const players = world.getAllPlayers();
  if (players.length === 1) {
    w.setDynamicProperty(OWNER_PROP, players[0].id);
    return players[0].id;
  }
  return undefined;
}

/** El jugador dueño si está conectado (en cualquier dimensión).
 * @param {import("@minecraft/server").Entity} w @returns {import("@minecraft/server").Player | undefined} */
function ownerAny(w) {
  const id = ownerIdOf(w);
  if (!id) return undefined;
  return world.getAllPlayers().find((p) => p.id === id && p.isValid);
}

/** @param {import("@minecraft/server").Entity} e */
function getState(e) {
  const v = e.getProperty(STATE);
  return typeof v === "number" ? v : ST_IDLE;
}

/** @param {import("@minecraft/server").Entity} e */
function setState(e, state, ticks, skill = 0) {
  e.setProperty(STATE, state);
  busyUntil.set(e.id, now() + ticks);
  if (state === ST_CAST) {
    try {
      e.setProperty("waifus:skill", skill);
    } catch {
      // entidad sin la propiedad
    }
    fxCast(e);
    raidenGainResolve(e);
    mavGainNear(e, 10);
  }
}

// ---------------------------------------------------------------------------
// Efectos de ataque (partículas waifu:*): "cast" al lanzar, "hit" al pegar
// ---------------------------------------------------------------------------
/** @type {Record<string, { cast: string, hit: string }>} */
const FX = {
  "waifus:megumin": { cast: "baston_archimaga_carga", hit: "baston_archimaga_explosion" },
  "waifus:raiden": { cast: "espada_musou_rayos", hit: "espada_musou_corte" },
  "waifus:furina": { cast: "espada_fontaine_gotas", hit: "espada_fontaine_chapoteo" },
  "waifus:arlecchino": { cast: "guadana_carmesi_chispas", hit: "guadana_carmesi_arco" },
  "waifus:citlali": { cast: "catalizador_estelar_brillo", hit: "catalizador_estelar_estrellas" },
  "waifus:columbina": { cast: "catalizador_lunar_destellos", hit: "catalizador_lunar_media_luna" },
  "waifus:ganyu": { cast: "arco_escarcha_flecha", hit: "arco_escarcha_fragmentos" },
  "waifus:hu_tao": { cast: "baculo_homa_mariposas", hit: "baculo_homa_llamas" },
  "waifus:kurumi": { cast: "pistola_zafkiel_reloj", hit: "pistola_zafkiel_disparo" },
  "waifus:kurumi_clone": { cast: "mosquete_zafkiel_reloj", hit: "mosquete_zafkiel_disparo" },
  "waifus:mavuika": { cast: "espadon_solar_llamas", hit: "espadon_solar_ola" },
  "waifus:mona": { cast: "orbe_astrologico_estrellas", hit: "orbe_astrologico_marea" },
  "waifus:mualani": { cast: "catalizador_tiburon_ola_agua", hit: "catalizador_tiburon_mordida" },
  "waifus:power": { cast: "martillo_sangre_salpicadura", hit: "martillo_sangre_onda" },
  "waifus:rias": { cast: "orbe_destruccion_carga", hit: "orbe_destruccion_esfera" },
  "waifus:sandrone": { cast: "llave_cuerda_engranajes", hit: "llave_cuerda_chispas" },
  "waifus:varesa": { cast: "guanteletes_relampago_chispas", hit: "guanteletes_relampago_rayo" },
  "waifus:yae_miko": { cast: "libro_kagura_fuego_zorro", hit: "libro_kagura_rayo" },
  "waifus:zero_two": { cast: "lanza_strelizia_estela", hit: "lanza_strelizia_impacto" },
};

/** Arma que sostiene el jugador -> efectos de su dueña. @type {Record<string, { cast: string, hit: string }>} */
const WEAPON_FX = {};
for (const weapon of ["arco_escarcha","baculo_homa","baston_archimaga","catalizador_estelar","catalizador_lunar","catalizador_tiburon","espada_fontaine","espada_musou","espadon_solar","guadana_carmesi","guanteletes_relampago","lanza_strelizia","libro_kagura","llave_cuerda","martillo_sangre","mosquete_zafkiel","orbe_astrologico","orbe_destruccion","pistola_zafkiel"]) {
  const fx = Object.values(FX).find((f) => f.cast.startsWith(weapon + "_"));
  if (fx) WEAPON_FX["waifu:" + weapon] = fx;
}

/** Punto delante del pecho de una entidad. @param {import("@minecraft/server").Entity} e @param {number} ahead */
function front(e, ahead) {
  const d = e.getViewDirection();
  return { x: e.location.x + d.x * ahead, y: e.location.y + 1.2, z: e.location.z + d.z * ahead };
}

/** @param {import("@minecraft/server").Entity} e */
function fxCast(e) {
  const fx = FX[e.typeId];
  if (fx) particle(e.dimension, "waifu:" + fx.cast, front(e, 0.6));
}

/** Efecto de impacto; como mucho uno cada 6 ticks por atacante para no saturar.
 * @param {import("@minecraft/server").Entity} attacker @param {import("@minecraft/server").Vector3} loc @param {{ cast: string, hit: string } | undefined} [fx] */
function fxHit(attacker, loc, fx = FX[attacker.typeId]) {
  if (!fx || !cdReady(attacker, "fx")) return;
  setCd(attacker, "fx", 6);
  particle(attacker.dimension, "waifu:" + fx.hit, loc);
}

/** @param {import("@minecraft/server").Entity} e */
function isTamed(e) {
  return e.hasComponent("minecraft:is_tamed");
}

/** @param {import("@minecraft/server").Entity} e */
function heal(e, amount) {
  const h = e.getComponent("minecraft:health");
  if (!h) return;
  h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + amount));
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

/** @param {import("@minecraft/server").Entity} e */
function chest(e) {
  return { x: e.location.x, y: e.location.y + 1.2, z: e.location.z };
}

/** @param {import("@minecraft/server").Dimension} dim */
function particle(dim, id, loc) {
  try {
    dim.spawnParticle(id, loc);
  } catch {
    // partícula fuera de chunks cargados
  }
}

/** @param {import("@minecraft/server").Dimension} dim */
function sound(dim, id, loc, volume = 1, pitch = 1) {
  try {
    dim.playSound(id, loc, { volume, pitch });
  } catch {
    // ignorar
  }
}

/** @param {import("@minecraft/server").Dimension} dim */
function beam(dim, from, to, id) {
  const d = dist(from, to);
  const steps = Math.min(40, Math.max(1, Math.floor(d / 0.5)));
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    particle(dim, id, { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f, z: from.z + (to.z - from.z) * f });
  }
}

/** @param {import("@minecraft/server").Dimension} dim */
function ring(dim, center, radius, id, points) {
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    particle(dim, id, { x: center.x + Math.cos(a) * radius, y: center.y + 0.2, z: center.z + Math.sin(a) * radius });
  }
}

/** Mensaje en la barra de acción para los jugadores cercanos. */
/** @param {import("@minecraft/server").Entity} e @param {string} text */
function announce(e, text) {
  for (const p of e.dimension.getPlayers({ location: e.location, maxDistance: 48 })) {
    p.onScreenDisplay.setActionBar(text);
  }
}

/** @param {import("@minecraft/server").Entity} attacker @param {import("@minecraft/server").Entity} victim @param {number} amount @param {EntityDamageCause} cause */
function damage(attacker, victim, amount, cause) {
  try {
    if (attacker.isValid && victim.isValid) fxHit(attacker, chest(victim));
    victim.applyDamage(amount * affDamage(attacker), { cause, damagingEntity: attacker });
  } catch {
    // la entidad ya no existe
  }
}

/** Daña monstruos en un radio, más el objetivo actual de la waifu. */
/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Vector3} center @param {number} radius @param {number} amount @param {EntityDamageCause} cause @param {import("@minecraft/server").Entity | undefined} target */
function areaDamage(w, center, radius, amount, cause, target) {
  const fx = FX[w.typeId];
  if (fx) particle(w.dimension, "waifu:" + fx.hit, { x: center.x, y: center.y + 1, z: center.z });
  const hit = new Set();
  for (const e of w.dimension.getEntities({ location: center, maxDistance: radius, families: ["monster"] })) {
    if (e.hasComponent("minecraft:is_tamed")) continue;
    hit.add(e.id);
    damage(w, e, amount, cause);
  }
  if (target && target.isValid && !hit.has(target.id) && dist(target.location, center) <= radius + 1) {
    damage(w, target, amount, cause);
  }
}

/**
 * Objetivo actual: con quien está peleando (lo que golpeó o lo que le pegó a ella o a un jugador cercano)
 * o, si está domada, el monstruo más cercano (sin despertar al Warden).
 */
/** @param {import("@minecraft/server").Entity} w @returns {import("@minecraft/server").Entity | undefined} */
function findTarget(w) {
  const c = combatTarget.get(w.id);
  if (c && c.entity.isValid && now() - c.tick < 200 && dist(c.entity.location, w.location) < 32) return c.entity;
  combatTarget.delete(w.id);
  if (!isTamed(w)) return undefined;
  const near = w.dimension.getEntities({
    location: w.location,
    maxDistance: 14,
    families: ["monster"],
    excludeFamilies: ["warden"],
    closest: 1,
  });
  if (near[0]) return near[0];
  // Jefes: los ven desde 30 bloques.
  for (const type of BOSSES) {
    if (type === "minecraft:warden") continue;
    const b = w.dimension.getEntities({ type, location: w.location, maxDistance: BOSS_RANGE, closest: 1 })[0];
    if (b) return b;
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// MEGUMIN
//  - Fuego Carmesí: bola de fuego con estela que quema.
//  - ¡EXPLOSIÓN!: conjuro con círculos mágicos apilados, pilar de luz, bola de fuego,
//    onda y hongo de humo. Contra jefes usa la EXPLOSIÓN MÁXIMA (conjuro más largo, más grande).
//  - Bastonazo: si un enemigo se le pega, lo aleja de un golpe (no es de cuerpo a cuerpo).
//  - Explosión diaria: domada y sin pelea, una vez al día lanza su explosión al cielo,
//    le pone puntos y te inspira (Fuerza).
//  - Ojos carmesí: le brillan mientras conjura.
// ---------------------------------------------------------------------------
const BOSSES = ["minecraft:warden", "minecraft:wither", "minecraft:ender_dragon", "minecraft:elder_guardian"];

/** @param {import("@minecraft/server").Entity} t */
function isBoss(t) {
  if (BOSSES.includes(t.typeId)) return true;
  const hp = t.getComponent("minecraft:health");
  return !!hp && hp.effectiveMax >= 200;
}

/** @param {import("@minecraft/server").Entity} t */
function isBigFight(t) {
  const hp = t.getComponent("minecraft:health");
  if (hp && hp.effectiveMax >= 80) return true;
  return t.dimension.getEntities({ location: t.location, maxDistance: 6, families: ["monster"] }).length >= 3;
}

/** Sacude la cámara de los jugadores cercanos. @param {import("@minecraft/server").Dimension} dim @param {Vector3} c */
function shake(dim, c, intensity, seconds, radius) {
  try {
    dim.runCommand(`camerashake add @a[x=${c.x.toFixed(1)},y=${c.y.toFixed(1)},z=${c.z.toFixed(1)},r=${radius}] ${intensity} ${seconds} positional`);
  } catch {
    // sin jugadores cerca
  }
}

/** @param {Entity} w */
function meguminEyes(w) {
  const p = front(w, 0.28);
  particle(w.dimension, "waifu:megumin_ojos", { x: p.x, y: w.location.y + 1.55, z: p.z });
}

/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Entity | undefined} t */
function megumin(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);

  if (d <= 2.5 && cdReady(w, "baston")) return meguminBonk(w, t);
  if (cdReady(w, "boom") && d <= 28 && isBigFight(t)) return castExplosion(w, t, isBoss(t));
  if (cdReady(w, "bolt") && d <= 20) meguminFireball(w, t);
}

/** Fuego Carmesí: la bola viaja hasta el objetivo y estalla. @param {Entity} w @param {Entity} t */
function meguminFireball(w, t) {
  setCd(w, "bolt", 40);
  sound(w.dimension, "mob.blaze.shoot", w.location, 0.8, 1.4);
  const from = front(w, 0.6);
  const to = chest(t);
  const steps = Math.max(2, Math.min(8, Math.round(dist(from, to) / 2.5)));
  for (let i = 1; i <= steps; i++) {
    later(w, i, () => {
      const k = i / steps;
      const p = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, z: from.z + (to.z - from.z) * k };
      particle(w.dimension, "waifu:megumin_bola_fuego", p);
      if (i === steps) {
        particle(w.dimension, "waifu:megumin_chispazo", p);
        sound(w.dimension, "mob.ghast.fireball", p, 0.6, 1.3);
        if (t.isValid) {
          damage(w, t, 10, EntityDamageCause.magic);
          t.setOnFire(2, true);
        }
      }
    });
  }
}

/** Bastonazo: aleja al enemigo que se le pegó. @param {Entity} w @param {Entity} t */
function meguminBonk(w, t) {
  setCd(w, "baston", 100); // 5 s
  setState(w, ST_CAST, 12, 2);
  announce(w, "§c¡Bonk! §7¡No te me acerques, yo soy de largo alcance!");
  later(w, 6, () => {
    if (!t.isValid) return;
    sound(w.dimension, "random.anvil_land", t.location, 0.4, 1.9);
    particle(w.dimension, "waifu:megumin_aturdido", { x: t.location.x, y: t.location.y + 2.1, z: t.location.z });
    const dx = t.location.x - w.location.x, dz = t.location.z - w.location.z;
    const l = Math.hypot(dx, dz) || 1;
    damage(w, t, 8, EntityDamageCause.entityAttack);
    try {
      t.applyKnockback({ x: (dx / l) * 2.4, z: (dz / l) * 2.4 }, 0.45);
    } catch {
      // algunas entidades no se pueden empujar
    }
    effect(t, "slowness", 40, 2);
  });
}

/** Conjuro de la EXPLOSIÓN. @param {Entity} w @param {Entity} t @param {boolean} max */
function castExplosion(w, t, max) {
  setCd(w, "boom", 1200); // 60 s
  const chant = max ? 70 : 50;
  setState(w, ST_CAST, chant + 6, 1);
  const lines = max
    ? ["§4«Llama carmesí, más antigua que el tiempo...»", "§4«...reúne todo el maná de este mundo...»", "§4«...y vuelve cenizas a mi enemigo!»"]
    : ["§c«Carmesí que duerme en mi interior...»", "§c«...¡despierta y arrasa todo a mi paso!»"];
  lines.forEach((line, i) => later(w, Math.floor((i * chant) / lines.length), () => announce(w, line)));
  sound(w.dimension, "beacon.activate", w.location, 2, max ? 0.5 : 0.6);

  let center = { ...t.location };
  const levels = max ? 4 : 3;
  for (let k = 0; k < chant; k += 5) {
    later(w, k, () => {
      if (t.isValid) center = { ...t.location };
      meguminEyes(w);
      particle(w.dimension, "waifu:megumin_canto", { x: w.location.x, y: w.location.y + 0.1, z: w.location.z });
      if (k % 20 === 0) {
        particle(w.dimension, "waifu:megumin_circulo", { x: center.x, y: center.y + 0.05, z: center.z });
        // círculos apilados que van apareciendo hacia arriba
        const shown = Math.min(levels, 1 + Math.floor((k / chant) * levels));
        for (let lv = 1; lv <= shown; lv++) particle(w.dimension, "waifu:megumin_circulo_alto", { x: center.x, y: center.y + lv * 2.5, z: center.z });
        sound(w.dimension, "beacon.ambient", w.location, 1.5, 0.6 + k / chant);
      }
    });
  }
  later(w, chant, () => {
    announce(w, max ? "§4§l¡¡EXPLOSIÓN!!" : "§c§l¡EXPLOSIÓN!");
    explode(w, center, t, max);
  });
}

/** Muestra la explosión (sin daño). @param {import("@minecraft/server").Dimension} dim @param {Vector3} c @param {boolean} max */
function explosionFx(dim, c, max) {
  particle(dim, "waifu:megumin_pilar", c);
  sound(dim, "ambient.weather.thunder", c, 3, 0.7);
  system.runTimeout(() => {
    particle(dim, "waifu:megumin_destello", { x: c.x, y: c.y + 1.5, z: c.z });
    particle(dim, "waifu:megumin_bola", { x: c.x, y: c.y + 1.5, z: c.z });
    if (max) particle(dim, "waifu:megumin_bola", { x: c.x, y: c.y + 4, z: c.z });
    particle(dim, "waifu:megumin_onda", { x: c.x, y: c.y + 0.3, z: c.z });
    particle(dim, "minecraft:huge_explosion_emitter", c);
    sound(dim, "random.explode", c, 4, 0.55);
    shake(dim, c, max ? 1.2 : 0.8, max ? 2 : 1.4, 48);
  }, 4);
  system.runTimeout(() => particle(dim, "waifu:megumin_humo_columna", c), 8);
  system.runTimeout(() => particle(dim, "waifu:megumin_humo_hongo", { x: c.x, y: c.y + (max ? 11 : 8), z: c.z }), 22);
}

/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Vector3} c @param {import("@minecraft/server").Entity} t @param {boolean} max */
function explode(w, c, t, max) {
  explosionFx(w.dimension, c, max);
  system.runTimeout(() => {
    if (!w.isValid) return;
    const radius = max ? 10 : 7;
    areaDamage(w, c, radius, max ? 150 : 90, EntityDamageCause.entityExplosion, t);
    for (const e of enemiesNear(w, c, radius, t)) {
      try {
        e.setOnFire(5, true);
      } catch {
        // ignorar
      }
    }
    // Usó todo su maná: queda agotada.
    const tired = max ? 160 : 100;
    setState(w, ST_TIRED, tired);
    w.addEffect("slowness", tired, { amplifier: 10, showParticles: false });
    announce(w, "§7Megumin usó todo su maná... quedó agotada.");
  }, 4);
}

/** Explosión diaria: domada, de día y sin pelea, una vez por día de Minecraft. @param {Entity} w */
function meguminPassive(w) {
  if (!isTamed(w) || w.getProperty(SITTING) === true || getState(w) !== ST_IDLE) return;
  if ((busyUntil.get(w.id) ?? 0) > now() || Math.random() > 1 / 60) return;
  const day = world.getDay();
  if (w.getDynamicProperty("waifus:diaria") === day) return;
  const time = world.getTimeOfDay();
  if (time < 1000 || time > 11000) return;
  if (combatTarget.has(w.id) || enemiesNear(w, w.location, 16, undefined).length) return;
  const owner = ownerAny(w);
  if (!owner || !owner.isValid || owner.dimension.id !== w.dimension.id || dist(owner.location, w.location) > 16) return;

  w.setDynamicProperty("waifus:diaria", day);
  setState(w, ST_CAST, 70, 3);
  announce(w, "§cMegumin: §f¡Hora de mi explosión diaria! ¡Mira el cielo!");
  const f = flatDir(w);
  const c = { x: w.location.x + f.x * 25, y: w.location.y + 18, z: w.location.z + f.z * 25 };
  for (let k = 0; k < 50; k += 5) later(w, k, () => meguminEyes(w));
  for (let k = 0; k < 50; k += 20) later(w, k, () => particle(w.dimension, "waifu:megumin_circulo", c));
  later(w, 50, () => {
    explosionFx(w.dimension, c, false);
    later(w, 30, () => {
      const pts = 60 + Math.floor(Math.random() * 41);
      const comment = pts >= 95 ? "¡Perfecta!" : pts >= 80 ? "¡Muy buena!" : "Mañana sale mejor...";
      announce(w, `§cExplosión diaria: §e${pts} puntos §7— ${comment}`);
      if (owner.isValid) effect(owner, "strength", 3600, pts >= 95 ? 1 : 0); // 3 min de inspiración
      setState(w, ST_TIRED, 100);
      w.addEffect("slowness", 100, { amplifier: 10, showParticles: false });
    });
  });
}

// ---------------------------------------------------------------------------
// RAIDEN SHOGUN
//  - Musou Shinsetsu: sello + carga, gran corte en abanico y rayos; deja el Musou Isshin 12 s.
//  - Musou Isshin: sus golpes lanzan ondas de corte y pegan más.
//  - Ojo del Juicio Tormentoso: 20 s; cuando tú o las waifus golpean, el ojo lanza un rayo.
//  - Paso Relámpago: se lanza atravesando al enemigo.
//  - Plano de la Eutimia: con poca vida medita, no recibe daño y se cura; al final, onda eléctrica.
//  - Resolución: cuando otras waifus cercanas usan habilidades, su próximo Musou pega más.
// ---------------------------------------------------------------------------
const RAIDEN = "waifus:raiden";
/** @type {Map<string, number>} */
const raidenEye = new Map();
/** @type {Map<string, number>} */
const raidenIsshin = new Map();
/** @type {Map<string, number>} */
const raidenResolve = new Map();

/** Dirección horizontal hacia donde mira. @param {Entity} e */
function flatDir(e) {
  const d = e.getViewDirection();
  const l = Math.hypot(d.x, d.z) || 1;
  return { x: d.x / l, z: d.z / l };
}

/** Arco de corte delante de e. @param {Entity} e @param {number} radius @param {number} spread @param {number} y @param {number} tilt */
function slashArc(e, radius, spread, y, tilt, steps = 14) {
  const f = flatDir(e);
  const base = Math.atan2(f.z, f.x);
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const a = base - spread / 2 + spread * k;
    particle(e.dimension, "waifu:raiden_corte", {
      x: e.location.x + Math.cos(a) * radius,
      y: e.location.y + y + (k - 0.5) * tilt,
      z: e.location.z + Math.sin(a) * radius,
    });
  }
}

/** Enemigos en un cono delante de w. @param {Entity} w @param {number} range @param {number} half @param {Entity | undefined} t */
function enemiesInCone(w, range, half, t) {
  const f = flatDir(w);
  return enemiesNear(w, w.location, range, t).filter((e) => {
    const dx = e.location.x - w.location.x, dz = e.location.z - w.location.z;
    const l = Math.hypot(dx, dz);
    return l < 1.2 || (dx * f.x + dz * f.z) / l >= Math.cos(half);
  });
}

/** @param {Entity} w */
function eyePos(w) {
  return { x: w.location.x, y: w.location.y + 3, z: w.location.z };
}

/** @param {Entity} w */
function raidenPassive(w) {
  const t = now();
  if ((raidenEye.get(w.id) ?? 0) > t) {
    particle(w.dimension, "waifu:raiden_ojo", eyePos(w));
    if (t % 10 < 5) particle(w.dimension, "waifu:raiden_ojo_brillo", eyePos(w));
  }
  if ((raidenIsshin.get(w.id) ?? 0) > t) particle(w.dimension, "waifu:raiden_aura", { x: w.location.x, y: w.location.y + 0.1, z: w.location.z });
}

/** Cuando otra waifu cercana usa una habilidad, Raiden gana Resolución. @param {Entity} caster */
function raidenGainResolve(caster) {
  if (caster.typeId === RAIDEN) return;
  for (const r of caster.dimension.getEntities({ type: RAIDEN, location: caster.location, maxDistance: 20 })) {
    raidenResolve.set(r.id, Math.min(60, (raidenResolve.get(r.id) ?? 0) + 6));
  }
}

/** El Ojo ataca a lo que golpeen tú o las waifus cerca de una Raiden con el Ojo activo. @param {Entity} victim */
function raidenEyeStrike(victim) {
  if (!victim.isValid || WAIFUS[victim.typeId] || victim.typeId === "minecraft:player") return;
  if (victim.hasComponent("minecraft:is_tamed")) return;
  const t = now();
  for (const [id, until] of raidenEye) {
    if (until <= t) {
      raidenEye.delete(id);
      continue;
    }
    const r = world.getEntity(id);
    if (!r || !r.isValid || r.dimension.id !== victim.dimension.id || dist(r.location, victim.location) > 16) continue;
    if (!cdReady(r, "ojo_golpe")) continue;
    setCd(r, "ojo_golpe", 18); // como en el juego: un golpe coordinado cada ~0.9 s
    beam(r.dimension, eyePos(r), chest(victim), "waifu:raiden_chispa");
    particle(r.dimension, "waifu:raiden_rayo", victim.location);
    sound(r.dimension, "ambient.weather.lightning.impact", victim.location, 0.4, 1.8);
    damage(r, victim, 6, EntityDamageCause.lightning);
  }
}

/** @param {Entity} w */
function raidenEyeCast(w) {
  setCd(w, "ojo", 500); // 25 s
  setState(w, ST_CAST, 20, 1);
  raidenEye.set(w.id, now() + 400); // dura 20 s
  announce(w, "§5Trascendencia: §dPresagio Funesto");
  sound(w.dimension, "beacon.activate", w.location, 1, 1.4);
  particle(w.dimension, "waifu:raiden_ojo_brillo", eyePos(w));
}

/** @param {Entity} w @param {Entity} t */
function raidenMusou(w, t) {
  setCd(w, "musou", 500); // 25 s
  setState(w, ST_CAST, 40, 0);
  const resolve = raidenResolve.get(w.id) ?? 0;
  raidenResolve.set(w.id, 0);
  announce(w, `§5§lMusou Shinsetsu${resolve ? ` §r§d(Resolución ${resolve})` : ""}`);
  sound(w.dimension, "ambient.weather.thunder", w.location, 1, 1.2);

  const feet = () => ({ x: w.location.x, y: w.location.y + 0.05, z: w.location.z });
  particle(w.dimension, "waifu:raiden_sello", feet());
  for (const k of [0, 8, 16]) later(w, k, () => particle(w.dimension, "waifu:raiden_carga", chest(w)));
  later(w, 18, () => particle(w.dimension, "waifu:raiden_sello", feet()));

  later(w, 27, () => {
    const c = { ...w.location };
    // Gran corte en abanico (varios arcos, de cerca a lejos).
    for (let r = 1.5; r <= 7; r += 0.75) slashArc(w, r, 2.3, 1.1, 1.4, Math.floor(r * 3));
    particle(w.dimension, "waifu:raiden_onda", { x: c.x, y: c.y + 0.2, z: c.z });
    // Rayos sobre el objetivo y en el abanico.
    if (t.isValid) particle(w.dimension, "waifu:raiden_rayo", t.location);
    const f = flatDir(w);
    for (let i = 0; i < 3; i++) {
      const a = Math.atan2(f.z, f.x) + (Math.random() - 0.5) * 1.6;
      const d = 3 + Math.random() * 4;
      particle(w.dimension, "waifu:raiden_rayo", { x: c.x + Math.cos(a) * d, y: c.y, z: c.z + Math.sin(a) * d });
    }
    sound(w.dimension, "ambient.weather.lightning.impact", c, 2, 1);
    for (const e of enemiesInCone(w, 8, 1.2, t)) damage(w, e, 50 + resolve, EntityDamageCause.lightning);

    // Musou Isshin: 12 s de golpes potenciados.
    raidenIsshin.set(w.id, now() + 240);
    later(w, 20, () => announce(w, "§dMusou Isshin §7— sus golpes lanzan ondas de corte"));
  });
}

/** @param {Entity} w @param {Entity} t */
function raidenDash(w, t) {
  setCd(w, "dash", 160); // 8 s
  setState(w, ST_CAST, 10, 2);
  const from = { ...w.location };
  const dx = t.location.x - from.x, dz = t.location.z - from.z;
  const l = Math.hypot(dx, dz) || 1;
  const dir = { x: dx / l, z: dz / l };
  let dest = { x: t.location.x + dir.x * 1.8, y: t.location.y, z: t.location.z + dir.z * 1.8 };
  try {
    const b1 = w.dimension.getBlock(dest), b2 = w.dimension.getBlock({ ...dest, y: dest.y + 1 });
    if (!b1?.isAir || !b2?.isAir) dest = { x: t.location.x - dir.x * 1.2, y: t.location.y, z: t.location.z - dir.z * 1.2 };
  } catch {
    dest = { x: t.location.x - dir.x * 1.2, y: t.location.y, z: t.location.z - dir.z * 1.2 };
  }
  beam(w.dimension, chest(w), { x: dest.x, y: dest.y + 1.2, z: dest.z }, "waifu:raiden_chispa");
  beam(w.dimension, { x: from.x, y: from.y + 0.6, z: from.z }, { x: dest.x, y: dest.y + 0.6, z: dest.z }, "waifu:raiden_corte");
  try {
    w.teleport(dest, { facingLocation: t.location });
  } catch {
    return;
  }
  sound(w.dimension, "ambient.weather.lightning.impact", dest, 0.6, 1.6);
  // Daña a todo lo que estaba en el camino.
  const mid = { x: (from.x + dest.x) / 2, y: (from.y + dest.y) / 2, z: (from.z + dest.z) / 2 };
  const len = dist(from, dest);
  for (const e of enemiesNear(w, mid, len / 2 + 2, t)) {
    const px = e.location.x - from.x, pz = e.location.z - from.z;
    const along = Math.max(0, Math.min(len, px * dir.x + pz * dir.z));
    const off = Math.hypot(px - dir.x * along, pz - dir.z * along);
    if (off <= 1.8) damage(w, e, 18, EntityDamageCause.lightning);
  }
}

/** @param {Entity} w */
function raidenEuthymia(w) {
  setCd(w, "eutimia", 1200); // 60 s
  setState(w, ST_CAST, 60, 3);
  announce(w, "§5§lPlano de la Eutimia");
  effect(w, "resistance", 60, 4); // no recibe daño mientras medita
  sound(w.dimension, "beacon.power", w.location, 1, 0.8);
  for (let k = 0; k < 60; k += 10) {
    later(w, k, () => {
      particle(w.dimension, "waifu:raiden_cupula", chest(w));
      heal(w, 12);
    });
  }
  later(w, 60, () => {
    const c = { ...w.location };
    particle(w.dimension, "waifu:raiden_onda", { x: c.x, y: c.y + 0.2, z: c.z });
    sound(w.dimension, "ambient.weather.lightning.impact", c, 1.5, 1.2);
    for (const e of enemiesNear(w, c, 5, undefined)) {
      particle(w.dimension, "waifu:raiden_rayo", e.location);
      damage(w, e, 20, EntityDamageCause.lightning);
    }
  });
}

/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Entity | undefined} t */
function raiden(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (hpRatio(w) < 0.35 && cdReady(w, "eutimia")) return raidenEuthymia(w);
  if (d <= 8 && cdReady(w, "musou")) return raidenMusou(w, t);
  if (d <= 16 && cdReady(w, "ojo")) return raidenEyeCast(w);
  if (d >= 4 && d <= 12 && cdReady(w, "dash")) return raidenDash(w, t);
}

/** Golpe normal: descarga extra, cadena a un segundo enemigo y, en Musou Isshin, onda de corte. @param {Entity} w @param {Entity} t */
function raidenHit(w, t) {
  const isshin = (raidenIsshin.get(w.id) ?? 0) > now();
  bonusHit(w, t, isshin ? 9 : 4, EntityDamageCause.lightning, "waifu:raiden_chispa");
  if (Math.random() < 0.3) {
    const other = enemiesNear(w, t.location, 5, undefined).find((e) => e.id !== t.id);
    if (other) {
      beam(w.dimension, chest(t), chest(other), "waifu:raiden_chispa");
      damage(w, other, 4, EntityDamageCause.lightning);
    }
  }
  if (isshin) {
    slashArc(w, 2.2, 1.8, 1.0, -0.8);
    slashArc(w, 3.2, 1.6, 1.0, -0.8);
    for (const e of enemiesInCone(w, 4, 0.9, undefined)) if (e.id !== t.id) damage(w, e, 8, EntityDamageCause.lightning);
  }
}

// ---------------------------------------------------------------------------
// FURINA
//  - Ousia · Salón Solitario: Caballero Usher (burbujas), Surintendante Chevalmarin
//    (disparos rápidos) y Mademoiselle Crabaletta (salta y aplasta). Le quitan un poco de
//    vida a las waifus aliadas (nunca bajo la mitad) para pegar más fuerte.
//  - Pneuma · Cantante de Muchas Aguas: si un aliado anda bajo de vida, hace una reverencia
//    y cambia: la Cantante cura a todos cada 2 s.
//  - ¡Que el pueblo celebre!: gira, confeti, foco y ola. Empieza la Fanfarria (18 s): cada
//    vez que un aliado recibe daño o se cura suma puntos; más puntos = más daño, curación y
//    Fuerza para ti.
//  - Espina de Espíritu: cada 6 s un golpe suyo hace brotar una espina de agua.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const singerUntil = new Map();
/** @type {Map<string, { until: number, stacks: number }>} */
const fanfare = new Map();

/** @param {Entity} w */
function fanfareStacks(w) {
  const f = fanfare.get(w.id);
  return f && f.until > now() ? f.stacks : 0;
}

/** Aliados cerca de Furina: jugadores y waifus domadas. @param {Entity} w @param {number} r */
function furinaAllies(w, r) {
  return [
    ...w.dimension.getPlayers({ location: w.location, maxDistance: r }),
    ...w.dimension.getEntities({ location: w.location, maxDistance: r, families: ["waifu"] }).filter((e) => WAIFUS[e.typeId] && isTamed(e)),
  ];
}

/** Un aliado recibió daño o se curó cerca de una Furina con Fanfarria. @param {Entity} ally @param {number} amount */
function furinaFanfareGain(ally, amount) {
  if (!fanfare.size) return;
  const t = now();
  for (const [id, f] of fanfare) {
    if (f.until <= t) {
      fanfare.delete(id);
      continue;
    }
    const fu = world.getEntity(id);
    if (!fu || !fu.isValid || fu.dimension.id !== ally.dimension.id || dist(fu.location, ally.location) > 16) continue;
    f.stacks = Math.min(150, f.stacks + amount);
  }
}

/** Posiciones de las 3 invocaciones del Salón, girando sobre ella. @param {Entity} w */
function salonOrbs(w) {
  const c = w.location;
  const base = (now() / 20) * Math.PI * 0.8;
  const out = [];
  for (let i = 0; i < 3; i++) {
    const a = base + (i * Math.PI * 2) / 3;
    out.push({ x: c.x + Math.cos(a) * 1.5, y: c.y + 2.1 + Math.sin(now() / 4 + i) * 0.15, z: c.z + Math.sin(a) * 1.5 });
  }
  return out;
}
const SALON = ["waifu:furina_usher", "waifu:furina_caballito", "waifu:furina_cangrejo"];

/** @param {Entity} w */
function singerPos(w) {
  const f = flatDir(w);
  return { x: w.location.x - f.x * 0.9, y: w.location.y + 2.4 + Math.sin(now() / 6) * 0.12, z: w.location.z - f.z * 0.9 };
}

/** @param {Entity} w @param {Entity} e @param {number} amount */
function furinaHealOne(w, e, amount) {
  heal(e, amount * (1 + fanfareStacks(w) * 0.003));
  particle(w.dimension, "waifu:furina_curacion", chest(e));
  furinaFanfareGain(e, 2);
}

/** @param {import("@minecraft/server").Entity} w */
function furinaPassive(w) {
  const t = now();
  // Dibuja el Salón o la Cantante.
  if ((salonUntil.get(w.id) ?? 0) > t) salonOrbs(w).forEach((o, i) => particle(w.dimension, SALON[i], o));
  const singing = (singerUntil.get(w.id) ?? 0) > t;
  if (singing) particle(w.dimension, "waifu:furina_cantante", singerPos(w));
  if (fanfareStacks(w) > 0 || (fanfare.get(w.id)?.until ?? 0) > t) {
    if (t % 10 < 5) particle(w.dimension, "waifu:furina_fanfarria", { x: w.location.x, y: w.location.y + 0.2, z: w.location.z });
  }
  if (!isTamed(w)) return;

  // Curación: suave siempre; la Cantante cura más y más seguido.
  if (cdReady(w, "heal")) {
    setCd(w, "heal", singing ? 40 : 100);
    for (const a of furinaAllies(w, singing ? 14 : 12)) furinaHealOne(w, a, a.typeId === "minecraft:player" ? (singing ? 4 : 2) : singing ? 8 : 5);
  }

  // Fanfarria: refresca la Fuerza (y Regeneración con muchos puntos) de los jugadores cerca.
  const st = fanfareStacks(w);
  if ((fanfare.get(w.id)?.until ?? 0) > t && cdReady(w, "fanfare_buff")) {
    setCd(w, "fanfare_buff", 40);
    for (const p of w.dimension.getPlayers({ location: w.location, maxDistance: 16 })) {
      effect(p, "strength", 60, st >= 75 ? 1 : 0);
      if (st >= 100) effect(p, "regeneration", 60, 0);
    }
    announce(w, `§bFanfarria: §f${st} §7/ 150`);
  }

  // Pneuma: si un aliado anda bajo de vida, cambia a la Cantante.
  if (!singing && cdReady(w, "arkhe") && getState(w) === ST_IDLE && (busyUntil.get(w.id) ?? 0) <= t && w.getProperty(SITTING) !== true) {
    if (furinaAllies(w, 12).some((a) => hpRatio(a) < 0.6)) furinaPneuma(w);
  }
}

/** @param {Entity} w */
function furinaPneuma(w) {
  setCd(w, "arkhe", 600); // 30 s
  setState(w, ST_CAST, 20, 1);
  salonUntil.delete(w.id);
  singerUntil.set(w.id, now() + 20 + 300); // 15 s
  announce(w, "§b§lPneuma §r§b— ¡La Cantante de Muchas Aguas entra a escena!");
  sound(w.dimension, "random.levelup", w.location, 1, 1.8);
  particle(w.dimension, "waifu:furina_estallido", singerPos(w));
}

/** @param {Entity} w */
function furinaOusia(w) {
  setCd(w, "salon", 600); // 30 s
  setState(w, ST_CAST, 30, 0);
  singerUntil.delete(w.id);
  salonUntil.set(w.id, now() + 30 + 300); // 15 s
  announce(w, "§b§lOusia §r§b— ¡Que comience la función! El Salón Solitario entra a escena.");
  sound(w.dimension, "random.levelup", w.location, 1, 1.5);
  for (const o of salonOrbs(w)) particle(w.dimension, "waifu:furina_estallido", o);
}

/** @param {Entity} w */
function furinaRejoice(w) {
  setCd(w, "fiesta", 800); // 40 s
  setState(w, ST_CAST, 28, 2);
  announce(w, "§b§l¡Que el pueblo celebre! §r§b¡Comienza la Fanfarria!");
  fanfare.set(w.id, { until: now() + 360, stacks: 0 }); // 18 s
  particle(w.dimension, "waifu:furina_foco", w.location);
  sound(w.dimension, "random.totem", w.location, 0.8, 1.4);
  later(w, 16, () => {
    const c = { ...w.location };
    particle(w.dimension, "waifu:furina_confeti", { x: c.x, y: c.y + 2, z: c.z });
    particle(w.dimension, "waifu:furina_ola", { x: c.x, y: c.y + 0.3, z: c.z });
    particle(w.dimension, "waifu:furina_foco", c);
    sound(w.dimension, "firework.blast", c, 1.5, 1);
    sound(w.dimension, "bucket.empty_water", c, 1.5, 0.8);
    areaDamage(w, c, 5, 18, EntityDamageCause.magic, undefined);
  });
}

/** El Salón quita un poco de vida a las waifus aliadas (nunca bajo la mitad) y pega más. @param {Entity} w */
function salonDrain(w) {
  let drained = 0;
  for (const a of w.dimension.getEntities({ location: w.location, maxDistance: 10, families: ["waifu"] })) {
    if (!WAIFUS[a.typeId] || !isTamed(a)) continue;
    const h = a.getComponent("minecraft:health");
    if (!h || h.currentValue <= h.effectiveMax * 0.5) continue;
    h.setCurrentValue(h.currentValue - 2);
    furinaFanfareGain(a, 1);
    drained++;
  }
  return 1 + Math.min(4, drained) * 0.1;
}

/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Entity | undefined} t */
function furina(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 16 && cdReady(w, "fiesta")) return furinaRejoice(w);

  const salon = (salonUntil.get(w.id) ?? 0) > now();
  if (!salon && (singerUntil.get(w.id) ?? 0) <= now() && cdReady(w, "salon")) return furinaOusia(w);
  if (!salon || d > 16) return;

  const mult = 1 + fanfareStacks(w) * 0.004;
  const [usher, cheval, crab] = salonOrbs(w);
  // Caballero Usher: burbuja grande.
  if (cdReady(w, "usher")) {
    setCd(w, "usher", 30);
    beam(w.dimension, usher, chest(t), "waifu:furina_burbuja");
    particle(w.dimension, "waifu:furina_estallido", chest(t));
    sound(w.dimension, "bubble.pop", t.location, 1, 1);
    damage(w, t, 10 * mult * salonDrain(w), EntityDamageCause.magic);
  }
  // Surintendante Chevalmarin: chorros rápidos.
  if (cdReady(w, "cheval")) {
    setCd(w, "cheval", 15);
    beam(w.dimension, cheval, chest(t), "waifu:furina_burbuja");
    damage(w, t, 5 * mult, EntityDamageCause.magic);
  }
  // Mademoiselle Crabaletta: salta sobre el enemigo y aplasta en área.
  if (cdReady(w, "crab")) {
    setCd(w, "crab", 50);
    beam(w.dimension, crab, { x: t.location.x, y: t.location.y + 2.5, z: t.location.z }, "waifu:furina_burbuja");
    particle(w.dimension, "waifu:furina_cangrejo", { x: t.location.x, y: t.location.y + 1.5, z: t.location.z });
    const boost = salonDrain(w);
    later(w, 5, () => {
      if (!t.isValid) return;
      particle(w.dimension, "waifu:furina_golpe_cangrejo", { x: t.location.x, y: t.location.y + 0.2, z: t.location.z });
      sound(w.dimension, "bucket.empty_water", t.location, 1, 1.2);
      for (const e of enemiesNear(w, t.location, 2.5, t)) damage(w, e, 14 * mult * boost, EntityDamageCause.magic);
    });
  }
}

/** Espina de Espíritu: cada 6 s un golpe suyo hace brotar agua. En Pneuma también cura. @param {Entity} w @param {Entity} t */
function furinaHit(w, t) {
  if (!cdReady(w, "espina")) return;
  setCd(w, "espina", 120);
  particle(w.dimension, "waifu:furina_espina", t.location);
  sound(w.dimension, "bucket.empty_water", t.location, 0.8, 1.5);
  bonusHit(w, t, 10 * (1 + fanfareStacks(w) * 0.004), EntityDamageCause.magic, "waifu:furina_estallido");
  if ((singerUntil.get(w.id) ?? 0) > now()) for (const a of furinaAllies(w, 8)) furinaHealOne(w, a, 3);
}

// ---------------------------------------------------------------------------
// Utilidades para las demás waifus
// ---------------------------------------------------------------------------
/** @typedef {import("@minecraft/server").Entity} Entity */
/** @typedef {import("@minecraft/server").Vector3} Vector3 */

/** @param {Entity} e @param {string} id @param {number} ticks @param {number} [amp] */
function effect(e, id, ticks, amp = 0) {
  try {
    e.addEffect(id, ticks, { amplifier: amp, showParticles: false });
  } catch {
    // la entidad no acepta ese efecto
  }
}

/** Ejecuta fn después de unos ticks, solo si la waifu sigue existiendo. @param {Entity} w @param {number} ticks @param {() => void} fn */
function later(w, ticks, fn) {
  system.runTimeout(() => {
    if (w.isValid) fn();
  }, ticks);
}

/** Monstruos (y el objetivo actual) dentro de un radio. @param {Entity} w @param {Vector3} center @param {number} radius @param {Entity | undefined} target @returns {Entity[]} */
function enemiesNear(w, center, radius, target) {
  const list = w.dimension
    .getEntities({ location: center, maxDistance: radius, families: ["monster"] })
    .filter((e) => !e.hasComponent("minecraft:is_tamed"));
  if (target && target.isValid && !list.some((e) => e.id === target.id) && dist(target.location, center) <= radius + 1) {
    list.push(target);
  }
  return list;
}

/** Empieza una habilidad: cooldown, animación de lanzar y anuncio. @param {Entity} w @param {string} key @param {number} cd @param {number} castTicks @param {string} text @param {string} [snd] */
function startCast(w, key, cd, castTicks, text, snd) {
  setCd(w, key, cd);
  setState(w, ST_CAST, castTicks);
  announce(w, text);
  if (snd) sound(w.dimension, snd, w.location, 1.5, 1);
}

/** Disparo a distancia básico. Devuelve true si disparó.
 * @param {Entity} w @param {Entity | undefined} t @param {{ key: string, cd: number, range: number, dmg: number, cause: EntityDamageCause, part: string, snd?: string, pitch?: number }} o */
function shoot(w, t, o) {
  if (!t || !cdReady(w, o.key) || dist(w.location, t.location) > o.range) return false;
  setCd(w, o.key, o.cd);
  beam(w.dimension, chest(w), chest(t), o.part);
  if (o.snd) sound(w.dimension, o.snd, w.location, 0.8, o.pitch ?? 1);
  damage(w, t, o.dmg, o.cause);
  return true;
}

/** Daño extra un poco después del golpe (para no chocar con la invulnerabilidad del golpe normal).
 * @param {Entity} w @param {Entity} t @param {number} amount @param {EntityDamageCause} cause @param {string} [part] */
function bonusHit(w, t, amount, cause, part) {
  system.runTimeout(() => {
    if (!w.isValid || !t.isValid) return;
    if (part) particle(t.dimension, part, chest(t));
    damage(w, t, amount, cause);
  }, 11);
}

/** @param {Entity} e */
function hpRatio(e) {
  const h = e.getComponent("minecraft:health");
  return h ? h.currentValue / h.effectiveMax : 1;
}

/** Jugadores cerca de una waifu domada (sus aliados). @param {Entity} w @param {number} r */
function alliesNear(w, r) {
  return isTamed(w) ? w.dimension.getPlayers({ location: w.location, maxDistance: r }) : [];
}

/** Torretas temporales (Salón de Furina, tótems de Yae Miko). */
/** @type {Map<string, { until: number, points: Vector3[] | null, part: string, beamPart: string, dmg: number, cause: EntityDamageCause, every: number, snd: string }>} */
const turrets = new Map();

/** @param {Entity} w */
function turretPoints(w) {
  const tur = turrets.get(w.id);
  if (tur?.points) return tur.points;
  return salonOrbs(w);
}

/** @param {Entity} w @param {Entity | undefined} t Devuelve true si hay torretas activas. */
function tickTurrets(w, t) {
  const tur = turrets.get(w.id);
  if (!tur) return false;
  if (tur.until <= now()) {
    turrets.delete(w.id);
    return false;
  }
  const pts = turretPoints(w);
  for (const p of pts) particle(w.dimension, tur.part, p);
  if (t && cdReady(w, "turret") && dist(w.location, t.location) <= 16) {
    setCd(w, "turret", tur.every);
    for (const p of pts) beam(w.dimension, p, chest(t), tur.beamPart);
    sound(w.dimension, tur.snd, t.location, 1, 1.3);
    damage(w, t, tur.dmg, tur.cause);
  }
  return true;
}

// ---------------------------------------------------------------------------
// ARLECCHINO · La Sirviente, Cuarta de los Fatui
//  - Directiva de la Deuda de Sangre: barrido de guadaña que marca a los enemigos;
//    la marca los quema poco a poco.
//  - Lazo de Vida: al golpear a un marcado, absorbe la deuda y gana Lazo.
//    Con Lazo, sus golpes son "Máscara de la Muerte Roja": llamas carmesí que pegan más.
//  - Danza de la Guadaña: rodeada, gira y la guadaña corta todo a su alrededor.
//  - Balemoon (Luna Carmesí): salta bajo una luna roja y cae; consume todas las marcas,
//    se cura con su Lazo de Vida.
//  - Golpes: roban vida.
// ---------------------------------------------------------------------------
/** @type {Map<string, { until: number, owner: string }>} */
const arleMarks = new Map();
/** @type {Map<string, number>} */
const arleBond = new Map();

/** @param {Entity} w */
function arleBondMax(w) {
  return (w.getComponent("minecraft:health")?.effectiveMax ?? 380) * 0.6;
}

/** @param {Entity} e @param {Entity} owner */
function arleMark(e, owner) {
  if (!e.isValid || WAIFUS[e.typeId] || e.typeId === "minecraft:player") return;
  arleMarks.set(e.id, { until: now() + 200, owner: owner.id }); // 10 s
}

/** @param {Entity} w */
function arlecchinoPassive(w) {
  const t = now();
  const bond = arleBond.get(w.id) ?? 0;
  if (bond > 0) {
    if (t % 10 < 5) particle(w.dimension, "waifu:arle_lazo", { x: w.location.x, y: w.location.y + 0.1, z: w.location.z });
    if (cdReady(w, "lazo_decay")) {
      setCd(w, "lazo_decay", 20);
      arleBond.set(w.id, Math.max(0, bond - 2));
    }
  }
  if (!arleMarks.size) return;
  const dot = cdReady(w, "marca_tick");
  if (dot) setCd(w, "marca_tick", 20);
  for (const [id, m] of arleMarks) {
    if (m.owner !== w.id) continue;
    const e = world.getEntity(id);
    if (!e || !e.isValid || m.until <= t) {
      arleMarks.delete(id);
      continue;
    }
    particle(w.dimension, "waifu:arle_marca", { x: e.location.x, y: e.location.y + 2.4, z: e.location.z });
    if (dot) {
      particle(w.dimension, "waifu:arle_llamas", chest(e));
      damage(w, e, 3, EntityDamageCause.fire);
    }
  }
}

/** Directiva de la Deuda de Sangre: barrido que marca. @param {Entity} w @param {Entity} t */
function arleDirective(w, t) {
  setCd(w, "directiva", 200); // 10 s
  setState(w, ST_CAST, 12, 1);
  announce(w, "§4Directiva de la Deuda de Sangre §r§7— todos ustedes me deben algo.");
  sound(w.dimension, "item.trident.riptide_1", w.location, 1, 0.7);
  later(w, 5, () => {
    particle(w.dimension, "waifu:arle_corte", front(w, 2));
    particle(w.dimension, "waifu:arle_llamas", front(w, 2));
    for (const e of enemiesInCone(w, 6, 1.2, t)) {
      damage(w, e, 18, EntityDamageCause.fire);
      arleMark(e, w);
    }
  });
}

/** Danza de la Guadaña. @param {Entity} w */
function arleSpin(w) {
  setCd(w, "giro", 300); // 15 s
  setState(w, ST_CAST, 12, 3);
  announce(w, "§4Danza de la Guadaña");
  for (let k = 0; k < 20; k += 2) {
    later(w, k, () => {
      for (let i = 0; i < 2; i++) {
        const a = k * 0.6 + i * Math.PI;
        const p = { x: w.location.x + Math.cos(a) * 1.8, y: w.location.y + 1.1, z: w.location.z + Math.sin(a) * 1.8 };
        particleVar(w.dimension, "waifu:arle_guadana", p, { rot: (k * 40 + i * 180) % 360 });
      }
    });
  }
  for (let h = 0; h < 3; h++) {
    later(w, 3 + h * 6, () => {
      particle(w.dimension, "waifu:arle_llamas", chest(w));
      sound(w.dimension, "item.trident.throw", w.location, 0.8, 0.7 + h * 0.1);
      for (const e of enemiesNear(w, w.location, 3.6, undefined)) {
        damage(w, e, 10, EntityDamageCause.entityAttack);
        if (arleMarks.has(e.id)) arleAbsorb(w, e);
      }
    });
  }
}

/** Balemoon: luna carmesí. @param {Entity} w @param {Entity} t */
function arleBalemoon(w, t) {
  setCd(w, "luna", 900); // 45 s
  setState(w, ST_CAST, 28, 2);
  announce(w, "§4§l¡BALEMOON! §r§c— que la luna carmesí cobre la deuda.");
  sound(w.dimension, "mob.wither.spawn", w.location, 0.6, 1.5);
  const c = { ...t.location };
  particle(w.dimension, "waifu:arle_luna", { x: c.x, y: c.y + 9, z: c.z });
  later(w, 20, () => {
    particle(w.dimension, "waifu:arle_onda", { x: c.x, y: c.y + 0.2, z: c.z });
    particle(w.dimension, "waifu:arle_corte", { x: c.x, y: c.y + 1.5, z: c.z });
    particle(w.dimension, "waifu:arle_llamas", { x: c.x, y: c.y + 1, z: c.z });
    sound(w.dimension, "random.explode", c, 2, 0.6);
    shake(w.dimension, c, 0.6, 0.8, 24);
    const bond = arleBond.get(w.id) ?? 0;
    let marks = 0;
    for (const e of enemiesNear(w, c, 6, t)) {
      let dmg = 55 + bond * 0.25;
      if (arleMarks.delete(e.id)) {
        dmg += 15;
        marks++;
      }
      damage(w, e, dmg, EntityDamageCause.fire);
    }
    // Se cura con su Lazo de Vida.
    const h = w.getComponent("minecraft:health");
    heal(w, bond + (h ? h.effectiveMax * 0.1 : 30) + marks * 5);
    arleBond.set(w.id, 0);
    particle(w.dimension, "waifu:arle_lazo", chest(w));
  });
}

/** Absorbe la deuda de un enemigo marcado. @param {Entity} w @param {Entity} e */
function arleAbsorb(w, e) {
  arleMarks.delete(e.id);
  beam(w.dimension, chest(e), chest(w), "waifu:arle_absorber");
  const bond = Math.min(arleBondMax(w), (arleBond.get(w.id) ?? 0) + 40);
  arleBond.set(w.id, bond);
  sound(w.dimension, "mob.wither.hurt", w.location, 0.4, 1.8);
}

/** @param {Entity} w @param {Entity | undefined} t */
function arlecchino(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  const bond = arleBond.get(w.id) ?? 0;
  if (d <= 14 && cdReady(w, "luna") && (bond >= 60 || isBoss(t) || hpRatio(w) < 0.4)) return arleBalemoon(w, t);
  if (cdReady(w, "giro") && enemiesNear(w, w.location, 4, t).length >= 3) return arleSpin(w);
  if (d <= 6 && cdReady(w, "directiva")) return arleDirective(w, t);
}

/** Golpe: roba vida, absorbe marcas y, con Lazo, llamas carmesí. @param {Entity} w @param {Entity} t */
function arleHit(w, t) {
  heal(w, 3);
  if (arleMarks.has(t.id)) arleAbsorb(w, t);
  const bond = arleBond.get(w.id) ?? 0;
  if (bond > 0) bonusHit(w, t, 5 + bond * 0.06, EntityDamageCause.fire, "waifu:arle_llamas");
}

// ---------------------------------------------------------------------------
// CITLALI · Bruja estelar de los Niños de los Ecos (y gamer de corazón)
//  - Itzpapa: su estrellita de obsidiana flota en su hombro.
//  - Estrella Oscura del Alba: Itzpapa entra en Fuego de Ópalo: vuela hacia el enemigo y
//    congela todo a su alrededor; a la vez, Citlali te da (a ti y a las waifus) el Escudo de Ópalo.
//  - Edicto del Esplendor Entrelazado: tormenta de hielo + 3 cráneos espirituales que caen.
//  - Escudo de Emergencia: si estás por caer, te protege.
//  - Cráneos de obsidiana: su ataque a distancia.
//  - Modo gamer: tranquila contigo, a veces suelta comentarios de videojuegos.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const citOpalUntil = new Map();
/** @type {Map<string, number>} */
const citShieldUntil = new Map();
const CIT_GAMER = [
  "§b¿Otra partida? ¡Esta vez sí te gano!",
  "§bEse jefe tiene un patrón de ataques facilísimo... para mí.",
  "§bShh, estoy farmeando. ¡No me distraigas!",
  "§b¡Itzpapa, guarda la partida!",
];

/** Dónde está Itzpapa. @param {Entity} w @param {Entity | undefined} t */
function citItzpapaPos(w, t) {
  const tk = now();
  if ((citOpalUntil.get(w.id) ?? 0) > tk && t && t.isValid) {
    const a = tk / 6;
    return { x: t.location.x + Math.cos(a) * 1.6, y: t.location.y + 2 + Math.sin(tk / 4) * 0.2, z: t.location.z + Math.sin(a) * 1.6 };
  }
  const f = flatDir(w);
  return { x: w.location.x - f.z * 0.7, y: w.location.y + 2.1 + Math.sin(tk / 5) * 0.1, z: w.location.z + f.x * 0.7 };
}

/** Escudo de Ópalo a ti y a las waifus cercanas. @param {Entity} w */
function citShield(w) {
  const until = now() + 400;
  for (const p of alliesNear(w, 14)) {
    effect(p, "absorption", 400, 2);
    citShieldUntil.set(p.id, until);
    particle(w.dimension, "waifu:cit_escudo_nuevo", chest(p));
  }
  for (const a of w.dimension.getEntities({ families: ["waifu"], location: w.location, maxDistance: 14 })) {
    effect(a, "absorption", 400, 1);
    citShieldUntil.set(a.id, until);
    particle(w.dimension, "waifu:cit_escudo_nuevo", chest(a));
  }
  sound(w.dimension, "block.amethyst_block.resonate", w.location, 1.5, 1.2);
}

/** @param {Entity} w */
function citlaliPassive(w) {
  const tk = now();
  const t = findTarget(w);
  const pos = citItzpapaPos(w, t);
  if ((citOpalUntil.get(w.id) ?? 0) > tk && t && t.isValid) {
    particle(w.dimension, "waifu:cit_itzpapa", pos);
    w.setProperty(BUFF, true);
    buffUntil.set(w.id, tk + 10);
  }

  // Fuego de Ópalo: Itzpapa congela alrededor.
  if ((citOpalUntil.get(w.id) ?? 0) > tk) {
    particle(w.dimension, "waifu:cit_opalo", pos);
    if (cdReady(w, "opalo_tick")) {
      setCd(w, "opalo_tick", 20);
      particle(w.dimension, "waifu:cit_escarcha", pos);
      for (const e of enemiesNear(w, pos, 3.5, undefined)) {
        beam(w.dimension, pos, chest(e), "waifu:cit_opalo");
        damage(w, e, 6, EntityDamageCause.freezing);
        effect(e, "slowness", 30, 1);
      }
    }
  }

  // Escudos activos: hexágono que brilla de vez en cuando.
  if (tk % 20 < 5) {
    for (const [id, until] of citShieldUntil) {
      if (until <= tk) {
        citShieldUntil.delete(id);
        continue;
      }
      const e = world.getEntity(id);
      if (e && e.isValid && e.dimension.id === w.dimension.id && dist(e.location, w.location) < 24) particle(w.dimension, "waifu:cit_escudo", chest(e));
    }
  }

  // Escudo de Emergencia.
  const owner = ownerAny(w);
  if (owner && owner.isValid && owner.dimension.id === w.dimension.id && dist(owner.location, w.location) <= 16) {
    if (hpRatio(owner) < 0.35 && cdReady(w, "emergencia")) {
      setCd(w, "emergencia", 900); // 45 s
      setState(w, ST_CAST, 14, 3);
      announce(w, "§b¡Escudo de Ópalo! §r§7— ¡no te me mueras, que aún no terminamos la partida!");
      beam(w.dimension, chest(w), chest(owner), "waifu:cit_opalo");
      citShield(w);
      effect(owner, "resistance", 100, 1);
    } else if (!t && Math.random() < 0.004) {
      announce(w, CIT_GAMER[Math.floor(Math.random() * CIT_GAMER.length)]);
      particle(w.dimension, "waifu:cit_gamer", pos);
    }
  }
}

/** Estrella Oscura del Alba. @param {Entity} w */
function citDarkstar(w) {
  setCd(w, "itzpapa", 500); // 25 s
  setState(w, ST_CAST, 16, 1);
  announce(w, "§b§lEstrella Oscura del Alba §r§7— ¡Itzpapa, fuego de ópalo!");
  sound(w.dimension, "random.orb", w.location, 1, 0.7);
  later(w, 8, () => {
    citOpalUntil.set(w.id, now() + 400); // 20 s
    particle(w.dimension, "waifu:cit_estallido", citItzpapaPos(w, undefined));
    citShield(w);
  });
}

/** Edicto del Esplendor Entrelazado. @param {Entity} w @param {Entity} t */
function citEdict(w, t) {
  setCd(w, "storm", 900); // 45 s
  setState(w, ST_CAST, 24, 2);
  announce(w, "§b§lEdicto del Esplendor Entrelazado §r§7— ¡game over!");
  sound(w.dimension, "random.glass", w.location, 1, 0.6);
  const c = { ...t.location };
  later(w, 12, () => {
    particle(w.dimension, "waifu:cit_tormenta", { x: c.x, y: c.y + 0.5, z: c.z });
    particle(w.dimension, "waifu:cit_estallido", { x: c.x, y: c.y + 1, z: c.z });
    sound(w.dimension, "mob.wither.break_block", c, 0.6, 1.8);
    shake(w.dimension, c, 0.3, 0.4, 16);
    for (const e of enemiesNear(w, c, 6, t)) {
      damage(w, e, 30, EntityDamageCause.freezing);
      effect(e, "slowness", 100, 2);
    }
    const targets = [t, ...enemiesNear(w, c, 8, t).filter((e) => e.id !== t.id)].slice(0, 3);
    targets.forEach((e, i) => {
      later(w, 6 + i * 5, () => {
        if (!e.isValid) return;
        const from = { x: e.location.x, y: e.location.y + 8, z: e.location.z };
        travel(w, from, e, 4, ["waifu:cit_craneo", "waifu:cit_escarcha"], () => {
          if (!e.isValid) return;
          particle(w.dimension, "waifu:cit_estallido", chest(e));
          sound(w.dimension, "random.explode", e.location, 0.8, 1.6);
          for (const x of enemiesNear(w, e.location, 2.5, e)) damage(w, x, 15, EntityDamageCause.freezing);
        });
      });
    });
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function citlali(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 16 && cdReady(w, "storm") && (isBoss(t) || enemiesNear(w, t.location, 6, t).length >= 2)) return citEdict(w, t);
  if (d <= 16 && cdReady(w, "itzpapa")) return citDarkstar(w);
  if (d <= 16 && cdReady(w, "storm")) return citEdict(w, t);
  if (d <= 18 && cdReady(w, "skull")) {
    setCd(w, "skull", 35);
    sound(w.dimension, "random.orb", w.location, 0.6, 0.6);
    travel(w, front(w, 0.8), t, 4, ["waifu:cit_craneo", "waifu:cit_escarcha"], () => {
      if (!t.isValid) return;
      particle(w.dimension, "waifu:cit_escarcha", chest(t));
      damage(w, t, 8, EntityDamageCause.freezing);
      effect(t, "slowness", 40, 1);
    });
  }
}

// ---------------------------------------------------------------------------
// COLUMBINA · La Damisela, Tercera de los Fatui
//  - Canción de Cuna: te da regeneración; dos palomas blancas vuelan a su alrededor.
//  - Plumas: su ataque a distancia, plumas blancas que vuelan al enemigo.
//  - Canto de la Damisela: canta; ondas de notas duermen a los enemigos (Sueño Profundo).
//    Golpear a un dormido lo despierta con daño extra.
//  - Vuelo de Palomas: una bandada de palomas ciega y picotea a los enemigos.
//  - Bendición de la Luna: una gran luna plateada brilla sobre la zona: daña enemigos y
//    cura a ti y a las waifus.
//  - Plegaria: si estás por caer, canta para ti y te cura.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const colSleep = new Map();
/** @type {Map<string, { loc: Vector3, until: number }>} */
const colMoon = new Map();

/** @param {Entity} w @param {number} i */
function colDovePos(w, i) {
  const a = -now() / 10 + i * Math.PI;
  return { x: w.location.x + Math.cos(a) * 1.3, y: w.location.y + 2.1 + Math.sin(now() / 4 + i) * 0.2, z: w.location.z + Math.sin(a) * 1.3 };
}

/** Despierta a un dormido con daño extra. @param {Entity} attacker @param {Entity} victim */
function colWake(attacker, victim) {
  if (!colSleep.size || !colSleep.has(victim.id)) return;
  colSleep.delete(victim.id);
  try {
    victim.removeEffect("slowness");
  } catch {
    // ignorar
  }
  bonusHit(attacker, victim, 12, EntityDamageCause.magic, "waifu:col_brillo");
}

/** @param {Entity} w */
function columbinaPassive(w) {
  const t = now();

  if (cdReady(w, "lullaby")) {
    const allies = alliesNear(w, 12);
    if (allies.length) {
      setCd(w, "lullaby", 100);
      for (const p of allies) {
        effect(p, "regeneration", 100, 0);
        particle(w.dimension, "waifu:col_brillo", { x: p.location.x, y: p.location.y + 2.2, z: p.location.z });
      }
    }
  }

  // Dormidos: lunita encima.
  for (const [id, until] of colSleep) {
    const e = world.getEntity(id);
    if (!e || !e.isValid || until <= t) {
      colSleep.delete(id);
      continue;
    }
    particle(w.dimension, "waifu:col_sueno", { x: e.location.x, y: e.location.y + 2.4, z: e.location.z });
  }

  // Bendición de la Luna.
  const moon = colMoon.get(w.id);
  if (moon) {
    if (moon.until <= t) {
      colMoon.delete(w.id);
    } else {
      particle(w.dimension, "waifu:col_luna", { x: moon.loc.x, y: moon.loc.y + 9, z: moon.loc.z });
      particle(w.dimension, "waifu:col_rayos", { x: moon.loc.x, y: moon.loc.y + 7, z: moon.loc.z });
      if (cdReady(w, "luna_tick")) {
        setCd(w, "luna_tick", 20);
        particle(w.dimension, "waifu:col_circulo", { x: moon.loc.x, y: moon.loc.y + 0.05, z: moon.loc.z });
        for (const e of enemiesNear(w, moon.loc, 7, undefined)) {
          particle(w.dimension, "waifu:col_brillo", chest(e));
          damage(w, e, 7, EntityDamageCause.magic);
        }
        for (const p of w.dimension.getPlayers({ location: moon.loc, maxDistance: 7 })) heal(p, 3);
        for (const a of w.dimension.getEntities({ families: ["waifu"], location: moon.loc, maxDistance: 7 })) heal(a, 6);
      }
    }
  }

  // Plegaria: si su dueño está por caer.
  const owner = ownerAny(w);
  if (owner && owner.isValid && owner.dimension.id === w.dimension.id && dist(owner.location, w.location) <= 16 && hpRatio(owner) < 0.3 && cdReady(w, "plegaria")) {
    setCd(w, "plegaria", 1200); // 60 s
    setState(w, ST_CAST, 30, 1);
    announce(w, "§fPlegaria §r§7— no te vayas todavía... escucha mi canción.");
    sound(w.dimension, "block.amethyst_block.chime", w.location, 1.5, 0.8);
    beam(w.dimension, chest(w), chest(owner), "waifu:col_brillo");
    particle(w.dimension, "waifu:col_plumas", owner.location);
    const h = owner.getComponent("minecraft:health");
    if (h) heal(owner, h.effectiveMax * 0.4);
    effect(owner, "absorption", 400, 1);
  }
}

/** Canto de la Damisela: duerme a los enemigos. @param {Entity} w @param {Entity} t */
function colSing(w, t) {
  setCd(w, "moon", 500); // 25 s
  setState(w, ST_CAST, 30, 1);
  announce(w, "§f§lCanto de la Damisela §r§7— shh... duerme, pequeño...");
  sound(w.dimension, "block.amethyst_block.chime", w.location, 1.5, 0.6);
  for (let k = 0; k < 30; k += 10) {
    later(w, k, () => {
      particle(w.dimension, "waifu:col_canto", w.location);
      particle(w.dimension, "waifu:col_plumas", w.location);
      sound(w.dimension, "note.chime", w.location, 1, 0.8 + k / 30);
    });
  }
  later(w, 20, () => {
    for (const e of enemiesNear(w, w.location, 8, t)) {
      damage(w, e, 10, EntityDamageCause.magic);
      const boss = isBoss(e);
      const ticks = boss ? 60 : 120; // jefes: 3 s, los demás: 6 s
      effect(e, "slowness", ticks, boss ? 3 : 255);
      effect(e, "weakness", ticks, 2);
      colSleep.set(e.id, now() + ticks);
    }
  });
}

/** Vuelo de Palomas. @param {Entity} w @param {Entity} t */
function colDoves(w, t) {
  setCd(w, "palomas", 300); // 15 s
  setState(w, ST_CAST, 12, 3);
  announce(w, "§fVuelo de Palomas");
  sound(w.dimension, "mob.parrot.fly", w.location, 1, 1.2);
  const targets = [t, ...enemiesNear(w, t.location, 6, t).filter((e) => e.id !== t.id)].slice(0, 4);
  for (let i = 0; i < 6; i++) {
    const e = targets[i % targets.length];
    later(w, 4 + i * 2, () => {
      if (!e.isValid) return;
      travel(w, colDovePos(w, i % 2), e, 5, ["waifu:col_paloma", "waifu:col_pluma"], () => {
        if (!e.isValid) return;
        particle(w.dimension, "waifu:col_brillo", chest(e));
        damage(w, e, 6, EntityDamageCause.magic);
        effect(e, "blindness", 60, 0);
      });
    });
  }
}

/** Bendición de la Luna. @param {Entity} w @param {Entity} t */
function colMoonBless(w, t) {
  setCd(w, "bendicion", 900); // 45 s
  setState(w, ST_CAST, 20, 2);
  announce(w, "§f§lBendición de la Luna §r§7— que la luz de la luna los guarde.");
  sound(w.dimension, "beacon.activate", w.location, 1, 1.4);
  const c = { x: (w.location.x + t.location.x) / 2, y: w.location.y, z: (w.location.z + t.location.z) / 2 };
  colMoon.set(w.id, { loc: c, until: now() + 200 }); // 10 s
}

/** @param {Entity} w @param {Entity | undefined} t */
function columbina(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 12 && cdReady(w, "bendicion") && (isBoss(t) || enemiesNear(w, w.location, 10, t).length >= 3 || hpRatio(w) < 0.5)) return colMoonBless(w, t);
  if (d <= 8 && cdReady(w, "moon")) return colSing(w, t);
  if (d <= 14 && cdReady(w, "palomas")) return colDoves(w, t);
  if (d <= 18 && cdReady(w, "pluma")) {
    setCd(w, "pluma", 30);
    travel(w, front(w, 0.8), t, 4, ["waifu:col_pluma"], () => {
      if (!t.isValid) return;
      particle(w.dimension, "waifu:col_brillo", chest(t));
      damage(w, t, 7, EntityDamageCause.magic);
    });
  }
}

// ---------------------------------------------------------------------------
// GANYU · Secretaria de Yuehai, adepta mitad qilin
//  - Flechas de escarcha: flechas de hielo que vuelan de verdad.
//  - Flecha de Escarcha cargada: tensa el arco, copos se juntan; la flecha estalla en
//    una Flor de Escarcha que congela en área.
//  - Rastro del Qilin: salta hacia atrás y deja un Loto de Hielo que provoca a los
//    enemigos (se lo llevan los golpes) y estalla al final.
//  - Lluvia Celestial: la Perla Cryo Sagrada flota sobre la zona y llueve hielo 12 s;
//    dentro de ella tú y las waifus pegan más (Armonía entre Cielo y Tierra).
//  - Sangre de Qilin: con poca vida se cura con su espíritu de qilin.
// ---------------------------------------------------------------------------
/** @type {Map<string, { loc: Vector3, until: number }>} */
const ganyuLotus = new Map();
/** @type {Map<string, { loc: Vector3, until: number }>} */
const ganyuPearl = new Map();

/** Flecha de hielo que vuela de verdad. @param {Entity} w @param {Entity} t @param {number} dmg @param {(at: Vector3) => void} [onHit] */
function ganyuArrow(w, t, dmg, onHit) {
  const from = front(w, 0.8);
  const to = chest(t);
  const d = dist(from, to) || 1;
  const life = d / 30;
  particleVar(w.dimension, "waifu:ganyu_flecha", from, { dx: (to.x - from.x) / d, dy: (to.y - from.y) / d, dz: (to.z - from.z) / d, life });
  sound(w.dimension, "random.bow", w.location, 0.8, 1.3);
  later(w, Math.max(1, Math.ceil(life * 20)), () => {
    if (!t.isValid) return;
    const at = chest(t);
    particle(w.dimension, "waifu:ganyu_brillo", at);
    damage(w, t, dmg, EntityDamageCause.freezing);
    effect(t, "slowness", 40, 0);
    if (onHit) onHit(at);
  });
}

/** @param {Entity} w */
function ganyuPassive(w) {
  const t = now();
  const lotus = ganyuLotus.get(w.id);
  if (lotus) {
    if (lotus.until <= t) {
      ganyuLotus.delete(w.id);
      ganyuBloom(w, lotus.loc, 22, 3.5);
    } else {
      particle(w.dimension, "waifu:ganyu_loto", lotus.loc);
      if (cdReady(w, "loto_tick")) {
        setCd(w, "loto_tick", 20);
        // El loto provoca: les da un golpecito para que vayan hacia él.
        for (const e of enemiesNear(w, lotus.loc, 7, undefined)) {
          beam(w.dimension, lotus.loc, chest(e), "waifu:ganyu_brillo");
          damage(w, e, 2, EntityDamageCause.freezing);
          effect(e, "slowness", 30, 1);
        }
      }
    }
  }
  const pearl = ganyuPearl.get(w.id);
  if (pearl) {
    if (pearl.until <= t) {
      ganyuPearl.delete(w.id);
    } else {
      const top = { x: pearl.loc.x, y: pearl.loc.y + 6, z: pearl.loc.z };
      particle(w.dimension, "waifu:ganyu_perla", top);
      particle(w.dimension, "waifu:ganyu_lluvia", { x: top.x, y: top.y - 0.5, z: top.z });
      if (cdReady(w, "perla_tick")) {
        setCd(w, "perla_tick", 20);
        particle(w.dimension, "waifu:ganyu_zona", { x: pearl.loc.x, y: pearl.loc.y + 0.05, z: pearl.loc.z });
        for (const e of enemiesNear(w, pearl.loc, 6, undefined)) {
          particle(w.dimension, "waifu:ganyu_brillo", chest(e));
          damage(w, e, 7, EntityDamageCause.freezing);
          effect(e, "slowness", 30, 2);
        }
        // Armonía entre Cielo y Tierra.
        for (const p of w.dimension.getPlayers({ location: pearl.loc, maxDistance: 6 })) effect(p, "strength", 30, 0);
        for (const a of w.dimension.getEntities({ families: ["waifu"], location: pearl.loc, maxDistance: 6 })) effect(a, "strength", 30, 0);
      }
    }
  }
  // Sangre de Qilin.
  if (hpRatio(w) < 0.35 && cdReady(w, "qilin_sangre")) {
    setCd(w, "qilin_sangre", 1200); // 60 s
    particle(w.dimension, "waifu:ganyu_qilin", w.location);
    sound(w.dimension, "random.levelup", w.location, 0.6, 1.6);
    const h = w.getComponent("minecraft:health");
    heal(w, h ? h.effectiveMax * 0.3 : 90);
    effect(w, "resistance", 100, 1);
    announce(w, "§bSangre de Qilin §r§7— aún no... ¡todavía puedo seguir!");
  }
}

/** Flor de Escarcha: estallido de hielo. @param {Entity} w @param {Vector3} c @param {number} dmg @param {number} r */
function ganyuBloom(w, c, dmg, r) {
  particle(w.dimension, "waifu:ganyu_flor", c);
  particle(w.dimension, "waifu:ganyu_onda", c);
  particle(w.dimension, "waifu:arco_escarcha_fragmentos", c);
  sound(w.dimension, "random.glass", c, 1, 1.2);
  for (const e of enemiesNear(w, c, r, undefined)) {
    damage(w, e, dmg, EntityDamageCause.freezing);
    effect(e, "slowness", 60, 2);
  }
}

/** Flecha de Escarcha cargada. @param {Entity} w @param {Entity} t */
function ganyuCharged(w, t) {
  setCd(w, "cargada", 120); // 6 s
  setCd(w, "arrow", 40);
  setState(w, ST_CAST, 24, 1);
  for (let k = 0; k < 16; k += 4) later(w, k, () => particle(w.dimension, "waifu:ganyu_carga", front(w, 0.8)));
  sound(w.dimension, "crossbow.loading.middle", w.location, 0.8, 1.4);
  later(w, 18, () => {
    if (!t.isValid) return;
    ganyuArrow(w, t, 18, (at) => later(w, 4, () => ganyuBloom(w, at, 15, 3)));
  });
}

/** Rastro del Qilin. @param {Entity} w @param {Entity} t */
function ganyuTrail(w, t) {
  setCd(w, "loto", 400); // 20 s
  setState(w, ST_CAST, 12, 2);
  announce(w, "§bRastro del Qilin §r§7— ¡por aquí!");
  const here = { x: w.location.x, y: w.location.y + 0.45, z: w.location.z };
  ganyuBloom(w, { ...here, y: here.y + 0.5 }, 10, 2.5);
  ganyuLotus.set(w.id, { loc: here, until: now() + 140 }); // 7 s
  const f = flatDir(w);
  const dest = { x: w.location.x - f.x * 5, y: w.location.y, z: w.location.z - f.z * 5 };
  try {
    const b = w.dimension.getBlock(dest), b2 = w.dimension.getBlock({ ...dest, y: dest.y + 1 });
    if (b?.isAir && b2?.isAir) w.teleport(dest, { facingLocation: t.location });
  } catch {
    // se queda
  }
}

/** Lluvia Celestial. @param {Entity} w @param {Entity} t */
function ganyuShower(w, t) {
  setCd(w, "rain", 800); // 40 s
  setState(w, ST_CAST, 20, 3);
  announce(w, "§b§lLluvia Celestial §r§7— que el cielo y la tierra estén en armonía.");
  sound(w.dimension, "random.glass", w.location, 1, 0.8);
  sound(w.dimension, "beacon.activate", w.location, 1, 1.6);
  ganyuPearl.set(w.id, { loc: { ...t.location }, until: now() + 240 }); // 12 s
}

/** @param {Entity} w @param {Entity | undefined} t */
function ganyu(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 20 && cdReady(w, "rain") && !ganyuPearl.has(w.id)) return ganyuShower(w, t);
  if (d <= 4 && cdReady(w, "loto")) return ganyuTrail(w, t);
  if (d <= 24 && cdReady(w, "cargada")) return ganyuCharged(w, t);
  if (d <= 24 && cdReady(w, "arrow")) {
    setCd(w, "arrow", 30);
    ganyuArrow(w, t, 9);
  }
}

// ---------------------------------------------------------------------------
// HU TAO · Funeraria Wangsheng
//  - Paramita Papilio: gasta un poco de su vida y por 9 s sus golpes son de fuego,
//    dejan Flor de Sangre (quema cada segundo) y la rodean mariposas.
//  - Danza de la Mariposa (en Paramita): salta girando sobre el enemigo, anillo de fuego.
//  - Espíritu Calmante: fantasmas de fuego estallan; se cura por cada enemigo
//    (el doble con menos de la mitad de vida).
//  - Sangre Carmesí: con menos de la mitad de vida pega más fuego.
//  - Boo Tao: sus fantasmitas flotan a su alrededor y asustan a los enemigos.
//  - Funeraria: cuando muere un enemigo marcado o que ella mató, su alma sube.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const paramitaUntil = new Map();
/** @type {Map<string, { until: number, owner: string }>} */
const blossoms = new Map();

/** @param {Entity} w */
function inParamita(w) {
  return (paramitaUntil.get(w.id) ?? 0) > now();
}

/** Posición de los fantasmitas. @param {Entity} w @param {number} i */
function booPos(w, i) {
  const a = now() / 12 + i * Math.PI;
  return { x: w.location.x + Math.cos(a) * 1.1, y: w.location.y + 1.7 + Math.sin(now() / 5 + i) * 0.15, z: w.location.z + Math.sin(a) * 1.1 };
}

/** @param {Entity} e @param {Entity} owner */
function applyBlossom(e, owner) {
  if (!e.isValid || WAIFUS[e.typeId] || e.typeId === "minecraft:player") return;
  blossoms.set(e.id, { until: now() + 160, owner: owner.id }); // 8 s
}

/** @param {Entity} w */
function huTaoPassive(w) {
  const t = now();
  if (inParamita(w)) particle(w.dimension, "waifu:hutao_mariposas", { x: w.location.x, y: w.location.y + 0.3, z: w.location.z });
  if (hpRatio(w) < 0.5 && t % 10 < 5) particle(w.dimension, "waifu:hutao_coste", front(w, 0.5));

  // Flor de Sangre: quema cada segundo.
  if (blossoms.size && cdReady(w, "flor_tick")) {
    setCd(w, "flor_tick", 20);
    for (const [id, b] of blossoms) {
      if (b.owner !== w.id) continue;
      const e = world.getEntity(id);
      if (!e || !e.isValid || b.until <= t) {
        blossoms.delete(id);
        continue;
      }
      particle(w.dimension, "waifu:hutao_flor", { x: e.location.x, y: e.location.y + 2.3, z: e.location.z });
      particle(w.dimension, "waifu:hutao_llamas", chest(e));
      damage(w, e, 4, EntityDamageCause.fire);
    }
  }
}

/** @param {Entity} w */
function huTaoParamita(w) {
  setCd(w, "paramita", 600); // 30 s
  setState(w, ST_CAST, 20, 1);
  announce(w, "§6§lParamita Papilio §r§c— ¡que las mariposas guíen a las almas!");
  sound(w.dimension, "mob.ghast.fireball", w.location, 1, 1.3);
  const h = w.getComponent("minecraft:health");
  if (h) h.setCurrentValue(Math.max(1, h.currentValue * 0.85)); // gasta un 15% de su vida
  particle(w.dimension, "waifu:hutao_coste", chest(w));
  particle(w.dimension, "waifu:hutao_mariposas", chest(w));
  paramitaUntil.set(w.id, now() + 20 + 180); // 9 s
  effect(w, "speed", 200, 0);
}

/** Danza de la Mariposa: salta girando sobre el enemigo. @param {Entity} w @param {Entity} t */
function huTaoDance(w, t) {
  setCd(w, "danza", 80); // 4 s
  setState(w, ST_CAST, 10, 2);
  const dx = t.location.x - w.location.x, dz = t.location.z - w.location.z;
  const l = Math.hypot(dx, dz) || 1;
  const dest = { x: t.location.x - (dx / l) * 1.3, y: t.location.y, z: t.location.z - (dz / l) * 1.3 };
  try {
    const b = w.dimension.getBlock(dest), b2 = w.dimension.getBlock({ ...dest, y: dest.y + 1 });
    if (b?.isAir && b2?.isAir) w.teleport(dest, { facingLocation: t.location });
  } catch {
    // se queda donde está
  }
  later(w, 4, () => {
    particle(w.dimension, "waifu:hutao_giro", { x: w.location.x, y: w.location.y + 0.6, z: w.location.z });
    particle(w.dimension, "waifu:hutao_mariposas", chest(w));
    sound(w.dimension, "mob.blaze.shoot", w.location, 0.8, 1.2);
    for (const e of enemiesNear(w, w.location, 2.8, t)) {
      damage(w, e, 12, EntityDamageCause.fire);
      applyBlossom(e, w);
    }
  });
}

/** Espíritu Calmante. @param {Entity} w */
function huTaoSpirit(w) {
  setCd(w, "spirit", 800); // 40 s
  setState(w, ST_CAST, 26, 3);
  announce(w, "§6§lEspíritu Calmante §r§c— ¡adiós, adiós~!");
  sound(w.dimension, "mob.ghast.scream", w.location, 0.8, 1.6);
  later(w, 12, () => {
    const c = front(w, 1.5);
    particle(w.dimension, "waifu:hutao_espiritu", c);
    particle(w.dimension, "waifu:hutao_estallido", c);
    sound(w.dimension, "mob.ghast.fireball", c, 1.5, 0.8);
    sound(w.dimension, "random.explode", c, 1, 1.2);
    const low = hpRatio(w) < 0.5;
    const hit = enemiesNear(w, c, 5, undefined);
    for (const e of hit) {
      damage(w, e, low ? 55 : 40, EntityDamageCause.fire);
      e.setOnFire(4, true);
    }
    const h = w.getComponent("minecraft:health");
    if (h) heal(w, h.effectiveMax * (low ? 0.09 : 0.06) * Math.min(5, hit.length));
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function huTao(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  // Boo Tao: un fantasmita vuela a asustar al enemigo (no ocupa su turno).
  if (cdReady(w, "boo") && d <= 14) {
    setCd(w, "boo", 100);
    travel(w, booPos(w, 0), t, 6, ["waifu:hutao_fantasma"], () => {
      if (!t.isValid) return;
      sound(w.dimension, "mob.ghast.moan", t.location, 0.5, 1.8);
      damage(w, t, 5, EntityDamageCause.magic);
      effect(t, "slowness", 40, 1);
    });
  }
  if (cdReady(w, "spirit") && (d <= 5 || enemiesNear(w, w.location, 6, t).length >= 3)) return huTaoSpirit(w);
  if (d <= 10 && cdReady(w, "paramita")) return huTaoParamita(w);
  if (inParamita(w) && d <= 7 && cdReady(w, "danza")) return huTaoDance(w, t);
}

/** Golpe normal: en Paramita, fuego y Flor de Sangre; con poca vida, más fuego. @param {Entity} w @param {Entity} t */
function huTaoHit(w, t) {
  const low = hpRatio(w) < 0.5;
  if (inParamita(w)) {
    applyBlossom(t, w);
    bonusHit(w, t, low ? 10 : 6, EntityDamageCause.fire, "waifu:hutao_llamas");
    t.setOnFire(3, true);
  } else if (low) {
    bonusHit(w, t, 6, EntityDamageCause.fire, "waifu:hutao_llamas");
    t.setOnFire(3, true);
  }
}

/** Funeraria Wangsheng: el alma del enemigo sube. @param {Entity} dead @param {Entity | undefined} killer */
function huTaoFuneral(dead, killer) {
  const b = blossoms.get(dead.id);
  blossoms.delete(dead.id);
  const owner = killer && killer.typeId === "waifus:hu_tao" ? killer : b ? world.getEntity(b.owner) : undefined;
  if (!owner || !owner.isValid) return;
  particle(owner.dimension, "waifu:hutao_alma", chest(dead));
  heal(owner, 4);
  if (Math.random() < 0.25) announce(owner, "§6¡Un cliente nuevo para la Funeraria Wangsheng! §7¡Hay descuento!");
}

// ---------------------------------------------------------------------------
// KURUMI TOKISAKI · Zafkiel
//  - Disparos: pistola y mosquete (cada 3er disparo), balas que viajan con humo.
//  - El gran reloj Zafkiel aparece detrás de ella cada vez que usa una bala; las
//    manecillas giran (al revés con Dalet).
//  - Alef (1ª): se dispara en la sien y se acelera: dispara el doble de rápido.
//  - Dalet (4ª): el tiempo retrocede: cura a ella o a ti si están mal y quita efectos malos.
//  - Zayin (7ª): detiene el tiempo de los enemigos cercanos.
//  - Het (8ª): invoca a sus yo del pasado (clones que atacan lo mismo que ella).
//  - Ciudad del Tiempo Devorador: la sombra cubre el suelo, manos salen de ella y le
//    roban el tiempo (vida) a los enemigos para dárselo a Kurumi.
// ---------------------------------------------------------------------------
/** @type {Map<string, { until: number, dir: number }>} */
const zafkielClock = new Map();
/** @type {Map<string, number>} */
const alefUntil = new Map();

/** Salpicadura/lágrima (water_splash pide una dirección). @param {import("@minecraft/server").Dimension} dim @param {Vector3} loc */
function splash(dim, loc, dir = { x: 0, y: 1, z: 0 }) {
  try {
    const m = new MolangVariableMap();
    m.setVector3("variable.direction", dir);
    dim.spawnParticle("minecraft:water_splash_particle", loc, m);
  } catch {
    // fuera de chunks cargados
  }
}

/** Partícula con variables Molang. @param {import("@minecraft/server").Dimension} dim @param {string} id @param {Vector3} loc @param {Record<string, number>} vars */
function particleVar(dim, id, loc, vars) {
  try {
    const m = new MolangVariableMap();
    for (const [k, v] of Object.entries(vars)) m.setFloat(`variable.${k}`, v);
    dim.spawnParticle(id, loc, m);
  } catch {
    // fuera de chunks cargados
  }
}

/** @param {Entity} w @param {number} ticks @param {number} [dir] */
function showClock(w, ticks, dir = 1) {
  zafkielClock.set(w.id, { until: now() + ticks, dir });
}

/** @param {Entity} w */
function kurumiPassive(w) {
  const t = now();
  const clock = zafkielClock.get(w.id);
  if (clock && clock.until > t) {
    const f = flatDir(w);
    const c = { x: w.location.x - f.x * 0.75, y: w.location.y + 1.55, z: w.location.z - f.z * 0.75 };
    particle(w.dimension, "waifu:kurumi_reloj", c);
    particleVar(w.dimension, "waifu:kurumi_manecilla_h", c, { rot: ((t * 3) % 360) * clock.dir });
    particleVar(w.dimension, "waifu:kurumi_manecilla_m", c, { rot: ((t * 30) % 360) * clock.dir });
  }
  if ((alefUntil.get(w.id) ?? 0) > t) particle(w.dimension, "waifu:kurumi_alef", w.location);
  if (isTamed(w)) kurumiDaletCheck(w);
}

/** Bala que viaja. @param {Entity} shooter @param {Entity} t @param {number} dmg @param {boolean} musket */
function kurumiShot(shooter, t, dmg, musket) {
  const from = front(shooter, 0.7);
  particle(shooter.dimension, "waifu:kurumi_fogonazo", from);
  sound(shooter.dimension, musket ? "firework.blast" : "crossbow.shoot", shooter.location, musket ? 0.9 : 0.7, musket ? 0.7 : 1.5);
  const steps = Math.max(2, Math.min(6, Math.round(dist(shooter.location, t.location) / 3.5)));
  travel(shooter, from, t, steps, ["waifu:kurumi_bala", "waifu:kurumi_humo"], (p) => {
    particle(shooter.dimension, musket ? "waifu:mosquete_zafkiel_disparo" : "waifu:pistola_zafkiel_disparo", p);
    if (t.isValid) damage(shooter, t, dmg, EntityDamageCause.projectile);
  });
}

/** Alef: acelerarse. @param {Entity} w */
function kurumiAlef(w) {
  setCd(w, "alef", 500); // 25 s
  setState(w, ST_CAST, 20, 1);
  showClock(w, 40);
  announce(w, "§4Zafkiel · §6Alef §r§7— la primera bala: aceleración");
  later(w, 12, () => {
    particle(w.dimension, "waifu:kurumi_fogonazo", { x: w.location.x, y: w.location.y + 1.7, z: w.location.z });
    sound(w.dimension, "firework.blast", w.location, 1, 1.4);
    alefUntil.set(w.id, now() + 200); // 10 s
    effect(w, "speed", 200, 2);
  });
}

/** Dalet: si ella o su dueño están mal, retrocede su tiempo. @param {Entity} w */
function kurumiDaletCheck(w) {
  if (!cdReady(w, "dalet") || getState(w) !== ST_IDLE || (busyUntil.get(w.id) ?? 0) > now() || w.getProperty(SITTING) === true) return;
  let ally = hpRatio(w) < 0.4 ? w : undefined;
  if (!ally) {
    const owner = ownerAny(w);
    if (owner && owner.isValid && owner.dimension.id === w.dimension.id && dist(owner.location, w.location) <= 16 && hpRatio(owner) < 0.4) ally = owner;
  }
  if (!ally) return;
  setCd(w, "dalet", 1200); // 60 s
  setState(w, ST_CAST, 20, 1);
  showClock(w, 50, -1);
  announce(w, "§4Zafkiel · §aDalet §r§7— la cuarta bala: el tiempo retrocede");
  later(w, 12, () => {
    if (!ally.isValid) return;
    if (ally.id !== w.id) beam(w.dimension, front(w, 0.7), chest(ally), "waifu:kurumi_bala");
    sound(w.dimension, "firework.blast", w.location, 1, 1.2);
    particle(w.dimension, "waifu:kurumi_dalet", chest(ally));
    const h = ally.getComponent("minecraft:health");
    if (h) h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + (h.effectiveMax - h.currentValue) * 0.6));
    for (const bad of ["poison", "wither", "slowness", "weakness", "blindness", "hunger", "mining_fatigue"]) {
      try {
        ally.removeEffect(bad);
      } catch {
        // ignorar
      }
    }
  });
}

/** Zayin: detiene el tiempo de los enemigos cercanos. @param {Entity} w @param {Entity} t */
function kurumiZayin(w, t) {
  setCd(w, "zafkiel", 600); // 30 s
  setState(w, ST_CAST, 24, 2);
  showClock(w, 40);
  announce(w, "§4Zafkiel · §7Zayin §r§7— la séptima bala: ¡el tiempo se detiene!");
  later(w, 8, () => {
    for (const e of enemiesNear(w, w.location, 10, t).slice(0, 6)) {
      travel(w, front(w, 0.7), e, 3, ["waifu:kurumi_bala"], () => {
        if (!e.isValid) return;
        effect(e, "slowness", 100, 255);
        effect(e, "weakness", 100, 255);
        effect(e, "mining_fatigue", 100, 4);
        for (let k = 0; k < 100; k += 5) {
          later(w, k, () => {
            if (e.isValid) particle(w.dimension, "waifu:kurumi_parado", { x: e.location.x, y: e.location.y + 2.4, z: e.location.z });
          });
        }
      });
    }
    sound(w.dimension, "block.bell.hit", w.location, 1.5, 0.6);
  });
}

/** Het: invoca a sus yo del pasado. @param {Entity} w */
function kurumiHet(w) {
  setCd(w, "clones", 700); // 35 s
  setState(w, ST_CAST, 25, 1);
  showClock(w, 40);
  announce(w, "§4Zafkiel · §5Het §r§7— la octava bala: ¡vengan, mis yo del pasado!");
  later(w, 15, () => {
    sound(w.dimension, "firework.blast", w.location, 1, 1);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const loc = { x: w.location.x + Math.cos(a) * 2, y: w.location.y, z: w.location.z + Math.sin(a) * 2 };
      particle(w.dimension, "waifu:kurumi_sombra_burst", loc);
      particle(w.dimension, "waifu:kurumi_mano", loc);
      spawnSummon(w, CLONE, loc, 20);
    }
  });
}

/** Ciudad del Tiempo Devorador. @param {Entity} w */
function kurumiCity(w) {
  setCd(w, "ciudad", 1200); // 60 s
  setState(w, ST_CAST, 30, 3);
  showClock(w, 200);
  announce(w, "§4§lCiudad del Tiempo Devorador §r§c— ¡Kihihihi! ¡Su tiempo es mío!");
  sound(w.dimension, "mob.wither.ambient", w.location, 1, 0.5);
  const c = { ...w.location };
  for (let k = 0; k < 200; k += 10) {
    later(w, k, () => {
      if (k % 20 === 0) particle(w.dimension, "waifu:kurumi_sombra", { x: c.x, y: c.y + 0.05, z: c.z });
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 7;
        particle(w.dimension, "waifu:kurumi_mano", { x: c.x + Math.cos(a) * r, y: c.y, z: c.z + Math.sin(a) * r });
      }
      if (k % 20 !== 0) return;
      for (const e of enemiesNear(w, c, 8, undefined)) {
        particle(w.dimension, "waifu:kurumi_mano", e.location);
        beam(w.dimension, chest(e), chest(w), "waifu:kurumi_drenar");
        damage(w, e, 3, EntityDamageCause.magic);
        effect(e, "slowness", 40, 1);
        heal(w, 1.5);
      }
    });
  }
}

/** @param {Entity} w @param {Entity | undefined} t */
function kurumi(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 8 && cdReady(w, "ciudad") && (isBoss(t) || enemiesNear(w, w.location, 8, t).length >= 3)) return kurumiCity(w);
  if (cdReady(w, "alef")) return kurumiAlef(w);
  if (cdReady(w, "clones")) return kurumiHet(w);
  if (d <= 12 && cdReady(w, "zafkiel")) return kurumiZayin(w, t);
  if (d <= 22 && cdReady(w, "gun")) {
    const n = ((cooldowns.get(w.id + "shots") ?? 0) + 1) % 3;
    cooldowns.set(w.id + "shots", n);
    setCd(w, "gun", (alefUntil.get(w.id) ?? 0) > now() ? 12 : 25);
    kurumiShot(w, t, n === 0 ? 12 : 7, n === 0);
  }
}

// ---------------------------------------------------------------------------
// MAVUIKA · Pyro Arconte de Natlan
//  - Voluntad de Combate: se llena cuando ella golpea, cuando otras waifus usan habilidades
//    y cuando tú golpeas cerca de ella. Llena (100) = puede usar el Corte Solar Caído.
//  - Espíritu Ardiente · Moto: monta su moto de fuego 10 s: más rápida y atropella con fuego.
//  - Sol Ardiente: clava el espadón y suelta una ola de fuego; luego la rodea el
//    Anillo de Radiancia Ardiente, que quema a quien se acerque.
//  - Corte Solar Caído: salta, un sol aparece en el cielo y cae un espadón de fuego gigante.
//    Después, Crisol de Vida y Muerte: los aliados cercanos pegan más fuerte.
//  - Calidez: te da resistencia al fuego.
// ---------------------------------------------------------------------------
const MAVUIKA = "waifus:mavuika";
/** @type {Map<string, number>} */
const mavSpirit = new Map();
/** @type {Map<string, number>} */
const mavBikeUntil = new Map();
/** @type {Map<string, number>} */
const mavRingUntil = new Map();

/** @param {Entity} w @param {number} n */
function mavGain(w, n) {
  const before = mavSpirit.get(w.id) ?? 0;
  const after = Math.min(100, before + n);
  mavSpirit.set(w.id, after);
  if (before < 100 && after >= 100) announce(w, "§6§lVoluntad de Combate al máximo §r§e— ¡Natlan arde conmigo!");
}

/** Otras waifus o tú cerca de Mavuika le llenan la Voluntad. @param {Entity} source @param {number} n */
function mavGainNear(source, n) {
  if (source.typeId === MAVUIKA) return;
  for (const m of source.dimension.getEntities({ type: MAVUIKA, location: source.location, maxDistance: 20 })) mavGain(m, n);
}

/** @param {Entity} w */
function mavuikaPassive(w) {
  const t = now();
  if (cdReady(w, "warmth")) {
    setCd(w, "warmth", 100);
    for (const p of alliesNear(w, 16)) effect(p, "fire_resistance", 300, 0);
  }
  const spirit = mavSpirit.get(w.id) ?? 0;
  if (spirit >= 100 || (spirit >= 50 && t % 20 < 5)) particle(w.dimension, "waifu:mav_espiritu", w.location);

  // Moto de fuego.
  if ((mavBikeUntil.get(w.id) ?? 0) > t) {
    particle(w.dimension, "waifu:mav_estela", w.location);
    if (cdReady(w, "moto_hit")) {
      setCd(w, "moto_hit", 10);
      for (const e of enemiesNear(w, w.location, 1.8, undefined)) {
        particle(w.dimension, "waifu:mav_llamas", chest(e));
        damage(w, e, 7, EntityDamageCause.fire);
        e.setOnFire(3, true);
        const f = flatDir(w);
        try {
          e.applyKnockback({ x: f.x * 0.8, z: f.z * 0.8 }, 0.4);
        } catch {
          // no se puede empujar
        }
        mavGain(w, 2);
      }
    }
  }

  // Anillo de Radiancia Ardiente.
  if ((mavRingUntil.get(w.id) ?? 0) > t) {
    particle(w.dimension, "waifu:mav_anillo", w.location);
    if (cdReady(w, "anillo_hit")) {
      setCd(w, "anillo_hit", 20);
      for (const e of enemiesNear(w, w.location, 2.6, undefined)) {
        particle(w.dimension, "waifu:mav_llamas", chest(e));
        damage(w, e, 6, EntityDamageCause.fire);
      }
    }
  }
}

/** Espíritu Ardiente: monta la moto. @param {Entity} w */
function mavBike(w) {
  setCd(w, "moto", 700); // 35 s
  setState(w, ST_CAST, 12, 1);
  announce(w, "§6§lEspíritu Ardiente §r§e— ¡a toda velocidad!");
  sound(w.dimension, "mob.blaze.shoot", w.location, 1, 0.6);
  sound(w.dimension, "random.explode", w.location, 0.5, 1.8);
  particle(w.dimension, "waifu:mav_llamas", chest(w));
  mavBikeUntil.set(w.id, now() + 200); // 10 s
  w.setProperty(BUFF, true); // dibuja la moto 3D debajo de ella
  buffUntil.set(w.id, now() + 200);
  effect(w, "speed", 200, 2);
}

/** Sol Ardiente: ola de fuego y anillo. @param {Entity} w @param {Entity} t */
function mavSun(w, t) {
  setCd(w, "sun", 500); // 25 s
  setState(w, ST_CAST, 24, 3);
  announce(w, "§6§l¡Sol Ardiente!");
  sound(w.dimension, "mob.blaze.shoot", w.location, 1, 1);
  const c = { ...w.location };
  later(w, 10, () => {
    particle(w.dimension, "waifu:mav_ola", { x: c.x, y: c.y + 0.3, z: c.z });
    particle(w.dimension, "waifu:mav_columna", c);
    particle(w.dimension, "waifu:espadon_solar_ola", { x: c.x, y: c.y + 0.5, z: c.z });
    sound(w.dimension, "random.explode", c, 2, 1.4);
    shake(w.dimension, c, 0.3, 0.4, 16);
    for (const e of enemiesNear(w, c, 8, t)) {
      damage(w, e, 40, EntityDamageCause.fire);
      e.setOnFire(6, true);
    }
    mavGain(w, 20);
    mavRingUntil.set(w.id, now() + 240); // 12 s
  });
}

/** Corte Solar Caído. @param {Entity} w @param {Entity} t */
function mavSunfell(w, t) {
  setCd(w, "corte", 600); // 30 s (además necesita la Voluntad llena)
  mavSpirit.set(w.id, 0);
  setState(w, ST_CAST, 32, 2);
  announce(w, "§6§l¡CORTE SOLAR CAÍDO! §r§e— ¡que el sol se ponga sobre ti!");
  sound(w.dimension, "mob.enderdragon.growl", w.location, 1, 1.6);
  const c = { ...t.location };
  particle(w.dimension, "waifu:mav_sol", { x: c.x, y: c.y + 12, z: c.z });
  later(w, 14, () => {
    particle(w.dimension, "waifu:mav_espada", { x: c.x, y: c.y + 11, z: c.z });
  });
  later(w, 22, () => {
    particle(w.dimension, "waifu:mav_columna", c);
    particle(w.dimension, "waifu:mav_ola", { x: c.x, y: c.y + 0.3, z: c.z });
    particle(w.dimension, "waifu:mav_llamas", { x: c.x, y: c.y + 1, z: c.z });
    sound(w.dimension, "random.explode", c, 3, 0.7);
    sound(w.dimension, "mob.blaze.death", c, 1.5, 0.6);
    shake(w.dimension, c, 0.8, 1, 28);
    for (const e of enemiesNear(w, c, 7, t)) {
      damage(w, e, isBoss(e) ? 90 : 70, EntityDamageCause.fire);
      e.setOnFire(8, true);
    }
    // Crisol de Vida y Muerte.
    for (const p of alliesNear(w, 16)) effect(p, "strength", 240, 1);
    for (const a of w.dimension.getEntities({ families: ["waifu"], location: w.location, maxDistance: 16 })) effect(a, "strength", 240, 0);
    announce(w, "§6Crisol de Vida y Muerte §r§7— ¡todos pegan más fuerte!");
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function mavuika(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if ((mavSpirit.get(w.id) ?? 0) >= 100 && d <= 16 && cdReady(w, "corte")) return mavSunfell(w, t);
  if (d <= 8 && cdReady(w, "sun")) return mavSun(w, t);
  if (d <= 14 && cdReady(w, "moto") && (mavBikeUntil.get(w.id) ?? 0) <= now()) return mavBike(w);
}

/** Golpe normal: ola de fuego del espadón; llena la Voluntad. @param {Entity} w @param {Entity} t */
function mavHit(w, t) {
  mavGain(w, 8);
  const strong = (mavSpirit.get(w.id) ?? 0) >= 50;
  bonusHit(w, t, strong ? 8 : 5, EntityDamageCause.fire, "waifu:mav_llamas");
  if (strong) t.setOnFire(3, true);
}

// ---------------------------------------------------------------------------
// MONA · Astróloga Megistus
//  - Constelación: estrellas giran sobre su cabeza.
//  - Ondas del Destino: orbes de agua astral que vuelan y dejan estrellas.
//  - Presagio: los enemigos marcados (círculo astral encima) reciben más daño de todos.
//  - Ilusión (Reflejo de la Perdición): un señuelo que provoca y estalla con agua astral,
//    dejando el Presagio.
//  - Reflejo Estelar: atrapa a los enemigos en burbujas ilusorias; al golpearlas o a los
//    4 s revientan con mucho daño y Presagio.
//  - Torrente Ilusorio: se vuelve agua, se desvanece y se desliza lejos del peligro.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const monaOmen = new Map();
/** @type {Map<string, { until: number, owner: string }>} */
const monaBubbles = new Map();

/** @param {Entity} e @param {number} ticks */
function monaMark(e, ticks) {
  if (!e.isValid || WAIFUS[e.typeId] || e.typeId === "minecraft:player") return;
  monaOmen.set(e.id, Math.max(monaOmen.get(e.id) ?? 0, now() + ticks));
}

/** Golpear a un marcado o a una burbuja. @param {Entity} attacker @param {Entity} victim */
function monaOnHit(attacker, victim) {
  if (monaBubbles.has(victim.id)) {
    const b = monaBubbles.get(victim.id);
    const owner = b ? world.getEntity(b.owner) : undefined;
    if (owner && owner.isValid) monaPop(owner, victim);
  }
  if ((monaOmen.get(victim.id) ?? 0) > now()) bonusHit(attacker, victim, 4, EntityDamageCause.magic, "waifu:mona_estrellas");
}

/** Revienta la burbuja de un enemigo. @param {Entity} w @param {Entity} e */
function monaPop(w, e) {
  monaBubbles.delete(e.id);
  if (!e.isValid) return;
  const c = chest(e);
  particle(w.dimension, "waifu:mona_estallido", c);
  particle(w.dimension, "waifu:mona_estrellas", c);
  sound(w.dimension, "random.splash", c, 1.2, 1.2);
  damage(w, e, isBoss(e) ? 45 : 38, EntityDamageCause.magic);
  monaMark(e, 200);
  try {
    e.removeEffect("levitation");
  } catch {
    // ignorar
  }
}

/** @param {Entity} w */
function monaPassive(w) {
  const t = now();
  for (const [id, until] of monaOmen) {
    const e = world.getEntity(id);
    if (!e || !e.isValid || until <= t) {
      monaOmen.delete(id);
      continue;
    }
    particle(w.dimension, "waifu:mona_presagio", { x: e.location.x, y: e.location.y + 2.5, z: e.location.z });
  }
  for (const [id, b] of monaBubbles) {
    if (b.owner !== w.id) continue;
    const e = world.getEntity(id);
    if (!e || !e.isValid) {
      monaBubbles.delete(id);
      continue;
    }
    if (b.until <= t) {
      monaPop(w, e);
      continue;
    }
    particle(w.dimension, "waifu:mona_burbuja", chest(e));
  }
}

/** Ilusión: señuelo. @param {Entity} w @param {Entity} t */
function monaDecoy(w, t) {
  setCd(w, "decoy", 600); // 30 s
  setState(w, ST_CAST, 14, 1);
  announce(w, "§5§lIlusión §r§d— ¡por aquí, tontitos!");
  sound(w.dimension, "random.orb", w.location, 1, 0.8);
  later(w, 8, () => {
    // Entre Mona y el enemigo, para que vayan hacia la ilusión.
    const loc = t.isValid
      ? { x: (w.location.x + t.location.x) / 2, y: w.location.y, z: (w.location.z + t.location.z) / 2 }
      : { x: w.location.x + 2, y: w.location.y, z: w.location.z };
    particle(w.dimension, "waifu:mona_estallido", { x: loc.x, y: loc.y + 1, z: loc.z });
    particle(w.dimension, "waifu:mona_estrellas", { x: loc.x, y: loc.y + 1, z: loc.z });
    spawnSummon(w, DECOY, loc, 12);
  });
}

/** Reflejo Estelar: burbujas ilusorias. @param {Entity} w @param {Entity} t */
function monaStellaris(w, t) {
  setCd(w, "omen", 700); // 35 s
  setState(w, ST_CAST, 22, 2);
  announce(w, "§5§lReflejo Estelar §r§d— ¡el destino ya está escrito!");
  sound(w.dimension, "beacon.power_select", w.location, 1, 1.4);
  const c = { ...t.location };
  particle(w.dimension, "waifu:mona_circulo", { x: c.x, y: c.y + 0.05, z: c.z });
  later(w, 12, () => {
    particle(w.dimension, "waifu:mona_onda", { x: c.x, y: c.y + 0.3, z: c.z });
    sound(w.dimension, "bubble.upinside", c, 1.5, 1);
    for (const e of enemiesNear(w, c, 6, t)) {
      monaBubbles.set(e.id, { until: now() + 80, owner: w.id }); // 4 s
      effect(e, "slowness", 80, 255);
      effect(e, "levitation", 20, 0);
      damage(w, e, 6, EntityDamageCause.magic);
    }
  });
}

/** Torrente Ilusorio: se vuelve agua y se desliza lejos. @param {Entity} w @param {Entity} t */
function monaTorrent(w, t) {
  setCd(w, "torrente", 240); // 12 s
  setState(w, ST_CAST, 12, 3);
  announce(w, "§bTorrente Ilusorio");
  const start = { ...w.location };
  particle(w.dimension, "waifu:mona_estallido", { x: start.x, y: start.y + 0.6, z: start.z });
  sound(w.dimension, "random.splash", start, 1, 1.4);
  for (const e of enemiesNear(w, start, 3, t)) damage(w, e, 8, EntityDamageCause.magic);
  effect(w, "invisibility", 30, 0);
  const dx = w.location.x - t.location.x, dz = w.location.z - t.location.z;
  const l = Math.hypot(dx, dz) || 1;
  for (let i = 1; i <= 7; i++) {
    later(w, i, () => {
      const p = { x: start.x + (dx / l) * i, y: w.location.y, z: start.z + (dz / l) * i };
      try {
        const b = w.dimension.getBlock(p), b2 = w.dimension.getBlock({ ...p, y: p.y + 1 });
        if (!(b?.isAir && b2?.isAir)) return;
        w.teleport(p, { facingLocation: t.isValid ? t.location : undefined });
      } catch {
        return;
      }
      particle(w.dimension, "waifu:mona_torrente", p);
    });
  }
}

/** @param {Entity} w @param {Entity | undefined} t */
function mona(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 3 && cdReady(w, "torrente")) return monaTorrent(w, t);
  if (d <= 16 && cdReady(w, "omen") && (isBoss(t) || enemiesNear(w, t.location, 6, t).length >= 2)) return monaStellaris(w, t);
  if (d <= 16 && cdReady(w, "decoy")) return monaDecoy(w, t);
  if (d <= 16 && cdReady(w, "omen")) return monaStellaris(w, t);
  if (d <= 20 && cdReady(w, "hydro")) {
    setCd(w, "hydro", 30);
    sound(w.dimension, "bucket.empty_water", w.location, 0.7, 1.5);
    travel(w, front(w, 0.8), t, 4, ["waifu:mona_orbe", "waifu:mona_estrellas"], () => {
      if (!t.isValid) return;
      particle(w.dimension, "waifu:mona_estallido", chest(t));
      damage(w, t, 8, EntityDamageCause.magic);
      if (Math.random() < 0.35) monaMark(t, 120);
    });
  }
}

// ---------------------------------------------------------------------------
// MUALANI · Guía de surf de Natlan, con su tiburón Sharky
//  - Ola Surfera: se sube a Sharky y surfea 12 s: muy rápida; al pasar junto a los
//    enemigos les pone la Marca de Ola y gana Impulso (hasta 3).
//  - Mordida de Sharky: Sharky sale disparado y muerde al enemigo; pega más con Impulso
//    y si estaba marcado. Con 3 de Impulso, ¡Mordida Gigante en área!
//  - Megatiburón Boomsharka: lanza un tiburón gigante en arco que cae con un géiser.
//  - En el agua: súper rápida y respira abajo; cerca de ella tú también nadas mejor.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const muaSurfUntil = new Map();
/** @type {Map<string, number>} */
const muaMomentum = new Map();
/** @type {Map<string, number>} */
const muaMarks = new Map();

/** @param {Entity} w */
function mualaniPassive(w) {
  const t = now();
  if (w.isInWater) {
    effect(w, "speed", 40, 2);
    effect(w, "water_breathing", 200, 0);
    for (const p of alliesNear(w, 10)) {
      if (p.isInWater) effect(p, "dolphins_grace", 60, 0);
    }
  }
  const mom = muaMomentum.get(w.id) ?? 0;
  if (mom > 0 && t % 10 < 5) for (let i = 0; i < mom; i++) particle(w.dimension, "waifu:mua_impulso", w.location);

  for (const [id, until] of muaMarks) {
    const e = world.getEntity(id);
    if (!e || !e.isValid || until <= t) {
      muaMarks.delete(id);
      continue;
    }
    particle(w.dimension, "waifu:mua_marca", { x: e.location.x, y: e.location.y + 2.4, z: e.location.z });
  }

  if ((muaSurfUntil.get(w.id) ?? 0) > t) {
    particle(w.dimension, "waifu:mua_estela", w.location);
    if (cdReady(w, "surf_hit")) {
      setCd(w, "surf_hit", 10);
      for (const e of enemiesNear(w, w.location, 2.2, undefined)) {
        if ((muaMarks.get(e.id) ?? 0) > t) continue;
        muaMarks.set(e.id, t + 200); // 10 s
        particle(w.dimension, "waifu:mua_splash", chest(e));
        damage(w, e, 5, EntityDamageCause.magic);
        muaMomentum.set(w.id, Math.min(3, (muaMomentum.get(w.id) ?? 0) + 1));
        sound(w.dimension, "random.splash", e.location, 0.6, 1.5);
      }
    }
  }
}

/** Ola Surfera: se sube a Sharky. @param {Entity} w */
function muaSurf(w) {
  setCd(w, "surf", 500); // 25 s
  setState(w, ST_CAST, 10, 1);
  announce(w, "§3§lOla Surfera §r§b— ¡vamos, Sharky! ¡A surfear!");
  sound(w.dimension, "random.splash", w.location, 1, 1.2);
  particle(w.dimension, "waifu:mua_splash", w.location);
  muaSurfUntil.set(w.id, now() + 240); // 12 s
  w.setProperty(BUFF, true); // dibuja a Sharky 3D debajo de ella
  buffUntil.set(w.id, now() + 240);
  effect(w, "speed", 240, 2);
}

/** Mordida de Sharky. @param {Entity} w @param {Entity} t */
function muaBite(w, t) {
  setCd(w, "shark", 120); // 6 s
  const mom = muaMomentum.get(w.id) ?? 0;
  muaMomentum.set(w.id, 0);
  const giant = mom >= 3;
  setState(w, ST_CAST, 12, 2);
  if (giant) announce(w, "§3§l¡MORDIDA GIGANTE DE SHARKY!");
  later(w, 6, () => {
    if (!t.isValid) return;
    sound(w.dimension, "mob.guardian.attack", w.location, 0.6, 1.6);
    travel(w, front(w, 0.8), t, 4, ["waifu:mua_misil", "waifu:mua_splash"], () => {
      if (!t.isValid) return;
      const c = chest(t);
      particle(w.dimension, "waifu:mua_mordida", c);
      particle(w.dimension, "waifu:mua_splash", c);
      sound(w.dimension, "mob.evocation_fangs.attack", t.location, 1, 1.3);
      const marked = (muaMarks.get(t.id) ?? 0) > now();
      if (marked) muaMarks.delete(t.id);
      const dmg = 14 + mom * 10 + (marked ? 8 : 0);
      if (giant) {
        particle(w.dimension, "waifu:mua_onda", { x: t.location.x, y: t.location.y + 0.3, z: t.location.z });
        shake(w.dimension, t.location, 0.3, 0.3, 16);
        for (const e of enemiesNear(w, t.location, 4, t)) damage(w, e, dmg, EntityDamageCause.magic);
      } else {
        damage(w, t, dmg, EntityDamageCause.magic);
      }
    });
  });
}

/** Megatiburón Boomsharka. @param {Entity} w @param {Entity} t */
function muaMega(w, t) {
  setCd(w, "mega", 900); // 45 s
  setState(w, ST_CAST, 22, 3);
  announce(w, "§3§l¡MEGATIBURÓN BOOMSHARKA! §r§b— ¡hora de la ola gigante!");
  sound(w.dimension, "mob.elderguardian.curse", w.location, 0.6, 1.4);
  const from = { x: w.location.x, y: w.location.y + 2, z: w.location.z };
  const to = { ...t.location };
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    later(w, 10 + i, () => {
      const k = i / steps;
      const p = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * 6, z: from.z + (to.z - from.z) * k };
      particle(w.dimension, "waifu:mua_mega", p);
      particle(w.dimension, "waifu:mua_splash", p);
    });
  }
  later(w, 10 + steps + 1, () => {
    particle(w.dimension, "waifu:mua_geiser", to);
    particle(w.dimension, "waifu:mua_onda", { x: to.x, y: to.y + 0.3, z: to.z });
    particle(w.dimension, "waifu:mua_mordida", { x: to.x, y: to.y + 1, z: to.z });
    sound(w.dimension, "random.explode", to, 2, 1.2);
    sound(w.dimension, "random.splash", to, 2, 0.6);
    shake(w.dimension, to, 0.6, 0.8, 24);
    for (const e of enemiesNear(w, to, 6, t)) {
      let dmg = 60;
      if (muaMarks.delete(e.id)) dmg += 15;
      damage(w, e, dmg, EntityDamageCause.magic);
      try {
        e.applyKnockback({ x: 0, z: 0 }, 0.7);
      } catch {
        // no se puede empujar
      }
    }
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function mualani(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  const surfing = (muaSurfUntil.get(w.id) ?? 0) > now();
  if (d <= 18 && cdReady(w, "mega") && (isBoss(t) || enemiesNear(w, t.location, 6, t).length >= 2)) return muaMega(w, t);
  if (!surfing && d <= 14 && cdReady(w, "surf")) return muaSurf(w);
  if (d <= 16 && cdReady(w, "shark") && ((muaMomentum.get(w.id) ?? 0) >= 2 || !surfing)) return muaBite(w, t);
  if (d <= 16 && cdReady(w, "bola")) {
    setCd(w, "bola", 30);
    travel(w, front(w, 0.8), t, 4, ["waifu:mona_orbe"], () => {
      if (!t.isValid) return;
      particle(w.dimension, "waifu:mua_splash", chest(t));
      damage(w, t, 7, EntityDamageCause.magic);
    });
  }
}

// ---------------------------------------------------------------------------
// POWER · Demonio de la Sangre
//  - Golpes: roba vida; cada 3er golpe es un martillazo con onda de sangre.
//  - Armas de Sangre: lanza lanzas de sangre que vuelan hacia 3 enemigos.
//  - Púas de Sangre: una fila de púas brota del suelo hasta el enemigo y lo levanta.
//  - Martillo de Sangre Gigante: un martillo enorme cae del cielo (jefes o grupos).
//  - ¡Soy Power, inclínense!: provoca a los enemigos para que la ataquen a ella (tanque).
//  - Coraza Carmesí: con media vida endurece su sangre: resiste y devuelve daño.
//  - Modo Demonio: con poca vida, frenesí (más rápida y fuerte).
//  - Beber sangre: cuando mata algo, se cura.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const corazaUntil = new Map();
const POWER_EGO = [
  "§c¡Soy Power! ¡Inclínense ante mí!",
  "§c¡Arrodíllense, inferiores! ¡Power es la más fuerte!",
  "§c¡Vengan a mí si se atreven! ¡Gwahaha!",
];

/** Lanza de sangre que vuela de verdad (alineada con su dirección). @param {Entity} w @param {Vector3} from @param {Entity} t @param {number} dmg */
function powerSpear(w, from, t, dmg) {
  const to = chest(t);
  const d = dist(from, to) || 1;
  const life = d / 26;
  particleVar(w.dimension, "waifu:power_lanza", from, { dx: (to.x - from.x) / d, dy: (to.y - from.y) / d, dz: (to.z - from.z) / d, life });
  later(w, Math.max(1, Math.ceil(life * 20)), () => {
    if (!t.isValid) return;
    particle(w.dimension, "waifu:power_salpicadura", chest(t));
    sound(w.dimension, "item.trident.hit", t.location, 0.7, 0.8);
    damage(w, t, dmg, EntityDamageCause.entityAttack);
  });
}

/** @param {Entity} w */
function powerPassive(w) {
  const t = now();
  // Modo Demonio.
  if (hpRatio(w) < 0.4) {
    effect(w, "speed", 40, 1);
    effect(w, "strength", 40, 0);
    particle(w.dimension, "waifu:power_aura", { x: w.location.x, y: w.location.y + 0.1, z: w.location.z });
  }
  // Coraza Carmesí.
  if (hpRatio(w) < 0.5 && cdReady(w, "coraza") && combatTarget.has(w.id)) {
    setCd(w, "coraza", 900); // 45 s
    corazaUntil.set(w.id, t + 160); // 8 s
    effect(w, "resistance", 160, 1);
    announce(w, "§c§lCoraza Carmesí §r§7— ¡mi sangre es mi armadura!");
    sound(w.dimension, "armor.equip_netherite", w.location, 1, 0.8);
  }
  if ((corazaUntil.get(w.id) ?? 0) > t) particle(w.dimension, "waifu:power_coraza", w.location);
}

/** Armas de Sangre: lanzas a 3 enemigos. @param {Entity} w @param {Entity} t */
function powerSpears(w, t) {
  setCd(w, "blood", 300); // 15 s
  setState(w, ST_CAST, 16, 1);
  announce(w, "§c§l¡ARMAS DE SANGRE!");
  sound(w.dimension, "mob.ravager.roar", w.location, 1, 1.2);
  later(w, 7, () => {
    const targets = enemiesNear(w, w.location, 14, t)
      .sort((a, b) => dist(a.location, w.location) - dist(b.location, w.location))
      .slice(0, 3);
    targets.forEach((e, i) => {
      later(w, i * 2, () => {
        if (e.isValid) powerSpear(w, { ...chest(w), y: chest(w).y + 0.6 }, e, 20);
      });
    });
  });
}

/** Púas de Sangre en fila hasta el enemigo. @param {Entity} w @param {Entity} t */
function powerSpikes(w, t) {
  setCd(w, "puas", 240); // 12 s
  setState(w, ST_CAST, 14, 2);
  announce(w, "§cPúas de Sangre");
  const from = { ...w.location };
  const dx = t.location.x - from.x, dz = t.location.z - from.z;
  const len = Math.hypot(dx, dz) || 1;
  const n = Math.min(14, Math.ceil(len + 2));
  const hit = new Set();
  for (let i = 1; i <= n; i++) {
    later(w, 8 + i, () => {
      const p = { x: from.x + (dx / len) * i, y: from.y, z: from.z + (dz / len) * i };
      try {
        const below = w.dimension.getBlockBelow({ ...p, y: p.y + 2 }, { maxDistance: 5 });
        if (below) p.y = below.location.y + 1;
      } catch {
        // sin suelo cargado
      }
      particle(w.dimension, "waifu:power_pua", { x: p.x, y: p.y + 0.55, z: p.z });
      if (i % 2 === 0) sound(w.dimension, "block.pointed_dripstone.land", p, 0.8, 0.7);
      for (const e of enemiesNear(w, p, 1.4, undefined)) {
        if (hit.has(e.id)) continue;
        hit.add(e.id);
        particle(w.dimension, "waifu:power_salpicadura", chest(e));
        damage(w, e, 15, EntityDamageCause.entityAttack);
        try {
          e.applyKnockback({ x: 0, z: 0 }, 0.8);
        } catch {
          // no se puede empujar
        }
      }
    });
  }
}

/** Martillo de Sangre Gigante. @param {Entity} w @param {Entity} t */
function powerHammer(w, t) {
  setCd(w, "martillo", 800); // 40 s
  setState(w, ST_CAST, 18, 2);
  announce(w, "§4§l¡MARTILLO DE SANGRE GIGANTE!");
  sound(w.dimension, "mob.ravager.roar", w.location, 1.5, 0.8);
  later(w, 8, () => {
    if (!t.isValid) return;
    const c = { ...t.location };
    particle(w.dimension, "waifu:power_martillo", { x: c.x, y: c.y + 9.5, z: c.z });
    later(w, 6, () => {
      particle(w.dimension, "waifu:power_onda", { x: c.x, y: c.y + 0.2, z: c.z });
      particle(w.dimension, "waifu:power_salpicadura", { x: c.x, y: c.y + 0.5, z: c.z });
      particle(w.dimension, "waifu:martillo_sangre_onda", { x: c.x, y: c.y + 0.3, z: c.z });
      sound(w.dimension, "random.anvil_land", c, 1.5, 0.5);
      sound(w.dimension, "random.explode", c, 1.5, 0.8);
      shake(w.dimension, c, 0.6, 0.8, 24);
      for (const e of enemiesNear(w, c, 5, t)) {
        damage(w, e, 50, EntityDamageCause.entityAttack);
        try {
          e.applyKnockback({ x: 0, z: 0 }, 0.6);
        } catch {
          // no se puede empujar
        }
      }
    });
  });
}

/** ¡Inclínense!: provoca a los enemigos para que la ataquen a ella. @param {Entity} w */
function powerTaunt(w) {
  setCd(w, "ego", 600); // 30 s
  setState(w, ST_CAST, 30, 3);
  announce(w, POWER_EGO[Math.floor(Math.random() * POWER_EGO.length)]);
  sound(w.dimension, "mob.piglin.angry", w.location, 1, 1.4);
  particle(w.dimension, "waifu:power_ego", { x: w.location.x, y: w.location.y + 2.2, z: w.location.z });
  effect(w, "strength", 160, 0);
  for (const e of enemiesNear(w, w.location, 10, undefined)) {
    damage(w, e, 1, EntityDamageCause.entityAttack); // un rasguño para que la persigan a ella
    effect(e, "weakness", 100, 1);
  }
}

/** @param {Entity} w @param {Entity | undefined} t */
function power(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 14 && cdReady(w, "martillo") && (isBoss(t) || isBigFight(t))) return powerHammer(w, t);
  if (cdReady(w, "ego") && enemiesNear(w, w.location, 8, t).length >= 2) return powerTaunt(w);
  if (d <= 14 && cdReady(w, "blood")) return powerSpears(w, t);
  if (d >= 3 && d <= 12 && cdReady(w, "puas")) return powerSpikes(w, t);
}

/** Golpe normal: roba vida; cada 3er golpe, martillazo con onda. @param {Entity} w @param {Entity} t */
function powerHit(w, t) {
  heal(w, 2);
  const n = ((cooldowns.get(w.id + "golpes") ?? 0) + 1) % 3;
  cooldowns.set(w.id + "golpes", n);
  const frenzy = hpRatio(w) < 0.4;
  if (n === 0) {
    particle(w.dimension, "waifu:power_onda", { x: t.location.x, y: t.location.y + 0.2, z: t.location.z });
    bonusHit(w, t, frenzy ? 12 : 6, EntityDamageCause.entityAttack, "waifu:power_salpicadura");
    for (const e of enemiesNear(w, t.location, 3, undefined)) if (e.id !== t.id) damage(w, e, 8, EntityDamageCause.entityAttack);
  } else if (frenzy) {
    bonusHit(w, t, 6, EntityDamageCause.entityAttack, "waifu:power_salpicadura");
  }
}

/** Coraza Carmesí: devuelve daño. @param {Entity} w @param {Entity | undefined} attacker */
function powerThorns(w, attacker) {
  if (!attacker || !attacker.isValid || (corazaUntil.get(w.id) ?? 0) <= now()) return;
  if (attacker.typeId === "minecraft:player" || WAIFUS[attacker.typeId]) return;
  particle(w.dimension, "waifu:power_salpicadura", chest(attacker));
  damage(w, attacker, 3, EntityDamageCause.thorns);
}

/** Beber sangre al matar. @param {Entity} w @param {Vector3} at */
function powerDrink(w, at) {
  beam(w.dimension, at, chest(w), "waifu:power_beber");
  heal(w, 12);
  if (Math.random() < 0.3) announce(w, "§c¡Sangre! ¡Power es la más fuerte! ¡Gwahaha!");
}

// ---------------------------------------------------------------------------
// RIAS GREMORY
//  - Vuela con alas de demonio cuando pelea.
//  - Orbe de Destrucción: orbe carmesí que viaja y aniquila.
//  - Lluvia de Destrucción (en el aire): orbes a 3 enemigos.
//  - Poder de Destrucción: esfera que crece sobre el enemigo e implota (ignora armadura).
//  - Estrella Extinta: contra jefes o grupos, carga una esfera gigante y la lanza.
//  - Pieza Malvada: si tú o una waifu aliada están por morir, os "reencarna": cura y protege.
//  - Círculo Gremory: si te alejas mucho, se teletransporta a tu lado.
// ---------------------------------------------------------------------------

/** Proyectil que viaja paso a paso hasta el objetivo. @param {Entity} w @param {Vector3} from @param {Entity} t @param {number} steps @param {string[]} parts @param {(at: Vector3) => void} onHit */
function travel(w, from, t, steps, parts, onHit) {
  let to = chest(t);
  for (let i = 1; i <= steps; i++) {
    later(w, i, () => {
      if (t.isValid) to = chest(t);
      const k = i / steps;
      const p = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, z: from.z + (to.z - from.z) * k };
      for (const id of parts) particle(w.dimension, id, p);
      if (i === steps) onHit(p);
    });
  }
}

/** @param {Entity} w */
function riasWings(w) {
  const f = flatDir(w);
  const r = { x: -f.z, z: f.x };
  for (const [side, id] of /** @type {[number, string][]} */ ([[1, "waifu:rias_ala_izq"], [-1, "waifu:rias_ala_der"]])) {
    const flap = Math.sin(now() / 3) * 0.12;
    particle(w.dimension, id, {
      x: w.location.x - f.x * 0.45 + r.x * side * 0.75,
      y: w.location.y + 1.55 + flap,
      z: w.location.z - f.z * 0.45 + r.z * side * 0.75,
    });
  }
}

/** @param {Entity} w */
function riasPassive(w) {
  effect(w, "slow_falling", 40, 0);
  if (isTamed(w)) {
    riasEvilPiece(w);
    riasGremoryCircle(w);
  }
  const t = w.getProperty(SITTING) === true ? undefined : findTarget(w);
  if (!t) return; // sin pelea, baja planeando

  // Vuela: se mantiene a 4-6 bloques del suelo mientras pelea.
  w.setProperty(BUFF, true);
  buffUntil.set(w.id, now() + 30);
  const ground = w.dimension.getBlockBelow(w.location, { maxDistance: 12 });
  const height = ground ? w.location.y - (ground.location.y + 1) : 12;
  if (height < 4) effect(w, "levitation", 10, 2);
  else w.removeEffect("levitation");

  // Se acerca o se aleja para quedar a unos 7 bloques del enemigo (sin meterse en bloques).
  const dx = t.location.x - w.location.x;
  const dz = t.location.z - w.location.z;
  const flat = Math.hypot(dx, dz);
  const step = flat > 9 ? 0.6 : flat < 5 ? -0.6 : 0;
  const next = { x: w.location.x + (dx / (flat || 1)) * step, y: w.location.y, z: w.location.z + (dz / (flat || 1)) * step };
  const free = step !== 0 && w.dimension.getBlock(next)?.isAir && w.dimension.getBlock({ ...next, y: next.y + 1 })?.isAir;
  w.teleport(free ? next : w.location, { facingLocation: t.location });
}

/** Pieza Malvada: reencarna a un aliado que está por morir. @param {Entity} w */
function riasEvilPiece(w) {
  if (!cdReady(w, "pieza") || getState(w) !== ST_IDLE || (busyUntil.get(w.id) ?? 0) > now()) return;
  const players = w.dimension.getPlayers({ location: w.location, maxDistance: 16 }).filter((p) => hpRatio(p) < 0.25);
  const waifus = w.dimension
    .getEntities({ location: w.location, maxDistance: 16, families: ["waifu"] })
    .filter((e) => e.id !== w.id && WAIFUS[e.typeId] && isTamed(e) && hpRatio(e) < 0.2);
  const ally = players[0] ?? waifus[0];
  if (!ally) return;

  setCd(w, "pieza", 1800); // 90 s
  setState(w, ST_CAST, 16, 3);
  const name = ally.typeId === "minecraft:player" ? /** @type {import("@minecraft/server").Player} */ (ally).name : WAIFUS[ally.typeId].name;
  announce(w, `§4§lPieza Malvada §r§c— ¡${name}, ahora perteneces a mi nobleza!`);
  particle(w.dimension, "waifu:rias_peon", { x: ally.location.x, y: ally.location.y + 2.8, z: ally.location.z });
  later(w, 14, () => {
    if (!ally.isValid) return;
    const h = ally.getComponent("minecraft:health");
    if (h) h.setCurrentValue(Math.max(h.currentValue, h.effectiveMax * (ally.typeId === "minecraft:player" ? 0.7 : 0.8)));
    particle(w.dimension, "waifu:rias_sello", { x: ally.location.x, y: ally.location.y + 0.05, z: ally.location.z });
    particle(w.dimension, "waifu:rias_reencarnar", { x: ally.location.x, y: ally.location.y + 0.2, z: ally.location.z });
    sound(w.dimension, "random.totem", ally.location, 0.8, 1.2);
    effect(ally, "resistance", 60, 2);
    effect(ally, "strength", 200, 0);
  });
}

/** Círculo Gremory: si su dueño se aleja mucho, se teletransporta a su lado. @param {Entity} w */
function riasGremoryCircle(w) {
  if (!cdReady(w, "circulo") || w.getProperty(SITTING) === true || combatTarget.has(w.id)) return;
  const owner = ownerAny(w);
  if (!owner || !owner.isValid || owner.dimension.id !== w.dimension.id || dist(owner.location, w.location) < 24) return;
  setCd(w, "circulo", 200);
  particle(w.dimension, "waifu:rias_sello", { x: w.location.x, y: w.location.y + 0.05, z: w.location.z });
  sound(w.dimension, "mob.endermen.portal", w.location, 1, 0.8);
  later(w, 10, () => {
    if (!owner.isValid) return;
    const f = flatDir(owner);
    const dest = { x: owner.location.x - f.x * 1.8, y: owner.location.y, z: owner.location.z - f.z * 1.8 };
    try {
      w.teleport(dest, { dimension: owner.dimension });
    } catch {
      return;
    }
    particle(w.dimension, "waifu:rias_sello", { x: dest.x, y: dest.y + 0.05, z: dest.z });
    sound(w.dimension, "mob.endermen.portal", dest, 1, 1.2);
  });
}

/** Orbe de Destrucción básico. @param {Entity} w @param {Entity} t */
function riasOrb(w, t) {
  setCd(w, "orb", 40);
  sound(w.dimension, "mob.wither.shoot", w.location, 0.6, 1.6);
  const steps = Math.max(2, Math.min(7, Math.round(dist(w.location, t.location) / 2.5)));
  travel(w, front(w, 0.6), t, steps, ["waifu:rias_orbe", "waifu:rias_estela"], (p) => {
    particle(w.dimension, "waifu:rias_aniquilar", p);
    if (t.isValid) damage(w, t, 12, EntityDamageCause.magic);
  });
}

/** Desde el aire: lluvia de orbes sobre hasta 3 enemigos. @param {Entity} w @param {Entity} t */
function riasRain(w, t) {
  setCd(w, "rain", 240);
  setState(w, ST_CAST, 20, 1);
  announce(w, "§4§lLluvia de Destrucción");
  sound(w.dimension, "mob.wither.shoot", w.location, 1, 0.9);
  later(w, 8, () => {
    const c = t.isValid ? t.location : w.location;
    for (const e of enemiesNear(w, c, 6, t).slice(0, 3)) {
      travel(w, chest(w), e, 6, ["waifu:rias_orbe", "waifu:rias_estela"], (p) => {
        particle(w.dimension, "waifu:rias_aniquilar", p);
        particle(w.dimension, "waifu:rias_estallido", p);
        if (e.isValid) damage(w, e, 18, EntityDamageCause.magic);
      });
    }
    later(w, 6, () => sound(w.dimension, "random.explode", c, 1.5, 0.7));
  });
}

/** Poder de Destrucción: esfera que crece sobre el enemigo e implota. @param {Entity} w @param {Entity} t */
function riasRuin(w, t) {
  setCd(w, "ruin", 500); // 25 s
  setState(w, ST_CAST, 30, 1);
  announce(w, "§4§lPoder de Destrucción");
  sound(w.dimension, "mob.wither.shoot", w.location, 1.2, 0.6);
  later(w, 8, () => {
    if (!t.isValid) return;
    const c = { ...t.location, y: t.location.y + 1 };
    beam(w.dimension, chest(w), c, "waifu:rias_estela");
    particle(w.dimension, "waifu:rias_esfera", c);
    particle(w.dimension, "waifu:rias_sello", { x: t.location.x, y: t.location.y + 0.05, z: t.location.z });
    later(w, 12, () => particle(w.dimension, "waifu:rias_implosion", c));
    later(w, 18, () => {
      particle(w.dimension, "waifu:rias_estallido", c);
      sound(w.dimension, "random.explode", c, 2, 0.5);
      for (const e of enemiesNear(w, c, 3, t)) damage(w, e, 45, EntityDamageCause.magic);
    });
  });
}

/** Estrella Extinta: esfera gigante. @param {Entity} w @param {Entity} t */
function riasStar(w, t) {
  setCd(w, "estrella", 1200); // 60 s
  setState(w, ST_CAST, 62, 2);
  announce(w, "§4§lEstrella Extinta §r§c— ¡desaparece!");
  sound(w.dimension, "mob.wither.ambient", w.location, 1.5, 0.6);
  const above = () => ({ x: w.location.x, y: w.location.y + 3.6, z: w.location.z });
  for (let k = 0; k < 44; k += 5) {
    later(w, k, () => {
      particle(w.dimension, "waifu:rias_estrella", above());
      if (k % 10 === 0) particle(w.dimension, "waifu:rias_carga", above());
      if (k % 20 === 0) particle(w.dimension, "waifu:rias_sello", { x: w.location.x, y: w.location.y + 0.05, z: w.location.z });
    });
  }
  later(w, 44, () => {
    if (!t.isValid) return;
    sound(w.dimension, "mob.wither.shoot", w.location, 2, 0.4);
    const steps = Math.max(6, Math.min(16, Math.round(dist(w.location, t.location) / 1.2)));
    travel(w, above(), t, steps, ["waifu:rias_estrella", "waifu:rias_estela"], (p) => {
      particle(w.dimension, "waifu:rias_esfera", p);
      particle(w.dimension, "waifu:rias_implosion", p);
      later(w, 10, () => {
        particle(w.dimension, "waifu:rias_estallido", p);
        particle(w.dimension, "minecraft:huge_explosion_emitter", p);
        sound(w.dimension, "random.explode", p, 4, 0.4);
        shake(w.dimension, p, 0.9, 1.4, 40);
        for (const e of enemiesNear(w, p, 7, t)) damage(w, e, 100, EntityDamageCause.magic);
      });
    });
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function rias(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 24 && cdReady(w, "estrella") && (isBoss(t) || isBigFight(t))) return riasStar(w, t);
  if (w.getProperty(BUFF) === true && d <= 18 && cdReady(w, "rain")) return riasRain(w, t);
  if (d <= 18 && cdReady(w, "ruin")) return riasRuin(w, t);
  if (d <= 20 && cdReady(w, "orb")) riasOrb(w, t);
}

// ---------------------------------------------------------------------------
// INVOCACIONES: clones de Kurumi, ilusión de Mona y autómatas de Sandrone
// ---------------------------------------------------------------------------
const SUMMON_TAG = "waifus_summon";
const EXPIRES = "waifus:expires";
const PARENT = "waifus:parent";
const CLONE = "waifus:kurumi_clone";
const DECOY = "waifus:mona_decoy";
const AUTOMATA = "waifus:sandrone_automata";

/** Invoca algo temporal ligado a la waifu que lo creó. @param {Entity} w @param {string} typeId @param {Vector3} loc @param {number} seconds */
function spawnSummon(w, typeId, loc, seconds) {
  try {
    const e = w.dimension.spawnEntity(typeId, loc);
    e.addTag(SUMMON_TAG);
    e.setDynamicProperty(EXPIRES, Date.now() + seconds * 1000);
    e.setDynamicProperty(PARENT, w.id);
    return e;
  } catch {
    return undefined; // no hay espacio o el chunk no está cargado
  }
}

/** @param {Entity} s */
function parentOf(s) {
  const id = s.getDynamicProperty(PARENT);
  if (typeof id !== "string") return undefined;
  const p = world.getEntity(id);
  return p && p.isValid ? p : undefined;
}

/** La ilusión de Mona estalla al terminar. @param {Entity} decoy */
function decoyBurst(decoy) {
  const c = decoy.location;
  const mona = parentOf(decoy);
  const mid = { x: c.x, y: c.y + 1, z: c.z };
  particle(decoy.dimension, "waifu:mona_estallido", mid);
  particle(decoy.dimension, "waifu:mona_onda", { x: c.x, y: c.y + 0.3, z: c.z });
  particle(decoy.dimension, "waifu:mona_estrellas", mid);
  sound(decoy.dimension, "random.splash", c, 2, 0.7);
  const src = mona ?? decoy;
  for (const e of enemiesNear(src, c, 5, undefined)) {
    damage(src, e, 30, EntityDamageCause.magic);
    monaMark(e, 200);
  }
}

/** Clones de Kurumi e ilusión de Mona. @param {Entity} s @param {number} t */
function tickSummon(s, t) {
  const exp = s.getDynamicProperty(EXPIRES);
  if (typeof exp !== "number" || exp <= Date.now()) {
    if (s.typeId === DECOY) decoyBurst(s);
    else ring(s.dimension, s.location, 0.8, "minecraft:basic_smoke_particle", 10);
    s.remove();
    return;
  }
  const parent = parentOf(s);

  if (s.typeId === AUTOMATA) {
    // Los autómatas pelean solos; si Sandrone se aleja, la alcanzan.
    if (parent && dist(parent.location, s.location) > 16) {
      particle(s.dimension, "waifu:san_engranajes", chest(s));
      s.teleport({ x: parent.location.x + (Math.random() - 0.5) * 3, y: parent.location.y, z: parent.location.z + (Math.random() - 0.5) * 3 });
    }
    return;
  }

  if (s.typeId === CLONE) {
    // Atacan lo mismo que la Kurumi original; si no hay nada, la siguen.
    const target = (parent && findTarget(parent)) ?? findTarget(s);
    if (target) {
      if (cdReady(s, "gun") && dist(s.location, target.location) <= 20) {
        setCd(s, "gun", 25);
        kurumiShot(s, target, 5, Math.random() < 0.3);
      }
    } else if (parent && dist(parent.location, s.location) > 12) {
      s.teleport({ x: parent.location.x + (Math.random() - 0.5) * 3, y: parent.location.y, z: parent.location.z + (Math.random() - 0.5) * 3 });
    }
    return;
  }

  if (s.typeId === DECOY) {
    particle(s.dimension, "waifu:mona_constelacion", { x: s.location.x, y: s.location.y + 2.35, z: s.location.z });
    particle(s.dimension, "waifu:mona_torrente", s.location);
    // Provoca a los monstruos cercanos (un rasguño hace que la persigan a ella).
    if (cdReady(s, "taunt")) {
      setCd(s, "taunt", 20);
      for (const e of enemiesNear(s, s.location, 10, undefined)) damage(s, e, 1, EntityDamageCause.magic);
    }
  }
}

// ---------------------------------------------------------------------------
// SANDRONE · La Marioneta, Séptima de los Fatui
//  - Llave de cuerda: gira en su espalda.
//  - Rayo de Precisión: apunta con una mira roja y dispara un láser.
//  - Autómatas: invoca 2 golems mecánicos (con engranajes) por 30 s.
//  - Bombardeo de Alfa: su gran autómata dispara misiles que caen donde marcó.
//  - Rayo Aniquilador: carga el núcleo de Alfa y suelta un rayo enorme en línea recta.
//  - Reparación: con poca vida se arrodilla, gira su llave y los engranajes la reparan
//    (a ella y a sus autómatas).
// ---------------------------------------------------------------------------

/** @param {Entity} w */
function sandronePassive(w) {
  const tk = now();
  const f = flatDir(w);

  if (hpRatio(w) < 0.4 && cdReady(w, "reparar") && getState(w) === ST_IDLE) {
    setCd(w, "reparar", 1200); // 60 s
    setState(w, ST_CAST, 20, 3);
    announce(w, "§7Reparación §r§8— tch, qué molestia. Ajustando engranajes...");
    sound(w.dimension, "random.anvil_use", w.location, 1, 1.4);
    for (let k = 0; k < 20; k += 5) later(w, k, () => particle(w.dimension, "waifu:san_reparar", chest(w)));
    later(w, 18, () => {
      const h = w.getComponent("minecraft:health");
      heal(w, h ? h.effectiveMax * 0.35 : 120);
      effect(w, "resistance", 160, 1);
      for (const g of w.dimension.getEntities({ tags: [SUMMON_TAG], location: w.location, maxDistance: 16 })) {
        const gh = g.getComponent("minecraft:health");
        if (gh) gh.setCurrentValue(gh.effectiveMax);
        particle(w.dimension, "waifu:san_engranajes", chest(g));
      }
      sound(w.dimension, "random.levelup", w.location, 0.5, 1.8);
    });
  }
}

/** Rayo de Precisión. @param {Entity} w @param {Entity} t */
function sanLaser(w, t) {
  setCd(w, "laser", 30); // 1.5 s
  particle(w.dimension, "waifu:san_mira", chest(t));
  later(w, 8, () => {
    if (!t.isValid) return;
    beam(w.dimension, front(w, 0.8), chest(t), "waifu:san_laser");
    sound(w.dimension, "mob.guardian.attack", w.location, 0.5, 2);
    particle(w.dimension, "waifu:llave_cuerda_chispas", chest(t));
    damage(w, t, 9, EntityDamageCause.magic);
  });
}

/** Autómatas. @param {Entity} w */
function sanAutomata(w) {
  setCd(w, "automata", 900); // 45 s
  setState(w, ST_CAST, 14, 1);
  announce(w, "§7§l¡Autómatas, a la carga! §r§8— no me hagan quedar mal.");
  sound(w.dimension, "random.anvil_use", w.location, 1, 0.8);
  later(w, 10, () => {
    const f = flatDir(w);
    for (const side of [-1, 1]) {
      const loc = { x: w.location.x + f.x * 1.5 - f.z * side * 1.8, y: w.location.y, z: w.location.z + f.z * 1.5 + f.x * side * 1.8 };
      particle(w.dimension, "waifu:san_engranajes", { x: loc.x, y: loc.y + 1, z: loc.z });
      particle(w.dimension, "waifu:san_explosion", { x: loc.x, y: loc.y + 1, z: loc.z });
      spawnSummon(w, AUTOMATA, loc, 30);
    }
    sound(w.dimension, "mob.irongolem.repair", w.location, 1, 0.8);
  });
}

/** Bombardeo de Alfa: misiles. @param {Entity} w @param {Entity} t */
function sanBarrage(w, t) {
  setCd(w, "misiles", 500); // 25 s
  setState(w, ST_CAST, 12, 1);
  announce(w, "§7Bombardeo de Alfa §r§8— coordenadas fijadas.");
  const c = { ...t.location };
  /** @type {Vector3[]} */
  const spots = [{ ...c }];
  for (let i = 0; i < 5; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 3;
    spots.push({ x: c.x + Math.cos(a) * r, y: c.y, z: c.z + Math.sin(a) * r });
  }
  spots.forEach((p, i) => {
    later(w, 4 + i * 3, () => {
      particle(w.dimension, "waifu:san_mira_suelo", { x: p.x, y: p.y + 0.05, z: p.z });
      sound(w.dimension, "random.click", p, 0.8, 1.6);
    });
    later(w, 18 + i * 3, () => particle(w.dimension, "waifu:san_misil", { x: p.x, y: p.y + 10, z: p.z }));
    later(w, 26 + i * 3, () => {
      particle(w.dimension, "waifu:san_explosion", { x: p.x, y: p.y + 0.5, z: p.z });
      sound(w.dimension, "random.explode", p, 0.8, 1.3);
      for (const e of enemiesNear(w, p, 2.5, undefined)) damage(w, e, 13, EntityDamageCause.blockExplosion);
    });
  });
}

/** Rayo Aniquilador. @param {Entity} w @param {Entity} t */
function sanAnnihilate(w, t) {
  setCd(w, "aniquilador", 800); // 40 s
  setState(w, ST_CAST, 34, 2);
  announce(w, "§7§lAlfa · Rayo Aniquilador §r§8— desaparece de mi vista.");
  sound(w.dimension, "beacon.activate", w.location, 1, 0.6);
  for (let k = 0; k < 24; k += 3) {
    later(w, k, () => particleVar(w.dimension, "waifu:san_nucleo", front(w, 1.2), { size: 0.4 + (k / 24) * 1.4 }));
  }
  later(w, 24, () => {
    if (!t.isValid) return;
    const from = front(w, 1.2);
    const to0 = chest(t);
    const d = dist(from, to0) || 1;
    const dir = { x: (to0.x - from.x) / d, y: (to0.y - from.y) / d, z: (to0.z - from.z) / d };
    const end = { x: from.x + dir.x * 18, y: from.y + dir.y * 18, z: from.z + dir.z * 18 };
    for (let k = 0; k < 10; k += 2) later(w, k, () => beam(w.dimension, from, end, "waifu:san_haz"));
    sound(w.dimension, "mob.warden.sonic_boom", w.location, 0.8, 1.5);
    shake(w.dimension, w.location, 0.4, 0.5, 20);
    const hit = new Set();
    for (let s = 0; s <= 18; s += 1.5) {
      const p = { x: from.x + dir.x * s, y: from.y + dir.y * s - 1, z: from.z + dir.z * s };
      for (const e of enemiesNear(w, p, 1.8, undefined)) {
        if (hit.has(e.id)) continue;
        hit.add(e.id);
        particle(w.dimension, "waifu:san_explosion", chest(e));
        damage(w, e, isBoss(e) ? 55 : 45, EntityDamageCause.magic);
      }
    }
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function sandrone(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 18 && cdReady(w, "aniquilador") && (isBoss(t) || enemiesNear(w, w.location, 18, t).length >= 3)) return sanAnnihilate(w, t);
  if (cdReady(w, "automata")) return sanAutomata(w);
  if (d <= 20 && cdReady(w, "misiles")) return sanBarrage(w, t);
  if (d <= 20 && cdReady(w, "laser")) sanLaser(w, t);
}

/** Quita los autómatas que ya cumplieron su tiempo. */
function cleanupSummons() {
  for (const id of ["overworld", "nether", "the_end"]) {
    for (const e of world.getDimension(id).getEntities({ tags: [SUMMON_TAG] })) {
      const exp = e.getDynamicProperty(EXPIRES);
      if (typeof exp !== "number" || exp <= Date.now()) {
        particle(e.dimension, "minecraft:large_explosion", chest(e));
        e.remove();
      }
    }
  }
}

// ---------------------------------------------------------------------------
// VARESA · La luchadora eléctrica de Natlan (fan de los héroes enmascarados)
//  - Puño Relámpago: lanza puños de rayo a distancia.
//  - Combo de Puños: derecha, izquierda y gancho que hace ¡KABLAM!
//  - Caída Relámpago: salta muy alto y cae con un rayo y una onda de choque.
//  - Pasión Ardiente: tras 2 caídas se pone la máscara del Héroe Enmascarado
//    (15 s): caídas más seguidas y más fuertes, aura de fuego morado.
//  - ¡Kablam!: patada voladora desde el cielo; en Pasión es el Kablam Volcánico.
//  - Merienda: con poca vida se come una fruta tropical y se cura.
// ---------------------------------------------------------------------------
/** @type {Map<string, number>} */
const varPlunges = new Map();
/** @type {Map<string, number>} */
const varPassionUntil = new Map();

/** @param {Entity} w */
function varPassion(w) {
  return (varPassionUntil.get(w.id) ?? 0) > now();
}

/** ¿Hay espacio para estar en este punto? @param {Entity} w @param {Vector3} p */
function varFree(w, p) {
  try {
    const b = w.dimension.getBlock(p), b2 = w.dimension.getBlock({ ...p, y: p.y + 1 });
    return !!(b?.isAir && b2?.isAir);
  } catch {
    return false;
  }
}

/** @param {Entity} w */
function varesaPassive(w) {
  if (varPassion(w)) {
    w.setProperty(BUFF, true);
    buffUntil.set(w.id, now() + 10);
    particle(w.dimension, "waifu:var_aura", { x: w.location.x, y: w.location.y + 0.9, z: w.location.z });
  } else if (varPlunges.has(w.id) && (varPassionUntil.get(w.id) ?? 0) > 0) {
    varPassionUntil.delete(w.id);
    varPlunges.set(w.id, 0);
    announce(w, "§d§oVaresa se quita la máscara... §r§7¡uf, qué calor!");
  }

  // Merienda.
  if (hpRatio(w) < 0.45 && cdReady(w, "merienda") && getState(w) === ST_IDLE) {
    setCd(w, "merienda", 800); // 40 s
    announce(w, "§d¡Hora de la merienda! §r§7*ñam ñam* ¡fruta tropical!");
    particle(w.dimension, "waifu:var_fruta", { x: w.location.x, y: w.location.y + 1.9, z: w.location.z });
    sound(w.dimension, "random.eat", w.location, 1, 1.1);
    later(w, 10, () => {
      const h = w.getComponent("minecraft:health");
      heal(w, h ? h.effectiveMax * 0.25 : 80);
      particle(w.dimension, "minecraft:heart_particle", { x: w.location.x, y: w.location.y + 2, z: w.location.z });
      sound(w.dimension, "random.burp", w.location, 0.6, 1.3);
    });
  }
}

/** Puño Relámpago a distancia. @param {Entity} w @param {Entity} t */
function varFist(w, t) {
  setCd(w, "puno", 40); // 2 s
  sound(w.dimension, "mob.irongolem.throw", w.location, 0.6, 1.6);
  travel(w, front(w, 0.8), t, 4, ["waifu:var_puno", "waifu:var_estela"], () => {
    if (!t.isValid) return;
    particle(w.dimension, "waifu:var_golpe", chest(t));
    damage(w, t, varPassion(w) ? 11 : 8, EntityDamageCause.lightning);
  });
}

/** Combo de Puños. @param {Entity} w @param {Entity} t */
function varCombo(w, t) {
  setCd(w, "combo", 60); // 3 s
  setState(w, ST_CAST, 16, 1);
  const hits = [
    [2, 7],
    [7, 7],
    [12, 14],
  ];
  hits.forEach(([tick, dmg], i) => {
    later(w, tick, () => {
      if (!t.isValid || dist(w.location, t.location) > 4.5) return;
      particle(w.dimension, "waifu:var_golpe", chest(t));
      sound(w.dimension, "mob.irongolem.hit", t.location, 0.7, 1.4 + i * 0.15);
      damage(w, t, varPassion(w) ? dmg * 1.4 : dmg, EntityDamageCause.entityAttack);
      if (i === 2) {
        particleVar(w.dimension, "waifu:var_kablam", { x: t.location.x, y: t.location.y + 1.4, z: t.location.z }, { size: 1.2 });
        const f = flatDir(w);
        try {
          t.applyKnockback({ x: f.x * 1.2, z: f.z * 1.2 }, 0.45);
        } catch {
          // algunos mobs no se empujan
        }
      }
    });
  });
}

/** Caída Relámpago. @param {Entity} w @param {Entity} t */
function varPlunge(w, t) {
  const passion = varPassion(w);
  setCd(w, "plunge", passion ? 120 : 240); // 6 s o 12 s
  setState(w, ST_CAST, 28, 2);
  announce(w, passion ? "§d§l¡Caída del Héroe Enmascarado!" : "§d§l¡Caída Relámpago!");
  sound(w.dimension, "mob.irongolem.throw", w.location, 1, 0.9);
  later(w, 7, () => {
    if (!t.isValid) return;
    const up = { x: t.location.x, y: t.location.y + 7, z: t.location.z };
    if (!varFree(w, up)) return;
    beam(w.dimension, chest(w), up, "waifu:var_estela");
    w.teleport(up, { facingLocation: t.location });
  });
  for (let k = 9; k < 18; k += 3) later(w, k, () => particle(w.dimension, "waifu:var_estela", chest(w)));
  later(w, 18, () => {
    if (t.isValid && varFree(w, t.location)) w.teleport(t.location);
    const c = { ...w.location };
    const r = passion ? 5 : 4;
    particle(w.dimension, "waifu:var_rayo", { x: c.x, y: c.y + 4, z: c.z });
    particleVar(w.dimension, "waifu:var_onda", { x: c.x, y: c.y + 0.2, z: c.z }, { size: r });
    particleVar(w.dimension, "waifu:var_kablam", { x: c.x, y: c.y + 1.5, z: c.z }, { size: passion ? 2.4 : 1.8 });
    sound(w.dimension, "ambient.weather.lightning.impact", c, 1.5, 1.3);
    shake(w.dimension, c, 0.25, 0.3, 12);
    for (const e of enemiesNear(w, c, r, t)) {
      damage(w, e, passion ? 45 : 30, EntityDamageCause.lightning);
      try {
        e.applyKnockback({ x: 0, z: 0 }, 0.5);
      } catch {
        // ignorar
      }
    }
    if (!passion) {
      const n = (varPlunges.get(w.id) ?? 0) + 1;
      varPlunges.set(w.id, n);
      if (n >= 2) varEnterPassion(w);
    }
  });
}

/** Pasión Ardiente: se pone la máscara. @param {Entity} w */
function varEnterPassion(w) {
  varPassionUntil.set(w.id, now() + 300); // 15 s
  varPlunges.set(w.id, 0);
  setCd(w, "plunge", 20);
  announce(w, "§d§l¡El Héroe Enmascarado ha llegado! §r§7¡Pasión Ardiente!");
  sound(w.dimension, "random.totem", w.location, 0.6, 1.4);
  particleVar(w.dimension, "waifu:var_kablam", { x: w.location.x, y: w.location.y + 2.4, z: w.location.z }, { size: 1.4 });
  particle(w.dimension, "waifu:var_patada", chest(w));
  effect(w, "strength", 300, 1);
  effect(w, "speed", 300, 1);
}

/** ¡Kablam! (patada voladora). @param {Entity} w @param {Entity} t */
function varKablam(w, t) {
  const passion = varPassion(w);
  setCd(w, "kablam", 900); // 45 s
  setState(w, ST_CAST, 26, 3);
  announce(w, passion ? "§5§l¡¡KABLAM VOLCÁNICO!!" : "§d§l¡¡KABLAM!!");
  sound(w.dimension, "mob.enderdragon.flap", w.location, 1, 1.4);
  later(w, 5, () => {
    if (!t.isValid) return;
    const f = flatDir(w);
    const sky = { x: t.location.x - f.x * 4, y: t.location.y + 6, z: t.location.z - f.z * 4 };
    if (!varFree(w, sky)) return;
    particle(w.dimension, "waifu:var_patada", chest(w));
    w.teleport(sky, { facingLocation: t.location });
  });
  for (let k = 8; k < 16; k += 2) later(w, k, () => particle(w.dimension, "waifu:var_patada", chest(w)));
  later(w, 16, () => {
    if (!t.isValid) return;
    beam(w.dimension, chest(w), chest(t), "waifu:var_estela");
    if (varFree(w, t.location)) w.teleport(t.location);
    const c = { ...t.location };
    const r = passion ? 7 : 6;
    particle(w.dimension, "waifu:var_rayo", { x: c.x, y: c.y + 4, z: c.z });
    particleVar(w.dimension, "waifu:var_onda", { x: c.x, y: c.y + 0.2, z: c.z }, { size: r });
    particleVar(w.dimension, "waifu:var_kablam", { x: c.x, y: c.y + 1.8, z: c.z }, { size: passion ? 3.6 : 2.8 });
    if (passion) particle(w.dimension, "waifu:var_aura", c);
    sound(w.dimension, "random.explode", c, 1.5, 1.2);
    sound(w.dimension, "ambient.weather.lightning.impact", c, 1.5, 1);
    shake(w.dimension, c, 0.5, 0.6, 20);
    for (const e of enemiesNear(w, c, r, t)) {
      damage(w, e, (passion ? 85 : 60) + (isBoss(e) ? 10 : 0), EntityDamageCause.lightning);
      if (passion) e.setOnFire(5, true);
    }
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function varesa(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (d <= 14 && cdReady(w, "kablam") && (isBoss(t) || isBigFight(t) || varPassion(w) || enemiesNear(w, w.location, 10, t).length >= 3)) return varKablam(w, t);
  if (d <= 12 && cdReady(w, "plunge")) return varPlunge(w, t);
  if (d <= 3.5 && cdReady(w, "combo")) return varCombo(w, t);
  if (d > 3.5 && d <= 12 && cdReady(w, "puno")) varFist(w, t);
}

// ---------------------------------------------------------------------------
// YAE MIKO · Guuji del Gran Santuario de Narukami
//  - Sesshou Sakura: planta tótems (hasta 3) que se quedan en el suelo y lanzan rayos rosas.
//    Mientras más tótems juntos, más fuertes (nivel 1, 2 y 3, como en Genshin).
//  - Tenko Kenshin: destruye los tótems y por cada uno cae un rayo Tenko gigante del cielo.
//  - Zorro kitsune: su ataque a distancia: un zorrito de rayo vuela hacia el enemigo.
//  - Engaño Kitsune: si la acorralan, salta hacia atrás y deja una ilusión que estalla.
//  - Pétalos de sakura caen a su alrededor cuando tiene tótems.
// ---------------------------------------------------------------------------
/** @type {Map<string, { loc: Vector3, until: number }[]>} */
const yaeTotems = new Map();

/** @param {Entity} w */
function yaeTotemList(w) {
  const t = now();
  const list = (yaeTotems.get(w.id) ?? []).filter((x) => x.until > t);
  yaeTotems.set(w.id, list);
  return list;
}

/** @param {Entity} w */
function yaePassive(w) {
  const list = yaeTotemList(w);
  for (const tt of list) particle(w.dimension, "waifu:yae_totem", tt.loc);
  if (list.length && now() % 20 < 5) particle(w.dimension, "waifu:yae_petalos", w.location);
  // Los tótems disparan solos aunque ella esté ocupada.
  const target = list.length ? findTarget(w) : undefined;
  if (!list.length || !target || !target.isValid || !cdReady(w, "totem_tick")) return;
  setCd(w, "totem_tick", 30); // 1.5 s
  const level = list.length; // 1, 2 o 3
  const dmg = [0, 7, 10, 14][level];
  for (const tt of list) {
    if (dist(tt.loc, target.location) > 16) continue;
    const from = { x: tt.loc.x, y: tt.loc.y + 0.3, z: tt.loc.z };
    beam(w.dimension, from, chest(target), "waifu:yae_haz");
    particle(w.dimension, "waifu:yae_chispa", from);
    particle(w.dimension, "waifu:yae_chispa", chest(target));
    damage(w, target, dmg, EntityDamageCause.lightning);
  }
  sound(w.dimension, "ambient.weather.lightning.impact", target.location, 0.4, 1.8);
}

/** Sesshou Sakura: planta un tótem cerca del enemigo. @param {Entity} w @param {Entity} t */
function yaePlantTotem(w, t) {
  setCd(w, "sakura", 80); // 4 s entre tótems
  setState(w, ST_CAST, 14, 1);
  const list = yaeTotemList(w);
  if (list.length >= 3) list.shift(); // el más viejo desaparece
  const n = list.length;
  announce(w, `§d§lSesshou Sakura §r§7— nivel ${n + 1}`);
  // Entre ella y el enemigo, abiertos en abanico.
  const f = flatDir(w);
  const side = (n - 1) * 1.8;
  const base = { x: w.location.x + f.x * 2.5 - f.z * side, y: w.location.y, z: w.location.z + f.z * 2.5 + f.x * side };
  later(w, 8, () => {
    const loc = { x: base.x, y: base.y + 1.6, z: base.z };
    particle(w.dimension, "waifu:yae_sello", { x: base.x, y: base.y + 0.05, z: base.z });
    particle(w.dimension, "waifu:yae_estallido", loc);
    particle(w.dimension, "waifu:yae_tenko", { x: base.x, y: base.y + 4.5, z: base.z });
    sound(w.dimension, "random.orb", loc, 1, 1.5);
    list.push({ loc, until: now() + 280 }); // 14 s
  });
}

/** Tenko Kenshin: consume los tótems; un rayo gigante por cada uno (+1). @param {Entity} w @param {Entity} t */
function yaeTenko(w, t) {
  setCd(w, "tenko", 900); // 45 s
  setState(w, ST_CAST, 40, 2);
  announce(w, "§d§lGran Secreto · Tenko Kenshin §r§7— ¡reverencia ante la Guuji!");
  sound(w.dimension, "mob.evocation_illager.prepare_attack", w.location, 1, 1.4);
  particle(w.dimension, "waifu:yae_sello", { x: w.location.x, y: w.location.y + 0.05, z: w.location.z });
  const list = yaeTotemList(w);
  const strikes = 1 + list.length;
  // Los tótems estallan.
  list.forEach((tt, i) => {
    later(w, 6 + i * 4, () => {
      particle(w.dimension, "waifu:yae_estallido", tt.loc);
      particle(w.dimension, "waifu:yae_chispa", tt.loc);
      sound(w.dimension, "random.glass", tt.loc, 0.8, 1.6);
    });
  });
  yaeTotems.set(w.id, []);
  for (let i = 0; i < strikes; i++) {
    later(w, 16 + i * 6, () => {
      if (!t.isValid) return;
      const c = { x: t.location.x + (Math.random() - 0.5) * 1.5, y: t.location.y, z: t.location.z + (Math.random() - 0.5) * 1.5 };
      particle(w.dimension, "waifu:yae_tenko", { x: c.x, y: c.y + 4.5, z: c.z });
      particle(w.dimension, "waifu:yae_onda", { x: c.x, y: c.y + 0.2, z: c.z });
      particle(w.dimension, "waifu:yae_chispa", { x: c.x, y: c.y + 1, z: c.z });
      particle(w.dimension, "waifu:libro_kagura_rayo", { x: c.x, y: c.y + 1, z: c.z });
      sound(w.dimension, "ambient.weather.thunder", c, 1.2, 1.3);
      shake(w.dimension, c, 0.3, 0.3, 16);
      for (const e of enemiesNear(w, c, 4, t)) damage(w, e, 32, EntityDamageCause.lightning);
    });
  }
}

/** Zorro kitsune: ataque a distancia. @param {Entity} w @param {Entity} t */
function yaeFox(w, t) {
  setCd(w, "zorro", 30); // 1.5 s
  const from = front(w, 0.8);
  sound(w.dimension, "mob.fox.ambient", w.location, 0.8, 1.4);
  travel(w, from, t, 5, ["waifu:yae_zorro", "waifu:yae_fuego_zorro"], () => {
    if (!t.isValid) return;
    particle(w.dimension, "waifu:yae_chispa", chest(t));
    damage(w, t, 8, EntityDamageCause.lightning);
  });
}

/** Engaño Kitsune: salta atrás y deja una ilusión que estalla. @param {Entity} w */
function yaeDeceive(w) {
  setCd(w, "engano", 400); // 20 s
  setState(w, ST_CAST, 12, 3);
  announce(w, "§dEngaño Kitsune §r§7— ¿de verdad creíste que era yo? Fufu~");
  const here = { ...w.location };
  const f = flatDir(w);
  const dest = { x: here.x - f.x * 6, y: here.y, z: here.z - f.z * 6 };
  try {
    const b = w.dimension.getBlock(dest), b2 = w.dimension.getBlock({ ...dest, y: dest.y + 1 });
    if (b?.isAir && b2?.isAir) w.teleport(dest, { keepVelocity: false });
  } catch {
    // se queda
  }
  particle(w.dimension, "waifu:yae_estallido", { x: here.x, y: here.y + 1, z: here.z });
  for (let k = 0; k < 30; k += 5) {
    later(w, k, () => particle(w.dimension, "waifu:yae_zorro", { x: here.x, y: here.y + 1, z: here.z }));
  }
  later(w, 30, () => {
    const c = { x: here.x, y: here.y + 1, z: here.z };
    particle(w.dimension, "waifu:yae_estallido", c);
    particle(w.dimension, "waifu:yae_onda", { x: here.x, y: here.y + 0.2, z: here.z });
    particle(w.dimension, "waifu:yae_tenko", { x: here.x, y: here.y + 4.5, z: here.z });
    sound(w.dimension, "ambient.weather.lightning.impact", c, 1, 1.5);
    for (const e of enemiesNear(w, c, 4, undefined)) {
      damage(w, e, 20, EntityDamageCause.lightning);
      effect(e, "slowness", 60, 1);
    }
  });
}

/** @param {Entity} w @param {Entity | undefined} t */
function yaeMiko(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  const n = yaeTotemList(w).length;
  if (d <= 3 && cdReady(w, "engano") && (hpRatio(w) < 0.6 || enemiesNear(w, w.location, 3, t).length >= 2)) return yaeDeceive(w);
  if (d <= 16 && cdReady(w, "tenko") && n >= 3) return yaeTenko(w, t);
  if (d <= 14 && n < 3 && cdReady(w, "sakura")) return yaePlantTotem(w, t);
  if (d <= 16 && cdReady(w, "zorro")) yaeFox(w, t);
}

// ---------------------------------------------------------------------------
// ZERO TWO
//  - Modo Franxx · Strelizia: se transforma (columna roja, plumas), crece, le salen alas y
//    le brillan los cuernos. Sus golpes lanzan ondas de lanza que atraviesan.
//  - Embestida Strelizia: carga con la lanza atravesando al enemigo y lo levanta.
//  - Lanza de la Reina: lanza su lanza al cielo y cae sobre el enemigo; lo deja clavado.
//  - Darling: cuando tú (su dueño) golpeas algo, ella le lanza una lanza (combo).
//    Cerca de ti pega más.
//  - Despertar Oni: con poca vida despierta su sangre de klaxosaurio: fuerza, velocidad,
//    regeneración y roba vida.
// ---------------------------------------------------------------------------
const BUFF = "waifus:buff";
const buffUntil = new Map();
/** @type {Map<string, number>} */
const oniUntil = new Map();

/** @param {Entity} w */
function ztFranxx(w) {
  return w.getProperty(BUFF) === true;
}

/** ¿Está su dueño cerca? @param {Entity} w */
function ztNearDarling(w) {
  const id = ownerIdOf(w);
  if (!id) return false;
  return w.dimension.getPlayers({ location: w.location, maxDistance: 8 }).some((p) => p.id === id);
}

/** @param {Entity} w */
function zeroTwoPassive(w) {
  const t = now();
  const franxx = ztFranxx(w);
  const oni = (oniUntil.get(w.id) ?? 0) > t;
  const scale = franxx ? 1.35 : 1;
  if (franxx || oni) {
    const f = front(w, 0.12);
    if (!franxx) particle(w.dimension, "waifu:zt_cuernos", { x: f.x, y: w.location.y + 1.98 * scale, z: f.z });
    if (t % 10 < 5 || oni) particle(w.dimension, "waifu:zt_aura", { x: w.location.x, y: w.location.y + 0.1, z: w.location.z });
  }
  // Las alas de Strelizia ahora son parte del modelo (accesorios).
}

/** @param {Entity} w */
function ztTransform(w) {
  setCd(w, "franxx", 900); // 45 s
  setState(w, ST_CAST, 20, 1);
  announce(w, "§c§l¡Strelizia, despega! §r§d¡Vamos, Darling!");
  sound(w.dimension, "mob.enderdragon.growl", w.location, 1, 1.2);
  particle(w.dimension, "waifu:zt_transformacion", w.location);
  later(w, 15, () => {
    w.setProperty(BUFF, true);
    buffUntil.set(w.id, now() + 300); // 15 s
    effect(w, "resistance", 300, 1);
    effect(w, "speed", 300, 0);
    particle(w.dimension, "waifu:zt_plumas_caen", { x: w.location.x, y: w.location.y + 2.2, z: w.location.z });
    particle(w.dimension, "waifu:zt_transformacion", w.location);
    sound(w.dimension, "mob.enderdragon.flap", w.location, 1.5, 1);
  });
}

/** Embestida Strelizia: atraviesa al enemigo con la lanza. @param {Entity} w @param {Entity} t */
function ztCharge(w, t) {
  setCd(w, "embestida", 200); // 10 s
  setState(w, ST_CAST, 10, 2);
  announce(w, "§cEmbestida Strelizia");
  const from = { ...w.location };
  const dx = t.location.x - from.x, dz = t.location.z - from.z;
  const l = Math.hypot(dx, dz) || 1;
  const dir = { x: dx / l, z: dz / l };
  let dest = { x: t.location.x + dir.x * 2, y: t.location.y, z: t.location.z + dir.z * 2 };
  try {
    const b1 = w.dimension.getBlock(dest), b2 = w.dimension.getBlock({ ...dest, y: dest.y + 1 });
    if (!b1?.isAir || !b2?.isAir) dest = { x: t.location.x - dir.x * 1.2, y: t.location.y, z: t.location.z - dir.z * 1.2 };
  } catch {
    dest = { x: t.location.x - dir.x * 1.2, y: t.location.y, z: t.location.z - dir.z * 1.2 };
  }
  beam(w.dimension, chest(w), { x: dest.x, y: dest.y + 1.2, z: dest.z }, "waifu:zt_estela");
  try {
    w.teleport(dest, { facingLocation: t.location });
  } catch {
    return;
  }
  sound(w.dimension, "item.trident.riptide_1", dest, 1, 1);
  const mult = ztFranxx(w) ? 1.5 : 1;
  const len = dist(from, dest);
  const mid = { x: (from.x + dest.x) / 2, y: (from.y + dest.y) / 2, z: (from.z + dest.z) / 2 };
  for (const e of enemiesNear(w, mid, len / 2 + 2, t)) {
    const px = e.location.x - from.x, pz = e.location.z - from.z;
    const along = Math.max(0, Math.min(len, px * dir.x + pz * dir.z));
    if (Math.hypot(px - dir.x * along, pz - dir.z * along) > 1.8) continue;
    damage(w, e, 16 * mult, EntityDamageCause.entityAttack);
    particle(w.dimension, "waifu:zt_impacto", chest(e));
    try {
      e.applyKnockback({ x: dir.x * 0.6, z: dir.z * 0.6 }, 0.7);
    } catch {
      // no se puede empujar
    }
  }
}

/** Lanza de la Reina: cae del cielo sobre el enemigo. @param {Entity} w @param {Entity} t */
function ztSpear(w, t) {
  setCd(w, "lanza", 400); // 20 s
  setState(w, ST_CAST, 16, 3);
  announce(w, "§c§lLanza de la Reina");
  sound(w.dimension, "item.trident.throw", w.location, 1, 0.8);
  beam(w.dimension, chest(w), { x: w.location.x, y: w.location.y + 9, z: w.location.z }, "waifu:zt_estela");
  later(w, 9, () => {
    if (!t.isValid) return;
    const c = { ...t.location };
    particle(w.dimension, "waifu:zt_lanza", { x: c.x, y: c.y + 10, z: c.z });
    later(w, 6, () => {
      particle(w.dimension, "waifu:zt_impacto", { x: c.x, y: c.y + 0.2, z: c.z });
      particle(w.dimension, "waifu:lanza_strelizia_impacto", { x: c.x, y: c.y + 0.5, z: c.z });
      sound(w.dimension, "item.trident.thunder", c, 0.6, 1.6);
      sound(w.dimension, "random.explode", c, 1, 1.5);
      shake(w.dimension, c, 0.35, 0.5, 20);
      const mult = ztFranxx(w) ? 1.4 : 1;
      for (const e of enemiesNear(w, c, 3, t)) {
        damage(w, e, 35 * mult, EntityDamageCause.entityAttack);
        effect(e, "slowness", 60, 3); // queda clavada
      }
    });
  });
}

/** Despertar Oni: con poca vida. @param {Entity} w */
function ztOni(w) {
  setCd(w, "oni", 1200); // 60 s
  setState(w, ST_CAST, 15, 1);
  oniUntil.set(w.id, now() + 200); // 10 s
  announce(w, "§4§lDespertar Oni §r§c— despierta la sangre de klaxosaurio");
  sound(w.dimension, "mob.ravager.roar", w.location, 1, 1.3);
  particle(w.dimension, "waifu:zt_transformacion", w.location);
  effect(w, "strength", 200, 1);
  effect(w, "speed", 200, 1);
  effect(w, "regeneration", 200, 2);
}

/** @param {Entity} w @param {Entity | undefined} t */
function zeroTwo(w, t) {
  if (!t) return;
  const d = dist(w.location, t.location);
  if (hpRatio(w) < 0.3 && cdReady(w, "oni")) return ztOni(w);
  if (d <= 12 && cdReady(w, "franxx")) return ztTransform(w);
  if (d >= 4 && d <= 12 && cdReady(w, "embestida")) return ztCharge(w, t);
  if (d <= 20 && cdReady(w, "lanza")) return ztSpear(w, t);
}

/** Golpe normal. @param {Entity} w @param {Entity} t */
function ztHit(w, t) {
  effect(t, "weakness", 60, 0);
  const franxx = ztFranxx(w);
  const extra = (franxx ? 8 : 0) + (ztNearDarling(w) ? 3 : 0);
  if (extra) bonusHit(w, t, extra, EntityDamageCause.entityAttack, "waifu:zt_estela");
  if ((oniUntil.get(w.id) ?? 0) > now()) heal(w, 4); // roba vida
  if (franxx) {
    // Onda de lanza que atraviesa en línea recta (5 bloques).
    const f = flatDir(w);
    const from = chest(w);
    beam(w.dimension, from, { x: from.x + f.x * 5, y: from.y, z: from.z + f.z * 5 }, "waifu:zt_estela");
    for (const e of enemiesInCone(w, 5, 0.35, undefined)) if (e.id !== t.id) damage(w, e, 6, EntityDamageCause.entityAttack);
  }
}

/** Combo con su Darling: cuando el dueño golpea, ella lanza una lanza. @param {Entity} player @param {Entity} victim */
function ztDarling(player, victim) {
  if (!victim.isValid || WAIFUS[victim.typeId] || victim.typeId === "minecraft:player" || victim.hasComponent("minecraft:is_tamed")) return;
  for (const z of player.dimension.getEntities({ type: "waifus:zero_two", location: player.location, maxDistance: 12 })) {
    if (ownerIdOf(z) !== player.id || !cdReady(z, "darling")) continue;
    setCd(z, "darling", 60); // 3 s
    markEnemy(z, victim);
    beam(z.dimension, chest(z), chest(victim), "waifu:zt_estela");
    particle(z.dimension, "waifu:lanza_strelizia_impacto", chest(victim));
    particle(z.dimension, "waifu:zt_corazon", { x: player.location.x, y: player.location.y + 2, z: player.location.z });
    sound(z.dimension, "item.trident.hit", victim.location, 0.8, 1.2);
    damage(z, victim, 10 * (ztFranxx(z) ? 1.4 : 1), EntityDamageCause.entityAttack);
    if (Math.random() < 0.25) announce(z, "§d¡Juntos, Darling!");
  }
}

// ---------------------------------------------------------------------------
// Tablas de habilidades
// ---------------------------------------------------------------------------
/** @type {Record<string, (w: Entity, t: Entity | undefined) => void>} */
const ABILITIES = {
  "waifus:megumin": megumin,
  "waifus:raiden": raiden,
  "waifus:furina": furina,
  "waifus:arlecchino": arlecchino,
  "waifus:citlali": citlali,
  "waifus:columbina": columbina,
  "waifus:ganyu": ganyu,
  "waifus:hu_tao": huTao,
  "waifus:kurumi": kurumi,
  "waifus:mavuika": mavuika,
  "waifus:mona": mona,
  "waifus:mualani": mualani,
  "waifus:power": power,
  "waifus:rias": rias,
  "waifus:sandrone": sandrone,
  "waifus:varesa": varesa,
  "waifus:yae_miko": yaeMiko,
  "waifus:zero_two": zeroTwo,
};

/** Pasivas que funcionan aunque esté sentada. @type {Record<string, (w: Entity) => void>} */
const PASSIVES = {
  "waifus:furina": furinaPassive,
  "waifus:zero_two": zeroTwoPassive,
  "waifus:kurumi": kurumiPassive,
  "waifus:hu_tao": huTaoPassive,
  "waifus:yae_miko": yaePassive,
  "waifus:arlecchino": arlecchinoPassive,
  "waifus:ganyu": ganyuPassive,
  "waifus:mona": monaPassive,
  "waifus:sandrone": sandronePassive,
  "waifus:citlali": citlaliPassive,
  "waifus:columbina": columbinaPassive,
  "waifus:mavuika": mavuikaPassive,
  "waifus:mualani": mualaniPassive,
  "waifus:varesa": varesaPassive,
  "waifus:power": powerPassive,
  "waifus:rias": riasPassive,
  "waifus:raiden": raidenPassive,
  "waifus:megumin": meguminPassive,
};

/** Efectos al golpear cuerpo a cuerpo. @type {Record<string, (w: Entity, t: Entity) => void>} */
const ON_HIT = {
  // Raiden: descarga eléctrica extra.
  "waifus:raiden": raidenHit,
  // Furina: Espina de Espíritu.
  "waifus:furina": furinaHit,
  // Mavuika: llamas del espadón y Voluntad de Combate.
  "waifus:mavuika": mavHit,
  // Arlecchino: roba vida, absorbe la deuda y llamas carmesí con Lazo.
  "waifus:arlecchino": arleHit,
  // Hu Tao: en Paramita, fuego y Flor de Sangre; con poca vida, más fuego.
  "waifus:hu_tao": huTaoHit,
  // Power: roba vida, martillazo cada 3er golpe, frenesí.
  "waifus:power": powerHit,
  // Zero Two: debilita; en Modo Franxx ondas de lanza; en Oni roba vida.
  "waifus:zero_two": ztHit,
};

// ---------------------------------------------------------------------------
// Bucle principal
// ---------------------------------------------------------------------------

/** @param {import("@minecraft/server").Entity} w @param {number} t */
const reported = new Set();
/** Escribe en el registro de contenido cada error distinto una sola vez (antes se callaban). */
function reportError(w, err) {
  if (!w.isValid) return; // se descargó a mitad del tick: normal
  const msg = String(err && err.stack ? err.stack : err);
  const key = w.typeId + msg.split("\n")[0];
  if (reported.has(key)) return;
  reported.add(key);
  console.warn(`[Waifus] Error en ${w.typeId}: ${msg}`);
}

function tickWaifu(w, t) {
  const state = getState(w);
  const busy = (busyUntil.get(w.id) ?? 0) > t;
  if (state !== ST_IDLE && !busy) w.setProperty(STATE, ST_IDLE);

  // Se regenera si lleva 10 s sin recibir daño.
  if (t - (lastHurt.get(w.id) ?? -10000) > 200 && t % 20 < 5) heal(w, 2);

  // Campamento (dormir, sentarse junto a la carpa) y hambre, una vez por segundo.
  if (t % 20 < 5) {
    if (!sleepHeld.has(w.id) && w.getDynamicProperty("waifus:dormidaai") === true) sleepAI(w, false); // se recargó dormida
    if (!heldMoms.has(w.id) && w.getDynamicProperty("waifus:pausada") === true) {
      w.setDynamicProperty("waifus:pausada", undefined);
      w.triggerEvent("waifus:reanudar");
    }
    if (!bedTick(w, t)) campTick(w, t);
    hungerTick(w, t);
    witherShorten(w);
    affectionTick(w, t);
    jealousyTick(w, t);
  }
  if (getState(w) === ST_SLEEP) {
    // Dormida no gira para mirarte ni se desliza: se queda donde se acostó.
    if (!sleepPose.has(w.id)) sleepPose.set(w.id, { loc: { ...w.location }, rot: w.getRotation() });
    return;
  }
  sleepPose.delete(w.id);

  // Fin del Modo Franxx (o quedó activo de una sesión anterior).
  if (w.getProperty(BUFF) === true && (buffUntil.get(w.id) ?? 0) <= t) w.setProperty(BUFF, false);

  const passive = PASSIVES[w.typeId];
  if (passive) passive(w);

  if (busy || w.getProperty(SITTING) === true) return;
  const ability = ABILITIES[w.typeId];
  const tgt = findTarget(w);
  if (tgt && tgt.typeId === WITHER) witherReach(w, tgt);
  if (tgt && RANGED_W.has(w.typeId) && isBoss(tgt)) bossShot(w, tgt);
  if (ability) ability(w, tgt);
}

system.runInterval(() => {
  const t = now();
  for (const id of ["overworld", "nether", "the_end"]) {
    const dim = world.getDimension(id);
    for (const w of dim.getEntities({ families: ["waifu"] })) {
      if (!WAIFUS[w.typeId]) continue;
      try {
        tickWaifu(w, t);
      } catch (err) {
        reportError(w, err);
      }
    }
    for (const s of dim.getEntities({ families: ["waifu_summon"] })) {
      try {
        tickSummon(s, t);
      } catch {
        // ignorar
      }
    }
  }
  if (t % 100 < 5) {
    try {
      cleanupSummons();
    } catch {
      // ignorar
    }
  }
}, 5);

// ---------------------------------------------------------------------------
// Eventos
// ---------------------------------------------------------------------------
/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Entity | undefined} enemy */
function markEnemy(w, enemy) {
  if (!enemy || !enemy.isValid || WAIFUS[enemy.typeId]) return;
  if (enemy.typeId === "minecraft:player" && isTamed(w)) return;
  if (enemy.hasComponent("minecraft:is_tamed")) return;
  combatTarget.set(w.id, { entity: enemy, tick: now() });
}

world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource, damage }) => {
  const attacker = damageSource.damagingEntity;

  // Si alguien le pega a un jugador, las waifus domadas cercanas lo marcan como enemigo.
  if (hurtEntity.typeId === "minecraft:player") {
    furinaFanfareGain(hurtEntity, 3);
    if (!attacker || attacker.typeId === "minecraft:player" || WAIFUS[attacker.typeId]) return;
    for (const w of hurtEntity.dimension.getEntities({ location: hurtEntity.location, maxDistance: 16, families: ["waifu"] })) {
      if (isTamed(w)) markEnemy(w, attacker);
    }
    return;
  }

  if (!WAIFUS[hurtEntity.typeId]) return;
  if (isTamed(hurtEntity)) furinaFanfareGain(hurtEntity, 3);
  if (hurtEntity.typeId === "waifus:power") powerThorns(hurtEntity, attacker);
  lastHurt.set(hurtEntity.id, now());
  campWake(hurtEntity);
  if (isTamed(hurtEntity)) {
    const guard = affGuard(hurtEntity);
    if (guard > 0) heal(hurtEntity, damage * guard);
  }
  markEnemy(hurtEntity, attacker);
  if (getState(hurtEntity) === ST_PET) {
    hurtEntity.setProperty(STATE, ST_IDLE);
    busyUntil.set(hurtEntity.id, 0);
  }
});

// Efectos de cada waifu al golpear (Raiden, Arlecchino, Hu Tao, Power, Zero Two).
world.afterEvents.entityHitEntity.subscribe(({ damagingEntity, hitEntity }) => {
  if (damagingEntity.typeId === "minecraft:player") {
    // El jugador con un arma waifu en la mano también saca sus efectos.
    const held = damagingEntity.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand);
    const fx = held && WEAPON_FX[held.typeId];
    if (fx && hitEntity.isValid) {
      particle(damagingEntity.dimension, "waifu:" + fx.cast, front(damagingEntity, 0.8));
      fxHit(damagingEntity, chest(hitEntity), fx);
    }
    if (raidenEye.size) raidenEyeStrike(hitEntity);
    colWake(damagingEntity, hitEntity);
    monaOnHit(damagingEntity, hitEntity);
    ztDarling(damagingEntity, hitEntity);
    mavGainNear(damagingEntity, 4);
    return;
  }
  if (raidenEye.size && (WAIFUS[damagingEntity.typeId] || damagingEntity.typeId === CLONE)) raidenEyeStrike(hitEntity);
  if (WAIFUS[damagingEntity.typeId]) {
    colWake(damagingEntity, hitEntity);
    monaOnHit(damagingEntity, hitEntity);
  }
  if (FX[damagingEntity.typeId] && hitEntity.isValid) fxHit(damagingEntity, chest(hitEntity));
  if (!WAIFUS[damagingEntity.typeId]) return;
  markEnemy(damagingEntity, hitEntity);
  const onHit = ON_HIT[damagingEntity.typeId];
  if (onHit && hitEntity.isValid) onHit(damagingEntity, hitEntity);
});

// Si destruyen la ilusión de Mona antes de tiempo, estalla igual.
world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
  const killer = damageSource.damagingEntity;
  try {
    huTaoFuneral(deadEntity, killer);
  } catch {
    // ya no se puede leer su posición
  }
  if (killer && killer.isValid && WAIFUS[killer.typeId] && deadEntity.typeId !== "minecraft:player") gainAff(killer, 2);
  if (killer && killer.isValid && killer.typeId === "waifus:power") {
    try {
      powerDrink(killer, chest(deadEntity));
    } catch {
      // ya no se puede leer su posición
    }
  }
  if (deadEntity.typeId !== DECOY) return;
  try {
    decoyBurst(deadEntity);
  } catch {
    // ya no se puede leer su posición
  }
});

world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
  if (eventId !== "waifus:on_tame") return;
  const cfg = WAIFUS[entity.typeId];
  if (!cfg) return;
  announce(entity, `§d♥ ¡${cfg.name} ahora es tu compañera! ♥`);
  particle(entity.dimension, "minecraft:heart_particle", { x: entity.location.x, y: entity.location.y + 2, z: entity.location.z });
});

// Interacción con una waifu domada:
//   agachado        -> sentarse / levantarse
//   con su comida   -> comer y curarse
//   cualquier otra  -> mimos en el cabello
world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
  const w = ev.target;
  const cfg = WAIFUS[w.typeId];
  if (!cfg || !w.hasComponent("minecraft:is_tamed")) return;
  const itemId = ev.itemStack?.typeId;
  if (itemId === "minecraft:name_tag") return; // dejar que le pongan nombre
  ev.cancel = true;
  const player = ev.player;
  const sneaking = player.isSneaking;
  system.run(() => {
    if (w.isValid && w.getDynamicProperty(OWNER_PROP) === undefined && !ownerIdOf(w)) w.setDynamicProperty(OWNER_PROP, player.id);
  });
  system.run(() => onTamedInteract(player, w, cfg, itemId, sneaking));
});

/** @param {import("@minecraft/server").Player} player */
function consumeHeld(player) {
  if (String(player.getGameMode()).toLowerCase() === "creative") return;
  const container = player.getComponent("minecraft:inventory")?.container;
  if (!container) return;
  const slot = player.selectedSlotIndex;
  const item = container.getItem(slot);
  if (!item) return;
  if (item.amount > 1) {
    item.amount -= 1;
    container.setItem(slot, item);
  } else {
    container.setItem(slot, undefined);
  }
}

/** @param {import("@minecraft/server").Entity} w @param {number} times */
function hearts(w, times) {
  for (let i = 0; i < times; i++) {
    system.runTimeout(() => {
      if (!w.isValid) return;
      const l = w.location;
      particle(w.dimension, "minecraft:heart_particle", {
        x: l.x + (Math.random() - 0.5) * 0.6,
        y: l.y + 2.1 + Math.random() * 0.3,
        z: l.z + (Math.random() - 0.5) * 0.6,
      });
    }, i * 12);
  }
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** @param {import("@minecraft/server").Player} player @param {import("@minecraft/server").Entity} w @param {{name:string,color:string,food:string,petLines:string[],tiredLines?:string[]}} cfg @param {string | undefined} itemId @param {boolean} sneaking */
function onTamedInteract(player, w, cfg, itemId, sneaking) {
  if (!w.isValid || !player.isValid) return;
  if (!sneaking && ringInteract(player, w, cfg, itemId)) return;
  if (!sneaking && rodInteract(player, w, cfg, itemId)) return;
  if (campInteract(player, w, cfg, itemId, sneaking)) return;

  if (sneaking) {
    const sitting = w.getProperty(SITTING) === true;
    w.triggerEvent(sitting ? "waifus:stand" : "waifus:sit");
    player.onScreenDisplay.setActionBar(sitting ? `${cfg.color}${cfg.name} §fse levanta.` : `${cfg.color}${cfg.name} §fse sienta y te espera.`);
    return;
  }

  if (itemId === cfg.food) {
    heal(w, 40);
    consumeHeld(player);
    gainAff(w, 5);
    hearts(w, 2);

    // Poción de Maná: Megumin se levanta al instante y recupera parte de su maná.
    if (itemId === "waifu:pocion_mana") {
      player.getComponent("minecraft:inventory")?.container?.addItem(new ItemStack("minecraft:glass_bottle", 1));
      sound(w.dimension, "random.drink", w.location, 1, 1.1);
      if (getState(w) === ST_TIRED) {
        w.setProperty(STATE, ST_IDLE);
        busyUntil.set(w.id, 0);
        w.removeEffect("slowness");
        cooldowns.set(w.id + "boom", Math.min(cooldowns.get(w.id + "boom") ?? 0, now() + 600));
        ring(w.dimension, w.location, 1, "minecraft:basic_flame_particle", 14);
        player.onScreenDisplay.setActionBar("§cMegumin: §f¡Maná recargado! ¡Mi próxima EXPLOSIÓN llegará antes!");
        return;
      }
    } else {
      sound(w.dimension, "random.eat", w.location, 1, 1.2);
    }
    player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f¡Gracias! Me siento mucho mejor.`);
    return;
  }

  const state = getState(w);
  if (state === ST_CAST) return;

  // Voltea a ver al jugador.
  const dx = player.location.x - w.location.x;
  const dz = player.location.z - w.location.z;
  w.setRotation({ x: 0, y: (Math.atan2(-dx, dz) * 180) / Math.PI });

  hearts(w, 4);
  sound(w.dimension, "mob.cat.purr", w.location, 1, 1.3);
  heal(w, 4);

  if (state === ST_TIRED && cfg.tiredLines) {
    player.onScreenDisplay.setActionBar(`${cfg.color}♥ ${cfg.name}: §f${pick(cfg.tiredLines)}`);
    return;
  }

  petWithAffection(player, w, cfg);
}

// ---------------------------------------------------------------------------
// CAMPAMENTO: dormir, carpa, parrilla, hambre y platillo favorito
// ---------------------------------------------------------------------------
const ST_SLEEP = 4;
const CAMP_PROP = "waifus:campsit"; // sentada o dormida por el campamento (no por el jugador)
const TENTS_PROP = "waifus:carpas";

const DISH_NAMES = {
  "waifu:carne_asada": "carne asada",
  "waifu:pollo_asado": "pollo asado",
  "waifu:pescado_asado": "pescado asado",
  "waifu:papas_asadas": "papas asadas",
  "waifu:hamburguesa": "una hamburguesa",
  "waifu:brocheta": "una brocheta",
};

/** @type {Record<string, { fav: string, hungry: string, sleep: string[], camp: string[] }>} */
const CAMP = {
  "waifus:megumin": { fav: "hamburguesa", hungry: "¡Lanzar explosiones da mucha hambre! ¿Me haces una hamburguesa?", sleep: ["...¡EXPLOSIÓN!... mmh... zzz", "...Chomusuke... no te comas mi cena..."], camp: ["¿Alguien quiere ver una explosión pequeñita? ...¿no?", "Esta carpa resistiría mi explosión... creo."] },
  "waifus:raiden": { fav: "brocheta", hungry: "La eternidad no se sostiene con el estómago vacío. Una brocheta, por favor.", sleep: ["...dangos... ¿dónde los dejé?... zzz", "...la eternidad... es cómoda... zzz"], camp: ["Acampar... una experiencia momentánea, pero agradable.", "Este fuego es cálido. Me gusta."] },
  "waifus:furina": { fav: "pollo_asado", hungry: "¡La estrella del escenario exige un banquete! Empecemos por pollo asado.", sleep: ["...¡aplaudan!... más fuerte... zzz", "...no estoy llorando... es el agua... zzz"], camp: ["¡Esta fogata sería un gran escenario para mi obra!", "¿Alguien trajo pastel? ...¿no? Qué decepción."] },
  "waifus:zero_two": { fav: "hamburguesa", hungry: "Darling~ tengo hambre. ¿Me haces una hamburguesa? Con miel, si puedes.", sleep: ["...darling... no te vayas... zzz", "...volar... juntos... zzz"], camp: ["¿Sabes qué brilla más que las estrellas? Tú, darling.", "Me gusta esto... sin batallas, solo nosotros."] },
  "waifus:rias": { fav: "pollo_asado", hungry: "Una líder también necesita comer. ¿Me preparas pollo asado?", sleep: ["...mi nobleza... a salvo... zzz", "...ajedrez... jaque... zzz"], camp: ["Una noche tranquila con mi nobleza. Perfecto.", "Si tienes frío, puedes acercarte más~"] },
  "waifus:kurumi": { fav: "papas_asadas", hungry: "Ara ara~ mi tiempo me pide algo de comer. Unas papas asadas, por favor.", sleep: ["...kihihi... tu tiempo... es mío... zzz", "...doce... balas... zzz"], camp: ["Ufufu~ ¿una historia de terror junto al fuego?", "Qué noche tan bonita... para devorar malvaviscos."] },
  "waifus:power": { fav: "carne_asada", hungry: "¡HUMANO! ¡Power tiene hambre! ¡Tráeme carne asada, ya!", sleep: ["...Miau... gatito... zzz", "...soy la más fuerte... zzz"], camp: ["¡Esta carpa ahora es de Power!", "¡Nada de verduras! ¡Solo carne!"] },
  "waifus:hu_tao": { fav: "brocheta", hungry: "¡Comer bien alarga la vida! Malo para el negocio... ¡pero dame una brocheta!", sleep: ["...¡descuento!... dos por uno... zzz", "...Boo Tao... no asustes a nadie... zzz"], camp: ["¿Quieren escuchar un poema? ¡Uno de fantasmas!", "¡Esta fogata es perfecta para historias de miedo!"] },
  "waifus:yae_miko": { fav: "pescado_asado", hungry: "Fufu~ una sacerdotisa también tiene antojos. Pescado asado, por favor.", sleep: ["...tofu frito... más... zzz", "...novelas... ligeras... zzz"], camp: ["¿Les leo una de mis novelas? Tiene un final... interesante.", "Dormir en una carpa. Qué experiencia tan humana."] },
  "waifus:mavuika": { fav: "carne_asada", hungry: "¡Después de una buena pelea toca carne asada! ¡Prende esa parrilla!", sleep: ["...Natlan... arde... zzz", "...¡más rápido!... la moto... zzz"], camp: ["El fuego del campamento me recuerda a casa.", "Mañana hacemos una carrera. ¡Prepárate!"] },
  "waifus:arlecchino": { fav: "brocheta", hungry: "Los niños de la Casa comen a sus horas. Yo también. Una brocheta.", sleep: ["...niños... a dormir... zzz", "...la deuda... ya está pagada... zzz"], camp: ["Una fogata. Hace mucho que no me sentaba junto a una.", "Todos ustedes, a dormir temprano."] },
  "waifus:ganyu": { fav: "papas_asadas", hungry: "Ehm... perdón por molestar... ¿podrías hacer unas papas asadas? Sin carne, por favor.", sleep: ["...cinco minutos más... el informe... zzz", "...flores Qingxin... zzz"], camp: ["Qué tranquilo... casi como en las montañas.", "No me molestaría quedarme aquí... trabajando menos."] },
  "waifus:columbina": { fav: "papas_asadas", hungry: "Mi canción necesita fuerzas... ¿me preparas unas papas asadas?", sleep: ["...la la la... zzz", "...palomitas... vuelen... zzz"], camp: ["¿Les canto una canción de cuna?", "La luna se ve hermosa desde aquí."] },
  "waifus:mona": { fav: "hamburguesa", hungry: "Las estrellas dicen que tú me vas a invitar una hamburguesa. Es el destino.", sleep: ["...mi Mora... ¿dónde está?... zzz", "...el destino... dice... zzz"], camp: ["Esa constelación de ahí es la mía. Bonita, ¿verdad?", "No es por el dinero... pero, ¿la comida es gratis?"] },
  "waifus:citlali": { fav: "pollo_asado", hungry: "Itzpapa y yo tenemos hambre. ¡Pollo asado para la abuela!", sleep: ["...un nivel más... zzz", "...Itzpapa... guarda la partida... zzz"], camp: ["¿Quién quiere jugar algo mientras tanto?", "Esta carpa es mejor que mi cueva... casi."] },
  "waifus:mualani": { fav: "pescado_asado", hungry: "¡Surfear abre el apetito! ¿Me haces pescado asado?", sleep: ["...olas... grandes... zzz", "...Sharky... no muerdas... zzz"], camp: ["¡Mañana vamos todos a la playa!", "A este campamento le faltan olas."] },
  "waifus:sandrone": { fav: "brocheta", hungry: "Reabastecimiento requerido. Una brocheta servirá.", sleep: ["...cuerda... al máximo... zzz", "...Alfa... en espera... zzz"], camp: ["Mis autómatas no duermen. Yo... un poco.", "Análisis del campamento: aceptable."] },
  "waifus:varesa": { fav: "carne_asada", hungry: "¡Ya me dio hambre otra vez! ¡Carne asada, por favor, mucha!", sleep: ["...fruta... más fruta... zzz", "...¡KABLAM!... zzz"], camp: ["¿Alguien más tiene hambre? ¡Yo siempre!", "¡Mañana entrenamos juntos!"] },
};
const SLEEPY_PET = ["Mmm... cinco minutos más...", "...zzz... qué rico... zzz", "*se acurruca y sonríe dormida*"];

const hungryAt = new Map(); // id -> tick en que le da hambre
const hungry = new Set();
const campSince = new Map(); // id -> tick en que empezó a ir a la carpa

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a));
const isNight = () => {
  const t = world.getTimeOfDay();
  return t >= 12500 && t <= 23400;
};

/** @param {import("@minecraft/server").Entity} w */
function ownerOf(w) {
  const p = ownerAny(w);
  if (!p || p.dimension.id !== w.dimension.id) return undefined;
  return p;
}

/** @param {import("@minecraft/server").Entity} w */
function inCombat(w) {
  const c = combatTarget.get(w.id);
  if (c && c.entity.isValid && now() - c.tick < 200) return true;
  return enemiesNear(w, w.location, 10, undefined).length > 0;
}

/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Vector3} at */
function faceTo(w, at) {
  const dx = at.x - w.location.x;
  const dz = at.z - w.location.z;
  w.setRotation({ x: 0, y: (Math.atan2(-dx, dz) * 180) / Math.PI });
}

// --- Registro de carpas ----------------------------------------------------
/** @returns {[string, number, number, number][]} */
function tents() {
  try {
    const v = world.getDynamicProperty(TENTS_PROP);
    return typeof v === "string" ? JSON.parse(v) : [];
  } catch {
    return [];
  }
}
function saveTents(list) {
  world.setDynamicProperty(TENTS_PROP, JSON.stringify(list.slice(-64)));
}
/** @param {import("@minecraft/server").Block} b */
function addTent(b) {
  const list = tents().filter((t) => !(t[0] === b.dimension.id && t[1] === b.x && t[2] === b.y && t[3] === b.z));
  list.push([b.dimension.id, b.x, b.y, b.z]);
  saveTents(list);
}
/** @param {import("@minecraft/server").Dimension} dim @param {import("@minecraft/server").Vector3} loc */
function removeTent(dim, loc) {
  saveTents(tents().filter((t) => !(t[0] === dim.id && t[1] === loc.x && t[2] === loc.y && t[3] === loc.z)));
}
/** Carpa más cercana a menos de `range` bloques. @param {import("@minecraft/server").Entity} e */
function nearestTent(e, range) {
  let best;
  let bestD = range;
  for (const t of tents()) {
    if (t[0] !== e.dimension.id) continue;
    const c = { x: t[1] + 0.5, y: t[2], z: t[3] + 0.5 };
    const d = dist(c, e.location);
    if (d > bestD) continue;
    try {
      const b = e.dimension.getBlock({ x: t[1], y: t[2], z: t[3] });
      if (b && b.typeId !== "waifus:carpa") {
        removeTent(e.dimension, { x: t[1], y: t[2], z: t[3] });
        continue;
      }
    } catch {
      // chunk sin cargar: se queda en la lista
    }
    best = c;
    bestD = d;
  }
  return best;
}

// --- Dormir y sentarse en el campamento --------------------------------------
/** Suelta a la waifu del campamento: se levanta y vuelve a seguirte. @param {import("@minecraft/server").Entity} w */
function campRelease(w, startled = false) {
  campSince.delete(w.id);
  try {
    w.triggerEvent("waifus:desacampar");
  } catch {
    // ignorar
  }
  if (w.getDynamicProperty(CAMP_PROP) !== true) return;
  w.setDynamicProperty(CAMP_PROP, false);
  const wasAsleep = getState(w) === ST_SLEEP;
  if (wasAsleep) {
    w.setProperty(STATE, ST_IDLE);
    busyUntil.set(w.id, 0);
  }
  w.triggerEvent("waifus:stand");
  const cfg = WAIFUS[w.typeId];
  if (wasAsleep && startled && cfg) {
    particle(w.dimension, "minecraft:villager_angry", { x: w.location.x, y: w.location.y + 2.1, z: w.location.z });
    announce(w, `${cfg.color}${cfg.name}: §f¡¿Eh?! ¡Ya desperté, ya voy!`);
  }
}

/** La despierta si la atacan. @param {import("@minecraft/server").Entity} w */
function campWake(w) {
  if (w.getDynamicProperty(CAMP_PROP) === true) campRelease(w, true);
}

const sleepUntil = new Map(); // id -> sigue dormida hasta este tick (unos segundos después de que despiertes)
const ownerRest = new Map(); // jugador -> { x, y, z, since }: desde cuándo está quieto
const sleepPose = new Map(); // waifu -> { loc, rot } donde se acostó
const restSleep = new Set(); // waifus que se durmieron a tu lado (siguen dormidas aunque te muevas un poco)

/** Ticks que el dueño lleva sin moverse (más de 0.7 bloques). @param {import("@minecraft/server").Player} owner @param {number} t */
function ownerStillFor(owner, t) {
  const r = ownerRest.get(owner.id);
  const l = owner.location;
  if (!r || Math.hypot(l.x - r.x, l.y - r.y, l.z - r.z) > 0.7) {
    ownerRest.set(owner.id, { x: l.x, y: l.y, z: l.z, since: t });
    return 0;
  }
  return t - r.since;
}

/** Peligro real para dormir: pelea reciente o un monstruo a menos de 6 bloques. @param {import("@minecraft/server").Entity} w */
function campDanger(w) {
  const c = combatTarget.get(w.id);
  if (c && c.entity.isValid && now() - c.tick < 200) return true;
  return enemiesNear(w, w.location, 6, undefined).length > 0;
}

/** Un segundo de sueño: Zzz, se cura, habla dormida. @param {import("@minecraft/server").Entity} w @param {number} t @param {import("@minecraft/server").Player} owner */
function sleepTick(w, t, owner) {
  const cfg = WAIFUS[w.typeId];
  const camp = CAMP[w.typeId];
  if (getState(w) !== ST_SLEEP) {
    w.setProperty(STATE, ST_SLEEP);
    if (cfg && dist(owner.location, w.location) < 24) owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §fse quedó dormida... §7Zzz`);
  }
  busyUntil.set(w.id, t + 45);
  heal(w, 4);
  if (t % 1200 < 20) gainAff(w, 2);
  particle(w.dimension, "waifu:zzz", { x: w.location.x, y: w.location.y + 0.9, z: w.location.z });
  if (camp && cfg && Math.random() < 1 / 15 && dist(owner.location, w.location) < 16) {
    owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §7(dormida): §f${pick(camp.sleep)}`);
  }
}

/** Despierta tranquila (amaneció). @param {import("@minecraft/server").Entity} w */
function wakeUp(w) {
  if (getState(w) !== ST_SLEEP) return;
  w.setProperty(STATE, ST_IDLE);
  busyUntil.set(w.id, 0);
  const cfg = WAIFUS[w.typeId];
  if (cfg) announce(w, isNight() ? `${cfg.color}${cfg.name}: §f*bosteza* ...¿ya nos vamos? Voy, voy.` : `${cfg.color}${cfg.name}: §f¡Buenos días! *se estira* ¿Qué hacemos hoy?`);
}

/** Lugar libre junto a la carpa (cada waifu tiene su lado). @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Vector3} tent */
function seatNearTent(w, tent) {
  let h = 0;
  for (const ch of w.id) h = (h * 31 + ch.charCodeAt(0)) % 360;
  for (let k = 0; k < 6; k++) {
    const a = ((h + k * 60) * Math.PI) / 180;
    const spot = { x: tent.x + Math.cos(a) * 2.6, y: tent.y, z: tent.z + Math.sin(a) * 2.6 };
    try {
      const b = w.dimension.getBlock(spot);
      const up = b?.above();
      const below = b?.below();
      if (b?.isAir && up?.isAir && below && !below.isAir && !below.isLiquid) return spot;
    } catch {
      // chunk sin cargar
    }
  }
  return undefined;
}

/** @param {import("@minecraft/server").Entity} w @param {number} t */
function campTick(w, t) {
  if (!isTamed(w)) return;
  if (fishActive.has(w.id) || seated.has(w.id)) return; // pescando o a la mesa: eso decide si está sentada
  const campSat = w.getDynamicProperty(CAMP_PROP) === true;
  const manualSit = w.getProperty(SITTING) === true && !campSat; // la sentaste tú
  const owner = ownerOf(w);
  if (!owner || campDanger(w)) {
    sleepUntil.delete(w.id);
    if (manualSit) {
      if (getState(w) === ST_SLEEP) {
        w.setProperty(STATE, ST_IDLE);
        busyUntil.set(w.id, 0);
      }
    } else campRelease(w, true);
    return;
  }

  const ownerAsleep = owner.isSleeping && dist(owner.location, w.location) < 32;
  if (ownerAsleep) sleepUntil.set(w.id, t + 600); // al amanecer sigue dormida 30 s (para que la veas)
  const lingering = (sleepUntil.get(w.id) ?? 0) > t;
  const tent = nearestTent(owner, 12);
  const atTent = tent && dist(w.location, tent) < 24;
  // De noche: si la sentaste, o si te quedas quieto 6 s cerca de ella, se acuesta a dormir.
  const night = isNight();
  const near = dist(owner.location, w.location);
  const stayAsleep = restSleep.has(w.id) && getState(w) === ST_SLEEP && near < 10;
  const nightRest = night && (manualSit || stayAsleep || (ownerStillFor(owner, t) >= 120 && near < 12));
  if (nightRest && !manualSit) restSleep.add(w.id);
  else if (!nightRest) restSleep.delete(w.id);
  const want = ownerAsleep || lingering || nightRest || (atTent && night) ? "sleep" : atTent ? "sit" : "none";

  // Sentada por ti: duerme donde está y despierta sin levantarse.
  if (manualSit) {
    if (want === "sleep") sleepTick(w, t, owner);
    else wakeUp(w);
    return;
  }

  if (want === "none") {
    wakeUp(w);
    campRelease(w);
    return;
  }

  // Va a la carpa (si tú estás dormido, se duerme donde esté).
  if (!campSat && tent && !ownerAsleep && !lingering && dist(w.location, tent) > 3.5) {
    if (!campSince.has(w.id)) {
      campSince.set(w.id, t);
      w.triggerEvent("waifus:acampar");
    }
    if (t - (campSince.get(w.id) ?? t) < 160) return;
    // No llegó caminando en 8 s: aparece junto a la carpa.
    const spot = seatNearTent(w, tent);
    if (spot) {
      particle(w.dimension, "minecraft:heart_particle", { x: w.location.x, y: w.location.y + 1.5, z: w.location.z });
      w.teleport(spot, { facingLocation: tent });
      particle(w.dimension, "minecraft:heart_particle", { x: spot.x, y: spot.y + 1.5, z: spot.z });
    }
  }

  if (!campSat) {
    w.triggerEvent("waifus:desacampar");
    w.triggerEvent("waifus:sit");
    w.setDynamicProperty(CAMP_PROP, true);
    campSince.delete(w.id);
    if (tent) faceTo(w, tent);
  }

  if (want === "sleep") {
    sleepTick(w, t, owner);
    return;
  }

  wakeUp(w);
  const cfg = WAIFUS[w.typeId];
  const camp = CAMP[w.typeId];
  if (t % 1200 < 20) gainAff(w, 1);
  // Platica con las demás junto al fuego.
  if (camp && cfg && Math.random() < 1 / 40 && dist(owner.location, w.location) < 16) {
    owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${pick(camp.camp)}`);
  }
}

// --- Hambre --------------------------------------------------------------------
/** @param {import("@minecraft/server").Entity} w @param {number} t */
function hungerTick(w, t) {
  if (!isTamed(w)) return;
  const camp = CAMP[w.typeId];
  const cfg = WAIFUS[w.typeId];
  if (!camp || !cfg) return;
  if (!hungryAt.has(w.id)) hungryAt.set(w.id, t + rnd(6000, 12000));

  if (hungry.has(w.id)) {
    if (getState(w) !== ST_SLEEP && t % 60 < 20) {
      particle(w.dimension, `waifu:antojo_${camp.fav}`, { x: w.location.x, y: w.location.y + 2.35, z: w.location.z });
    }
    return;
  }
  if (t < (hungryAt.get(w.id) ?? 0) || getState(w) === ST_SLEEP || inCombat(w)) return;
  const owner = ownerOf(w);
  if (!owner || dist(owner.location, w.location) > 16) return;
  hungry.add(w.id);
  sound(w.dimension, "random.burp", w.location, 0.6, 1.4);
  owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${camp.hungry}`);
}

/** @param {import("@minecraft/server").Player} player @param {import("@minecraft/server").Entity} w @param {{name:string,color:string}} cfg @param {string} itemId */
function feedDish(player, w, cfg, itemId) {
  const camp = CAMP[w.typeId];
  if (!hungry.has(w.id)) {
    player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f¡Estoy llena! Guárdalo para cuando tenga hambre.`);
    return;
  }
  consumeHeld(player);
  hungry.delete(w.id);
  hungryAt.set(w.id, now() + rnd(9000, 15000));
  sound(w.dimension, "random.eat", w.location, 1, 1.1);
  heal(w, 40);
  const fav = camp && itemId === `waifu:${camp.fav}`;
  gainAff(w, fav ? 40 : 15);
  if (fav) {
    hearts(w, 6);
    w.addEffect("strength", 6000, { amplifier: 1, showParticles: false });
    w.addEffect("regeneration", 6000, { amplifier: 1, showParticles: false });
    w.addEffect("resistance", 6000, { amplifier: 0, showParticles: false });
    w.addEffect("absorption", 6000, { amplifier: 1, showParticles: false });
    player.onScreenDisplay.setActionBar(`${cfg.color}♥ ${cfg.name}: §f¡¡MI FAVORITO!! ¡Gracias, gracias! §a(Fuerza II, Regeneración II, Resistencia y corazones extra por 5 min)`);
  } else {
    hearts(w, 3);
    w.addEffect("strength", 3600, { amplifier: 0, showParticles: false });
    w.addEffect("regeneration", 3600, { amplifier: 0, showParticles: false });
    player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f¡Qué rico! Gracias~ §a(Fuerza y Regeneración por 3 min)`);
  }
}

/**
 * Interacciones del campamento. Devuelve true si ya se encargó.
 * @param {import("@minecraft/server").Player} player @param {import("@minecraft/server").Entity} w
 * @param {{name:string,color:string,petLines:string[]}} cfg @param {string | undefined} itemId @param {boolean} sneaking
 */
function campInteract(player, w, cfg, itemId, sneaking) {
  const asleep = getState(w) === ST_SLEEP;
  const campSat = w.getDynamicProperty(CAMP_PROP) === true;
  if (sneaking && campSat) {
    // Agachado: se queda sentada aquí (ya no es cosa del campamento). Si dormía, despierta.
    if (asleep) {
      w.setProperty(STATE, ST_IDLE);
      busyUntil.set(w.id, 0);
    }
    w.setDynamicProperty(CAMP_PROP, false);
    player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §fse queda sentada aquí y te espera.`);
    return true;
  }
  if (itemId && DISH_NAMES[itemId]) {
    if (asleep) {
      player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §7está dormida... §fdale de comer cuando despierte.`);
      return true;
    }
    feedDish(player, w, cfg, itemId);
    return true;
  }
  if (asleep && !sneaking) {
    // Mimos mientras duerme.
    hearts(w, 3);
    sound(w.dimension, "mob.cat.purr", w.location, 0.7, 1.1);
    heal(w, 4);
    const camp = CAMP[w.typeId];
    player.onScreenDisplay.setActionBar(`${cfg.color}♥ ${cfg.name} §7(dormida): §f${pick(Math.random() < 0.5 || !camp ? SLEEPY_PET : camp.sleep)}`);
    return true;
  }
  return false;
}

// --- Parrilla ------------------------------------------------------------------
/** Crudo -> número de comida en la parrilla. */
const RAW_FOOD = {
  "minecraft:beef": 1, "minecraft:porkchop": 1, "minecraft:mutton": 1,
  "minecraft:chicken": 2, "minecraft:rabbit": 2,
  "minecraft:cod": 3, "minecraft:salmon": 3,
  "minecraft:potato": 4,
};
const COOKED_FOOD = ["", "waifu:carne_asada", "waifu:pollo_asado", "waifu:pescado_asado", "waifu:papas_asadas"];
const GRILL_STEPS = 5;

/** @param {import("@minecraft/server").Block} block */
function grillState(block) {
  const s = block.permutation.getAllStates();
  return { comida: Number(s["waifus:comida"] ?? 0), listo: s["waifus:listo"] === true, progreso: Number(s["waifus:progreso"] ?? 0) };
}
/** @param {import("@minecraft/server").Block} block */
function setGrill(block, comida, listo, progreso) {
  /** @type {any} */
  const perm = block.permutation;
  block.setPermutation(perm.withState("waifus:comida", comida).withState("waifus:listo", listo).withState("waifus:progreso", progreso));
}

/** @param {import("@minecraft/server").Block} block @param {import("@minecraft/server").Player} player */
function grillInteract(block, player) {
  const g = grillState(block);
  const top = { x: block.x + 0.5, y: block.y + 0.95, z: block.z + 0.5 };
  if (g.listo && g.comida > 0) {
    const stack = new ItemStack(COOKED_FOOD[g.comida], 1);
    const left = player.getComponent("minecraft:inventory")?.container?.addItem(stack);
    if (left) block.dimension.spawnItem(left, top);
    setGrill(block, 0, false, 0);
    sound(block.dimension, "random.pop", top, 1, 1);
    player.onScreenDisplay.setActionBar(`§6¡Listo! §fSacaste ${DISH_NAMES[COOKED_FOOD[g.comida]]}.`);
    return;
  }
  if (g.comida > 0) {
    const bar = "§6" + "■".repeat(g.progreso) + "§7" + "□".repeat(GRILL_STEPS - g.progreso);
    player.onScreenDisplay.setActionBar(`§6Asándose... ${bar}`);
    return;
  }
  const held = player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand);
  const food = held ? RAW_FOOD[held.typeId] : undefined;
  if (!food) {
    player.onScreenDisplay.setActionBar("§6Parrilla: §fpon carne, pollo, conejo, pescado o una papa cruda.");
    return;
  }
  consumeHeld(player);
  setGrill(block, food, false, 0);
  sound(block.dimension, "fire.ignite", top, 1, 1);
  particle(block.dimension, "minecraft:basic_flame_particle", top);
  player.onScreenDisplay.setActionBar("§6¡A la parrilla! §fEn unos 10 segundos estará listo.");
}

/** @param {import("@minecraft/server").Block} block */
function grillTick(block) {
  const g = grillState(block);
  const dim = block.dimension;
  const top = { x: block.x + 0.5, y: block.y + 0.9, z: block.z + 0.5 };
  particle(dim, "minecraft:basic_flame_particle", { x: top.x + (Math.random() - 0.5) * 0.5, y: top.y - 0.15, z: top.z + (Math.random() - 0.5) * 0.3 });
  if (g.comida === 0) return;
  particle(dim, "minecraft:campfire_smoke_particle", { x: top.x, y: top.y + 0.2, z: top.z });
  if (g.listo) return;
  sound(dim, "block.campfire.crackle", top, 0.8, 1.3);
  if (g.progreso + 1 >= GRILL_STEPS) {
    setGrill(block, g.comida, true, GRILL_STEPS);
    sound(dim, "random.orb", top, 1, 1.2);
    for (const p of dim.getPlayers({ location: top, maxDistance: 8 })) {
      p.onScreenDisplay.setActionBar(`§6¡${DISH_NAMES[COOKED_FOOD[g.comida]]} está listo! §fSácalo de la parrilla.`);
    }
  } else {
    setGrill(block, g.comida, false, g.progreso + 1);
  }
}

system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
  blockComponentRegistry.registerCustomComponent("waifus:carpa", {
    onPlace: ({ block }) => addTent(block),
    onPlayerBreak: ({ block, dimension }) => removeTent(dimension, block.location),
    onPlayerInteract: ({ block, player }) => {
      if (!player) return;
      addTent(block);
      const c = { x: block.x + 0.5, y: block.y, z: block.z + 0.5 };
      const names = block.dimension
        .getEntities({ location: c, maxDistance: 8, families: ["waifu"] })
        .filter((w) => WAIFUS[w.typeId] && w.getDynamicProperty(CAMP_PROP) === true)
        .map((w) => WAIFUS[w.typeId].name);
      player.onScreenDisplay.setActionBar(
        names.length ? `§c⛺ Campamento: §f${names.join(", ")}` : "§c⛺ Campamento: §fquédate cerca y tus waifus vendrán a descansar aquí.",
      );
    },
  });
  blockComponentRegistry.registerCustomComponent("waifus:parrilla", {
    onPlayerInteract: ({ block, player }) => {
      if (player) grillInteract(block, player);
    },
    onTick: ({ block }) => grillTick(block),
  });
});

// ---------------------------------------------------------------------------
// AFECTO: corazones, 5 niveles, abrazos, regalos y Anillo de Compromiso
// ---------------------------------------------------------------------------
const AFF_PROP = "waifus:afecto";
const RING_PROP = "waifus:anillo";
const RING_ITEM = "waifu:anillo_compromiso";
const AFF_LEVELS = [0, 100, 300, 600, 1000];
const AFF_NAMES = ["Conocidas", "Amigas", "Cercanas", "Inseparables", "Almas gemelas"];
const AFF_UNLOCK = [
  "",
  "más fuerza (+5% de daño)",
  "abrazos al hacerle mimos y recibe 10% menos daño",
  "te trae regalos de vez en cuando",
  "¡ya puede recibir tu Anillo de Compromiso! 💍",
];
const SKILL_HUG = 7;

/** Regalos de Nv4: además de su objeto para domar. @type {Record<string, string[]>} */
const GIFTS = {
  "waifus:megumin": ["minecraft:blaze_powder", "minecraft:cobblestone", "minecraft:tnt"],
  "waifus:raiden": ["minecraft:amethyst_shard", "minecraft:sweet_berries"],
  "waifus:furina": ["minecraft:cake", "minecraft:prismarine_shard"],
  "waifus:zero_two": ["minecraft:honey_bottle", "minecraft:pink_dye"],
  "waifus:rias": ["minecraft:red_dye", "minecraft:ender_pearl"],
  "waifus:kurumi": ["minecraft:clock", "minecraft:arrow"],
  "waifus:power": ["minecraft:beef", "minecraft:bone"],
  "waifus:hu_tao": ["minecraft:poppy", "minecraft:soul_lantern"],
  "waifus:yae_miko": ["minecraft:pink_petals", "minecraft:book"],
  "waifus:mavuika": ["minecraft:blaze_rod", "minecraft:magma_cream"],
  "waifus:arlecchino": ["minecraft:red_dye", "minecraft:iron_ingot"],
  "waifus:ganyu": ["minecraft:blue_ice", "minecraft:lily_of_the_valley"],
  "waifus:columbina": ["minecraft:feather", "minecraft:music_disc_13"],
  "waifus:mona": ["minecraft:lapis_lazuli", "minecraft:glowstone_dust"],
  "waifus:citlali": ["minecraft:obsidian", "minecraft:snowball"],
  "waifus:mualani": ["minecraft:cod", "minecraft:nautilus_shell"],
  "waifus:sandrone": ["minecraft:redstone", "minecraft:iron_nugget"],
  "waifus:varesa": ["minecraft:melon_slice", "minecraft:apple"],
};

/** Lo que dice al recibir el anillo. @type {Record<string, string>} */
const RING_LINES = {
  "waifus:megumin": "¿U-un anillo? ¡Mi corazón explotó más fuerte que cualquier EXPLOSIÓN!",
  "waifus:raiden": "La eternidad... ahora tiene tu nombre. Acepto.",
  "waifus:furina": "¡Este es el mejor final que cualquier obra podría tener! ...No estoy llorando.",
  "waifus:zero_two": "Darling... por fin. Volemos juntos, para siempre.",
  "waifus:rias": "Ahora eres mío, y yo soy tuya. Ese es el trato de un demonio.",
  "waifus:kurumi": "Ara ara~ todo mi tiempo, desde hoy, es tuyo.",
  "waifus:power": "¡¿Para Power?! ¡Es lo más brillante que tengo! ¡No se lo enseñes a nadie!",
  "waifus:hu_tao": "¡Un anillo! Prometo que tu funeral será dentro de muuuchos años.",
  "waifus:yae_miko": "Fufu~ me atrapaste, pequeño zorrito. Esta vez no es un truco.",
  "waifus:mavuika": "Mi llama arde por ti. ¡Vamos a vivir a toda velocidad!",
  "waifus:arlecchino": "No soy buena con estas cosas... pero sí. Desde hoy eres mi familia.",
  "waifus:ganyu": "Y-yo... ¡sí! Aunque pasen mil años, me quedaré contigo.",
  "waifus:columbina": "Te cantaré cada noche... para siempre.",
  "waifus:mona": "Las estrellas lo dijeron hace mucho: tú y yo. Nunca fallan.",
  "waifus:citlali": "Itzpapa, guarda la partida: este es el mejor final.",
  "waifus:mualani": "¡Wuuu! ¡La ola más grande de mi vida! ¡Sí, sí, sí!",
  "waifus:sandrone": "Análisis completo: felicidad al 100%. Acepto.",
  "waifus:varesa": "¡KABLAM! ¡Mi corazón dio el salto más alto de todos!",
};

/** @param {import("@minecraft/server").Entity} w */
function affPoints(w) {
  const v = w.getDynamicProperty(AFF_PROP);
  return typeof v === "number" ? v : 0;
}
/** Nivel de 1 a 5. @param {import("@minecraft/server").Entity} w */
function affLevel(w) {
  const p = affPoints(w);
  let lvl = 1;
  for (let i = 0; i < AFF_LEVELS.length; i++) if (p >= AFF_LEVELS[i]) lvl = i + 1;
  return lvl;
}
/** @param {import("@minecraft/server").Entity} w */
const hasRing = (w) => w.getDynamicProperty(RING_PROP) === true;

/** Barrita de corazones para la barra de acción. @param {import("@minecraft/server").Entity} w */
function affBar(w) {
  const lvl = affLevel(w);
  const p = affPoints(w);
  const hearts = "§d" + "❤".repeat(lvl) + "§8" + "❤".repeat(5 - lvl);
  const next = lvl < 5 ? ` §7(${p}/${AFF_LEVELS[lvl]})` : "";
  return `${hearts} §dNv${lvl} ${AFF_NAMES[lvl - 1]}${hasRing(w) ? " §e💍" : ""}${next}`;
}

/** Multiplicador de daño de sus habilidades. @param {import("@minecraft/server").Entity} w */
function affDamage(w) {
  if (!WAIFUS[w.typeId] || !isTamed(w)) return 1;
  return 1 + 0.05 * (affLevel(w) - 1) + (hasRing(w) ? 0.1 : 0) + friendBonus(w) + ((rageUntil.get(w.id) ?? 0) > now() ? 0.3 : 0);
}
/** Parte del daño recibido que se le devuelve como vida. @param {import("@minecraft/server").Entity} w */
function affGuard(w) {
  const lvl = affLevel(w);
  return (lvl >= 3 ? 0.05 * (lvl - 1) : 0) + (hasRing(w) ? 0.05 : 0);
}

/** Suma afecto y celebra si sube de nivel. @param {import("@minecraft/server").Entity} w @param {number} amount */
function gainAff(w, amount) {
  if (!w.isValid || !isTamed(w) || !WAIFUS[w.typeId]) return;
  const before = affLevel(w);
  w.setDynamicProperty(AFF_PROP, Math.max(0, Math.min(AFF_LEVELS[4] + 500, affPoints(w) + amount)));
  const after = affLevel(w);
  if (after > before) affLevelUp(w, after);
}

/** @param {import("@minecraft/server").Entity} w @param {number} lvl */
function affLevelUp(w, lvl) {
  const cfg = WAIFUS[w.typeId];
  const l = w.location;
  hearts(w, 8);
  sound(w.dimension, "random.levelup", l, 1, 1.4);
  for (let i = 0; i < 3; i++) later(w, i * 6, () => particle(w.dimension, "minecraft:totem_particle", { x: l.x, y: l.y + 1.2, z: l.z }));
  announce(w, `§d💕 ¡${cfg.name} subió a Nv${lvl}: ${AFF_NAMES[lvl - 1]}! §fDesbloqueó: ${AFF_UNLOCK[lvl - 1]}`);
}

/** Mimos con afecto (y abrazo desde Nv3). @param {import("@minecraft/server").Player} player @param {import("@minecraft/server").Entity} w @param {{name:string,color:string,petLines:string[]}} cfg */
function petWithAffection(player, w, cfg) {
  if (makeUp(player, w, cfg)) return;
  const lvl = affLevel(w);
  const hug = lvl >= 3 && Math.random() < 0.5;
  setState(w, ST_PET, hug ? 70 : 60);
  try {
    w.setProperty("waifus:skill", hug ? SKILL_HUG : 0);
  } catch {
    // ignorar
  }
  w.addEffect("slowness", hug ? 70 : 60, { amplifier: 10, showParticles: false });
  if (cdReady(w, "aff_pet")) {
    setCd(w, "aff_pet", 200);
    gainAff(w, 6);
  }
  const line = hug ? "*te abraza fuerte* ...quédate así un ratito." : pick(cfg.petLines);
  if (hug) hearts(w, 3);
  player.onScreenDisplay.setActionBar(`${cfg.color}♥ ${cfg.name}: §f${line}\n${affBar(w)}`);
  jealousyOnPet(player, w);
}

/** El Anillo de Compromiso. Devuelve true si se encargó. @param {import("@minecraft/server").Player} player @param {import("@minecraft/server").Entity} w @param {{name:string,color:string}} cfg @param {string | undefined} itemId */
function ringInteract(player, w, cfg, itemId) {
  if (itemId !== RING_ITEM) return false;
  if (hasRing(w)) {
    player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f¡Ya llevo tu anillo! No pienso quitármelo nunca. §e💍`);
    return true;
  }
  const lvl = affLevel(w);
  if (lvl < 5) {
    player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f¿E-eh? ¡Todavía es muy pronto! §7(necesita Nv5, ahora ${affBar(w)}§7)`);
    return true;
  }
  consumeHeld(player);
  w.setDynamicProperty(RING_PROP, true);
  const l = w.location;
  hearts(w, 12);
  sound(w.dimension, "random.levelup", l, 1, 1);
  later(w, 10, () => sound(w.dimension, "random.levelup", l, 1, 1.5));
  for (let i = 0; i < 6; i++) later(w, i * 5, () => ring(w.dimension, w.location, 1 + i * 0.3, "minecraft:totem_particle", 12));
  setState(w, ST_PET, 80);
  try {
    w.setProperty("waifus:skill", SKILL_HUG);
  } catch {
    // ignorar
  }
  announce(w, `§e💍 ${cfg.color}${cfg.name}: §f${RING_LINES[w.typeId] ?? "¡Sí, acepto!"}`);
  return true;
}

/** Regalos (Nv4+), aura del anillo y afecto por estar juntas. @param {import("@minecraft/server").Entity} w @param {number} t */
function affectionTick(w, t) {
  if (!isTamed(w)) return;
  const owner = ownerOf(w);
  if (!owner) return;
  const near = dist(owner.location, w.location) < 12;

  // Pasar tiempo juntas: +1 por minuto cerca de ti.
  if (near && t % 1200 < 20) gainAff(w, 1);

  // Anillo: corazones dorados en combate y se cura un poco más.
  if (hasRing(w)) {
    if (t % 40 < 20 && inCombat(w)) particle(w.dimension, "minecraft:totem_particle", { x: w.location.x, y: w.location.y + 1, z: w.location.z });
    heal(w, 1);
  }

  // Regalos: desde Nv4, cada 10-15 minutos cuando está tranquila a tu lado.
  if (affLevel(w) < 4 || !near || inCombat(w) || getState(w) === ST_SLEEP) return;
  if (!cooldowns.has(w.id + "gift")) setCd(w, "gift", rnd(12000, 18000));
  if (!cdReady(w, "gift")) return;
  setCd(w, "gift", rnd(12000, 18000));
  const cfg = WAIFUS[w.typeId];
  const options = [...(GIFTS[w.typeId] ?? []), cfg.food];
  const itemId = pick(options);
  try {
    w.dimension.spawnItem(new ItemStack(itemId, 1), { x: owner.location.x, y: owner.location.y + 0.5, z: owner.location.z });
  } catch {
    return;
  }
  faceTo(w, owner.location);
  hearts(w, 3);
  sound(w.dimension, "random.pop", owner.location, 1, 1.3);
  owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f¡Toma, te traje algo! Lo encontré pensando en ti~ §d🎁`);
}

// Prueba: /scriptevent waifus:afecto <puntos>  -> pone ese afecto a tus waifus domadas cercanas.
system.afterEvents.scriptEventReceive.subscribe(({ id, message, sourceEntity }) => {
  if (id !== "waifus:afecto" || !sourceEntity) return;
  const pts = Math.max(0, Number(message) || 0);
  for (const w of sourceEntity.dimension.getEntities({ location: sourceEntity.location, maxDistance: 16, families: ["waifu"] })) {
    if (!WAIFUS[w.typeId] || !isTamed(w)) continue;
    const before = affLevel(w);
    w.setDynamicProperty(AFF_PROP, pts);
    if (affLevel(w) > before) affLevelUp(w, affLevel(w));
  }
});

// ---------------------------------------------------------------------------
// CELOS Y AMIGAS: si consientes mucho a una, las demás se ponen celosas (sin castigo);
// las parejas de amigas no se celan y pegan más fuerte juntas.
// ---------------------------------------------------------------------------
const SKILL_JEALOUS = 6;
const JEALOUS_AT = 3; // mimos a otras seguidos para ponerse celosa
const JEALOUS_TIME = 2400; // 2 minutos

/** Parejas de amigas. @type {Record<string, string>} */
const FRIENDS = {};
for (const [a, b] of [
  ["raiden", "yae_miko"], ["megumin", "rias"], ["zero_two", "power"], ["furina", "columbina"], ["mona", "kurumi"],
  ["hu_tao", "ganyu"], ["mavuika", "varesa"], ["mualani", "citlali"], ["arlecchino", "sandrone"],
]) {
  FRIENDS[`waifus:${a}`] = `waifus:${b}`;
  FRIENDS[`waifus:${b}`] = `waifus:${a}`;
}

/** @type {Record<string, string>} */
const JEALOUS_LINES = {
  "waifus:megumin": "¡Oye! ¿Y a mí qué? ¡Yo soy la que lanza las explosiones aquí!",
  "waifus:raiden": "...Hmph. No es que me importe. Para nada.",
  "waifus:furina": "¡¿Disculpa?! ¡La estrella del escenario soy YO!",
  "waifus:zero_two": "Darling... ¿por qué la acaricias a ella y no a mí?",
  "waifus:rias": "Ara... parece que olvidaste quién es tu ama.",
  "waifus:kurumi": "Ara ara~ ¿quieres que te detenga el tiempo para que solo me mires a mí?",
  "waifus:power": "¡¿QUÉ?! ¡Power es la mejor! ¡Acaríciame a mí, humano!",
  "waifus:hu_tao": "¡Hey, hey! ¡Yo también quiero! ¡Te hago descuento!",
  "waifus:yae_miko": "Fufu~ qué interesante... lo voy a recordar.",
  "waifus:mavuika": "¡Eh! ¿Y yo qué? ¡Yo también peleé duro!",
  "waifus:arlecchino": "...Tienes una forma curiosa de repartir tu atención.",
  "waifus:ganyu": "Ehm... ¿y-y yo? No, nada... olvídalo...",
  "waifus:columbina": "...también quisiera un poco de eso...",
  "waifus:mona": "Las estrellas no predijeron esto. ¡Qué injusto!",
  "waifus:citlali": "¡Oye! ¡La abuela también quiere mimos!",
  "waifus:mualani": "¡Ehh! ¡Yo también, yo también!",
  "waifus:sandrone": "Detecto una distribución injusta de mimos.",
  "waifus:varesa": "¡Oye! ¡Yo también me porté bien!",
};
const MAKEUP_LINES = [
  "Hmph... bueno, te perdono. ¡Pero no lo vuelvas a hacer!",
  "...Está bien. Ya no estoy celosa. ¡Un poquito nada más!",
  "¡Por fin te acordaste de mí! Así me gusta~",
];

/** @type {Map<string, { n: number, tick: number, jealous: boolean }>} */
const jealousy = new Map();
const friendNear = new Map(); // id -> tick en que vio cerca a su amiga

/** Si su amiga está cerca peleando contigo: +10% de daño. @param {import("@minecraft/server").Entity} w */
function friendBonus(w) {
  return now() - (friendNear.get(w.id) ?? -1000) < 60 ? 0.1 : 0;
}

/** @param {import("@minecraft/server").Entity} w */
function isJealous(w) {
  const j = jealousy.get(w.id);
  return !!j && j.jealous && now() - j.tick < JEALOUS_TIME;
}

/**
 * Antes de los mimos: si estaba celosa, se reconcilia. Devuelve true si ya se encargó.
 * @param {import("@minecraft/server").Player} player @param {import("@minecraft/server").Entity} w @param {{name:string,color:string}} cfg
 */
function makeUp(player, w, cfg) {
  const was = isJealous(w);
  jealousy.delete(w.id);
  if (!was) return false;
  setState(w, ST_PET, 60);
  try {
    w.setProperty("waifus:skill", 0);
  } catch {
    // ignorar
  }
  w.addEffect("slowness", 60, { amplifier: 10, showParticles: false });
  hearts(w, 5);
  sound(w.dimension, "mob.cat.purr", w.location, 1, 1.3);
  gainAff(w, 10);
  player.onScreenDisplay.setActionBar(`${cfg.color}♥ ${cfg.name}: §f${pick(MAKEUP_LINES)} §d(+10 afecto)\n${affBar(w)}`);
  return true;
}

/** Después de los mimos: las demás que lo vieron pueden ponerse celosas. @param {import("@minecraft/server").Player} player @param {import("@minecraft/server").Entity} petted */
function jealousyOnPet(player, petted) {
  const friend = FRIENDS[petted.typeId];
  for (const o of petted.dimension.getEntities({ location: petted.location, maxDistance: 10, families: ["waifu"] })) {
    if (o.id === petted.id || !WAIFUS[o.typeId] || !isTamed(o) || o.typeId === friend) continue;
    if (ownerOf(o)?.id !== player.id) continue;
    const st = getState(o);
    if (st === ST_SLEEP || st === ST_CAST || st === ST_TIRED) continue;
    const prev = jealousy.get(o.id);
    const n = (prev && now() - prev.tick < JEALOUS_TIME ? prev.n : 0) + 1;
    const jealous = n >= JEALOUS_AT;
    jealousy.set(o.id, { n, tick: now(), jealous });
    if (n !== JEALOUS_AT) continue;

    // ¡Celosa!: brazos cruzados, te mira feo y te reclama.
    const cfg = WAIFUS[o.typeId];
    if (o.getProperty(SITTING) !== true) {
      setState(o, ST_PET, 80);
      try {
        o.setProperty("waifus:skill", SKILL_JEALOUS);
      } catch {
        // ignorar
      }
      o.addEffect("slowness", 80, { amplifier: 10, showParticles: false });
    }
    faceTo(o, player.location);
    for (let k = 0; k < 3; k++) later(o, k * 8, () => particle(o.dimension, "minecraft:villager_angry", { x: o.location.x, y: o.location.y + 2.1, z: o.location.z }));
    sound(o.dimension, "mob.villager.no", o.location, 0.8, 1.6);
    system.runTimeout(() => {
      if (player.isValid) player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${JEALOUS_LINES[o.typeId] ?? "¡Oye! ¿Y yo qué?"} §c(celosa) §7— hazle mimos para contentarla`);
    }, 30);
  }
}

/** Cada segundo: amigas cerca y caritas enojadas de las celosas. @param {import("@minecraft/server").Entity} w @param {number} t */
function jealousyTick(w, t) {
  if (!isTamed(w)) return;
  const j = jealousy.get(w.id);
  if (j && now() - j.tick >= JEALOUS_TIME) jealousy.delete(w.id);
  if (isJealous(w) && t % 200 < 20 && getState(w) !== ST_SLEEP) {
    particle(w.dimension, "minecraft:villager_angry", { x: w.location.x, y: w.location.y + 2.1, z: w.location.z });
  }
  const friend = FRIENDS[w.typeId];
  if (!friend) return;
  const pal = w.dimension.getEntities({ location: w.location, maxDistance: 12, type: friend }).find((e) => isTamed(e));
  if (!pal) return;
  friendNear.set(w.id, t);
  // Peleando juntas: chispitas de amistad.
  if (t % 100 < 20 && inCombat(w)) particle(w.dimension, "minecraft:villager_happy", { x: w.location.x, y: w.location.y + 2.2, z: w.location.z });
}

// Diagnóstico: /scriptevent waifus:debug  -> estado de las waifus a 24 bloques (en el chat y en el registro).
system.afterEvents.scriptEventReceive.subscribe(({ id, sourceEntity }) => {
  if (id !== "waifus:debug" || !sourceEntity) return;
  const lines = [`§e[Waifus] noche=${isNight()} hora=${world.getTimeOfDay()} carpas=${tents().length}`];
  for (const w of sourceEntity.dimension.getEntities({ location: sourceEntity.location, maxDistance: 24, families: ["waifu"] })) {
    if (!WAIFUS[w.typeId]) continue;
    let info;
    try {
      const owner = ownerOf(w);
      const t = findTarget(w);
      info = [
        `estado=${getState(w)}`,
        `sentada=${w.getProperty(SITTING)}`,
        `campamento=${w.getDynamicProperty(CAMP_PROP) === true}`,
        `buff=${w.getProperty(BUFF)}`,
        `dueño=${owner ? owner.name : "no"}`,
        `dueñoDuerme=${owner ? owner.isSleeping : "-"}`,
        `peligro=${campDanger(w)}`,
        `objetivo=${t ? t.typeId : "ninguno"}`,
        `ocupada=${(busyUntil.get(w.id) ?? 0) > now()}`,
        `afecto=${affPoints(w)}`,
      ].join(" ");
    } catch (err) {
      info = `ERROR ${err}`;
    }
    lines.push(`§d${WAIFUS[w.typeId].name}§f ${info}`);
  }
  for (const l of lines) {
    console.warn(l.replace(/§./g, ""));
    if (sourceEntity.typeId === "minecraft:player") /** @type {any} */ (sourceEntity).sendMessage(l);
  }
});


// Dormidas: sin IA (no te siguen ni caminan) y quietas en su lugar.
const sleepHeld = new Set(); // dormidas a las que se les apagó la IA
/** Apaga la IA al dormirse; al despertar le devuelve la que le toca (sentada, pausada por el script o normal). */
function sleepAI(w, on) {
  try {
    if (on) {
      w.triggerEvent("waifus:dormir_si");
      w.setDynamicProperty("waifus:dormidaai", true);
      return;
    }
    w.triggerEvent("waifus:dormir_no");
    w.setDynamicProperty("waifus:dormidaai", undefined);
    if (w.getProperty(SITTING) === true) w.triggerEvent("waifus:sentada_ai");
    else if (heldMoms.has(w.id)) w.triggerEvent("waifus:pausar");
    else w.triggerEvent("waifus:reanudar");
  } catch {
    // ignorar
  }
}
system.runInterval(() => {
  for (const id of sleepHeld) {
    if (sleepPose.has(id)) continue;
    sleepHeld.delete(id);
    const w = world.getEntity(id);
    if (w && w.isValid) sleepAI(w, false);
  }
  for (const [id, pose] of sleepPose) {
    const w = world.getEntity(id);
    if (!w || !w.isValid || getState(w) !== ST_SLEEP) {
      sleepPose.delete(id);
      continue;
    }
    try {
      if (!sleepHeld.has(id)) {
        sleepAI(w, true);
        sleepHeld.add(id);
      }
      setRun(w, false);
      w.clearVelocity();
      const l = w.location;
      if (Math.abs(l.x - pose.loc.x) > 0.08 || Math.abs(l.z - pose.loc.z) > 0.08 || Math.abs(l.y - pose.loc.y) > 0.4) w.teleport(pose.loc, { rotation: pose.rot });
      else if (Math.abs(w.getRotation().y - pose.rot.y) > 0.5) w.setRotation(pose.rot);
    } catch {
      // se descargó
    }
  }
}, 1);

// ---------------------------------------------------------------------------
// PESCA JUNTOS
//   1. Dale una caña de pescar a tu waifu (clic con la caña en la mano). Se la queda.
//   2. Lanza tu caña al agua: las que tienen caña y están cerca se sientan a pescar contigo.
//   3. Compiten entre ellas (llevan la cuenta), se pican y a veces se persiguen de broma.
//   Prueba: /function waifu_ataques/probar_pesca   y   /scriptevent waifus:pescar
// ---------------------------------------------------------------------------
const ROD_PROP = "waifus:cana"; // tiene caña de pescar
const FISH_PROP = "waifus:pescando"; // está sentada pescando (para levantarla si se recargó el mundo)
const FISH_RANGE = 18; // distancia máxima entre el anzuelo y la waifu para unirse
/** Arma de cada una, para devolvérsela al terminar de pescar. @type {Record<string, string>} */
const WEAPON_OF = {
  "waifus:arlecchino": "waifu:guadana_carmesi",
  "waifus:citlali": "waifu:catalizador_estelar",
  "waifus:columbina": "waifu:catalizador_lunar",
  "waifus:furina": "waifu:espada_fontaine",
  "waifus:ganyu": "waifu:arco_escarcha",
  "waifus:hu_tao": "waifu:baculo_homa",
  "waifus:kurumi": "waifu:pistola_zafkiel",
  "waifus:mavuika": "waifu:espadon_solar",
  "waifus:megumin": "waifu:baston_archimaga",
  "waifus:mona": "waifu:orbe_astrologico",
  "waifus:mualani": "waifu:catalizador_tiburon",
  "waifus:power": "waifu:martillo_sangre",
  "waifus:raiden": "waifu:espada_musou",
  "waifus:rias": "waifu:orbe_destruccion",
  "waifus:sandrone": "waifu:llave_cuerda",
  "waifus:varesa": "waifu:guanteletes_relampago",
  "waifus:yae_miko": "waifu:libro_kagura",
  "waifus:zero_two": "waifu:lanza_strelizia",
};
/** @type {[string, number][]} */
const FISH_LOOT = [
  ["minecraft:cod", 40],
  ["minecraft:salmon", 28],
  ["minecraft:tropical_fish", 10],
  ["minecraft:pufferfish", 8],
];
const FISH_TREASURE = ["minecraft:nautilus_shell", "minecraft:name_tag", "minecraft:saddle", "minecraft:emerald", "minecraft:experience_bottle"];
const FISH_NAMES = {
  "minecraft:cod": "un bacalao",
  "minecraft:salmon": "un salmón",
  "minecraft:tropical_fish": "un pez tropical",
  "minecraft:pufferfish": "un pez globo",
  "minecraft:nautilus_shell": "una concha de nautilo ✨",
  "minecraft:name_tag": "una etiqueta ✨",
  "minecraft:saddle": "una montura ✨",
  "minecraft:emerald": "una esmeralda ✨",
  "minecraft:experience_bottle": "una botella de experiencia ✨",
};
/** Lo que dice cada una al sacar algo. @type {Record<string, string[]>} */
const FISH_LINES = {
  "waifus:megumin": ["¡Pesqué! ...¿Y si explotamos el lago para sacar más? No, ¿verdad?", "¡Mira, mira! ¡Cena para esta noche!"],
  "waifus:raiden": ["Paciencia... hasta la eternidad espera su pesca.", "Un pez. Lo guardaré para ti."],
  "waifus:furina": ["¡Y el público enloquece! ¡La gran pescadora de Fontaine!", "¡Acto único: el pez que salta del agua!"],
  "waifus:zero_two": ["Darling, ¡mira lo que atrapé! ¿Me das un beso de premio?", "Hehe, pesco mejor que tú, Darling."],
  "waifus:rias": ["Un demonio también tiene paciencia... y buena puntería.", "Para ti, mi querido. Con cariño."],
  "waifus:kurumi": ["Ara ara~ el tiempo vuela cuando pescamos juntos.", "Este pez es todo tuyo, cariño."],
  "waifus:power": ["¡¡POR FIN!! ¡Soy la mejor pescadora del mundo, jajaja!", "¡Mío! ...bueno, tuyo. ¡Pero lo pesqué yo!"],
  "waifus:hu_tao": ["¡Hehe! Un pez para el almuerzo de la funeraria.", "¡Atrapado! ...¿Quieres un poema sobre él?"],
  "waifus:yae_miko": ["Fufu~ hasta los peces caen en mis trucos.", "Un regalito del lago, pequeño zorrito."],
  "waifus:mavuika": ["¡A toda velocidad! ¡Pesca de campeona!", "¡Mi flama no espanta a los peces, mira!"],
  "waifus:arlecchino": ["Es... agradable. Esto de pasar tiempo sin pelear.", "Toma. No lo hice por ti. ...Sí lo hice por ti."],
  "waifus:ganyu": ["¡Ay! Un pez... ¡es para ti!", "Qué tranquila está el agua... me gusta pescar contigo."],
  "waifus:columbina": ["El lago canta bajito... y trae un pez.", "Shh... escucha el agua. Mira lo que trajo."],
  "waifus:mona": ["Las estrellas lo predijeron: ¡este pez era para ti!", "La astrología nunca falla. ¡Pez a la vista!"],
  "waifus:citlali": ["Itzpapa dice que este pez es de buena suerte.", "Hmm... ¿esto se puede cocinar a la brasa?"],
  "waifus:mualani": ["¡El mar me adora! ¡Mira qué pescado!", "¡Wuuu! ¡Pesco más rápido que un tiburón!"],
  "waifus:sandrone": ["Análisis: captura exitosa. Eficiencia aceptable.", "Mis autómatas no pescan así. Yo sí."],
  "waifus:varesa": ["¡KABLAM! ¡Salto de pez perfecto!", "¡Eso es! ¡Un pez para el campeón!"],
};
/** Picardía entre ellas mientras pescan. {a} habla, {b} es la rival, {n} lo que lleva {a}. */
const RIVAL_LINES = [
  "¡Llevo {n}! ¿Y tú, {b}? 😏",
  "{b}, me estás espantando los peces con tu cara.",
  "Apuesto a que saco el más grande, {b}.",
  "¡Shh, {b}! Los peces te oyen.",
  "{b}, ¿eso es una caña o un palito? Jajaja.",
  "Hoy te gano, {b}. Y mañana también.",
  "¡Ni lo sueñes, {b}! Este lago es MÍO.",
  "{b}, pescas como si el agua te debiera dinero.",
];
const RIVAL_CATCH = ["¡Toma esa, {b}! ¡Voy ganando!", "¿Lo viste, {b}? Así se pesca.", "¡Ja! {b}, aprende de una profesional."];
const FIGHT_START = ["¡¡Ese pez era MÍO, {b}!!", "¡{b}, me lanzaste agua! ¡Ven acá!", "¡Me robaste el lugar, {b}! ¡Ahora verás!"];
const FIGHT_RUN = ["¡Atrápame si puedes! 😜", "¡Jajaja, nunca me alcanzarás!", "¡Aaah! ¡Era broma, era broma!"];
const FIGHT_END = ["*Se cansan y vuelven a pescar como si nada pasó*", "*Jadean... y se sientan otra vez, mirándose feo*", "*Hacen las paces... por ahora*"];

const fishNext = new Map(); // waifu -> tick de su próxima captura
const fishActive = new Map(); // waifu -> id del jugador con el que pesca
const fishSeat = new Map(); // waifu -> { loc } donde se sentó
const fishScore = new Map(); // waifu -> capturas de esta sesión
const fishHookSince = new Map(); // jugador -> tick desde que su anzuelo está en el agua
const fishBanter = new Map(); // jugador -> tick de la próxima picardía
const fishFightAt = new Map(); // jugador -> tick a partir del cual puede haber otra pelea
const fighting = new Set(); // waifus persiguiéndose

const fmt = (s, a, b, n) => s.replaceAll("{a}", a).replaceAll("{b}", b).replaceAll("{n}", String(n));
const hasRod = (w) => w.getDynamicProperty(ROD_PROP) === true;

/** @param {import("@minecraft/server").Entity} w @param {string} item */
function holdItem(w, item) {
  try {
    w.runCommand(`replaceitem entity @s slot.weapon.mainhand 0 ${item}`);
  } catch {
    // ignorar
  }
}

/** Dar la caña: clic con una caña de pescar en la mano. */
function rodInteract(player, w, cfg, itemId) {
  if (itemId !== "minecraft:fishing_rod") return false;
  if (hasRod(w)) {
    player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §fYa tengo mi caña~ ¡Lánzala al agua y vamos a pescar! §b🎣`);
    return true;
  }
  consumeHeld(player);
  w.setDynamicProperty(ROD_PROP, true);
  hearts(w, 3);
  gainAff(w, 3);
  sound(w.dimension, "random.pop", w.location, 1, 1.2);
  player.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f¡Una caña para mí! Cuando pesques, me siento contigo... ¡y te gano! §b🎣`);
  return true;
}

function fishWait(w) {
  const lvl = affLevel(w);
  let ticks = rnd(700, 1100) * (1 - 0.08 * (lvl - 1));
  if (hasRing(w)) ticks *= 0.9;
  if (w.typeId === "waifus:mualani") ticks *= 0.6; // la surfista del mar
  return Math.round(ticks);
}

function fishRoll(w) {
  const lvl = affLevel(w);
  if (Math.random() < 0.06 + 0.01 * (lvl - 1)) return pick(FISH_TREASURE);
  let r = Math.random() * FISH_LOOT.reduce((s, x) => s + x[1], 0);
  for (const [id, wt] of FISH_LOOT) {
    r -= wt;
    if (r <= 0) return id;
  }
  return FISH_LOOT[0][0];
}

/** Las que pescan con este jugador (entidades válidas). @param {string} pid */
function fishersOf(pid) {
  const list = [];
  for (const [wid, owner] of fishActive) {
    if (owner !== pid) continue;
    const w = world.getEntity(wid);
    if (w && w.isValid) list.push(w);
  }
  return list;
}

/** Se sienta a pescar. @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Player} p @param {import("@minecraft/server").Entity} hook @param {number} t */
function fishStart(w, p, hook, t) {
  fishActive.set(w.id, p.id);
  fishNext.set(w.id, t + fishWait(w));
  fishScore.set(w.id, 0);
  campRelease(w);
  w.triggerEvent("waifus:sit");
  w.setDynamicProperty(FISH_PROP, true);
  holdItem(w, "fishing_rod");
  faceTo(w, hook.location);
  fishSeat.set(w.id, { ...w.location });
  gainAff(w, 1);
  const cfg = WAIFUS[w.typeId];
  p.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §fse sienta a pescar contigo. §b🎣`);
}

/** Se levanta y vuelve a tomar su arma. @param {import("@minecraft/server").Entity} w */
function fishStop(w) {
  fishActive.delete(w.id);
  fishNext.delete(w.id);
  fishSeat.delete(w.id);
  fighting.delete(w.id);
  if (!w.isValid) return;
  w.setDynamicProperty(FISH_PROP, false);
  if (w.getProperty(SITTING) === true) w.triggerEvent("waifus:stand");
  holdItem(w, WEAPON_OF[w.typeId] ?? "air");
}

/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Player} owner @param {import("@minecraft/server").Entity} hook */
function fishCatch(w, owner, hook) {
  const cfg = WAIFUS[w.typeId];
  const id = fishRoll(w);
  const treasure = FISH_TREASURE.includes(id);
  const count = w.typeId === "waifus:mualani" && !treasure ? 2 : 1;
  const at = { x: hook.location.x, y: hook.location.y + 0.4, z: hook.location.z };
  splash(w.dimension, at);
  splash(w.dimension, { x: at.x + 0.3, y: at.y, z: at.z });
  sound(w.dimension, "random.splash", at, 1, 1.1);
  try {
    const item = w.dimension.spawnItem(new ItemStack(id, count), at);
    // El pez sale volando hacia ti.
    try {
      item.applyImpulse({ x: (owner.location.x - at.x) * 0.045, y: 0.5, z: (owner.location.z - at.z) * 0.045 });
    } catch {
      // sin impulso: cae junto al agua
    }
  } catch {
    return;
  }
  gainAff(w, 2);
  hearts(w, 2);
  if (treasure) sound(w.dimension, "random.levelup", at, 0.6, 1.6);
  const n = (fishScore.get(w.id) ?? 0) + count;
  fishScore.set(w.id, n);

  // Si hay rivales, presume (y a veces la que va perdiendo se enoja y la persigue).
  const rivals = fishersOf(owner.id).filter((r) => r.id !== w.id && !fighting.has(r.id));
  let line = pick(FISH_LINES[w.typeId] ?? ["¡Pesqué algo!"]);
  if (rivals.length > 0) {
    const rival = pick(rivals);
    const rcfg = WAIFUS[rival.typeId];
    if (Math.random() < 0.5) line = fmt(pick(RIVAL_CATCH), cfg.name, rcfg.name, n);
    const losing = (fishScore.get(rival.id) ?? 0) < n;
    if (losing && !fighting.has(w.id) && now() >= (fishFightAt.get(owner.id) ?? 0) && Math.random() < 0.3) {
      system.runTimeout(() => fishFight(rival, w, owner), 50);
    }
  }
  owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${line} §b🎣 ${count > 1 ? "2 × " : ""}${FISH_NAMES[id] ?? "algo"} §7(${n})`);
}

/** Pelea de broma: la que va perdiendo (a) persigue a la otra (b). Nadie sale herida. */
function fishFight(a, b, owner) {
  if (!a.isValid || !b.isValid || fighting.has(a.id) || fighting.has(b.id)) return;
  if (!fishActive.has(a.id) || !fishActive.has(b.id)) return;
  fishFightAt.set(owner.id, now() + rnd(900, 1600));
  const ca = WAIFUS[a.typeId];
  const cb = WAIFUS[b.typeId];
  const seatA = fishSeat.get(a.id) ?? { ...a.location };
  const seatB = fishSeat.get(b.id) ?? { ...b.location };
  fighting.add(a.id);
  fighting.add(b.id);
  const T = 140; // 7 segundos
  const until = now() + T + 10;
  for (const w of [a, b]) {
    busyUntil.set(w.id, until);
    w.triggerEvent("waifus:stand");
    holdItem(w, "air");
  }
  owner.onScreenDisplay.setActionBar(`${ca.color}${ca.name}: §f${fmt(pick(FIGHT_START), ca.name, cb.name, 0)}`);
  system.runTimeout(() => {
    if (owner.isValid) owner.onScreenDisplay.setActionBar(`${cb.color}${cb.name}: §f${pick(FIGHT_RUN)}`);
  }, 50);

  // Corren de ida y vuelta entre sus dos lugares; la que persigue va un poco atrás.
  const mid = { x: (seatA.x + seatB.x) / 2, y: Math.max(seatA.y, seatB.y), z: (seatA.z + seatB.z) / 2 };
  let dx = seatB.x - seatA.x;
  let dz = seatB.z - seatA.z;
  const len = Math.hypot(dx, dz) || 1;
  dx /= len;
  dz /= len;
  const half = Math.min(4, Math.max(2, len / 2 + 1));
  const at = (s) => ({ x: mid.x + dx * s, y: mid.y, z: mid.z + dz * s });
  let tick = 0;
  const run = system.runInterval(() => {
    tick++;
    const done = tick > T || !a.isValid || !b.isValid || !fishActive.has(a.id) || !fishActive.has(b.id);
    if (done) {
      system.clearRun(run);
      fishFightEnd(a, b, seatA, seatB, owner);
      return;
    }
    const phase = tick * 0.06;
    const sRun = Math.sin(phase) * half;
    const sChase = Math.sin(phase - 0.7) * half;
    const pB = at(sRun);
    const pA = at(sChase);
    const goingB = Math.cos(phase) >= 0 ? 1 : -1;
    const goingA = Math.cos(phase - 0.7) >= 0 ? 1 : -1;
    try {
      b.teleport(pB, { facingLocation: { x: pB.x + dx * goingB, y: pB.y + 1, z: pB.z + dz * goingB } });
      a.teleport(pA, { facingLocation: pB });
    } catch {
      // ignorar
    }
    if (tick % 10 === 0) {
      particle(a.dimension, "minecraft:villager_angry", { x: pA.x, y: pA.y + 2.2, z: pA.z });
      particle(b.dimension, "minecraft:basic_smoke_particle", { x: pB.x, y: pB.y + 0.2, z: pB.z });
    }
    if (tick % 30 === 0) sound(a.dimension, "random.pop", pA, 0.6, 0.7 + Math.random() * 0.6);
  }, 1);
}

function fishFightEnd(a, b, seatA, seatB, owner) {
  fighting.delete(a.id);
  fighting.delete(b.id);
  const hook = owner.isValid ? nearestHook(owner) : undefined;
  for (const [w, seat] of [
    [a, seatA],
    [b, seatB],
  ]) {
    if (!w.isValid) continue;
    busyUntil.set(w.id, 0);
    if (!fishActive.has(w.id)) {
      fishStop(w);
      continue;
    }
    try {
      w.teleport(seat, hook ? { facingLocation: hook.location } : undefined);
    } catch {
      // ignorar
    }
    w.triggerEvent("waifus:sit");
    holdItem(w, "fishing_rod");
  }
  if (owner.isValid && fishActive.has(a.id)) owner.onScreenDisplay.setActionBar(`§7${pick(FIGHT_END)}`);
}

/** El anzuelo más cercano al jugador (el juego no dice de quién es cada uno). */
function nearestHook(p) {
  let hook;
  let best = Infinity;
  for (const h of p.dimension.getEntities({ type: "minecraft:fishing_hook", location: p.location, maxDistance: 40 })) {
    const d = dist(h.location, p.location);
    if (d < best) {
      best = d;
      hook = h;
    }
  }
  return hook;
}

/** Fin de la sesión: todas se levantan y se anuncia a la ganadora. @param {import("@minecraft/server").Player} p */
function fishEnd(p) {
  const fishers = fishersOf(p.id);
  for (const [wid, pid] of fishActive) if (pid === p.id) fishActive.delete(wid);
  if (fishers.length === 0) return;
  let total = 0;
  let winner;
  let top = -1;
  let tie = false;
  for (const w of fishers) {
    const n = fishScore.get(w.id) ?? 0;
    total += n;
    if (n > top) {
      top = n;
      winner = w;
      tie = false;
    } else if (n === top) tie = true;
    fishScore.delete(w.id);
    fishStop(w);
  }
  if (total === 0) return;
  if (fishers.length > 1 && winner && !tie) {
    const cfg = WAIFUS[winner.typeId];
    p.onScreenDisplay.setActionBar(`§b🎣 Pesca juntos: ${total} capturas. §e🏆 ¡${cfg.color}${cfg.name}§e ganó con ${top}!`);
    hearts(winner, 4);
    sound(winner.dimension, "random.levelup", winner.location, 0.7, 1.4);
  } else {
    p.onScreenDisplay.setActionBar(`§b🎣 Pesca juntos: ${total} ${total === 1 ? "captura" : "capturas"}. ${tie && fishers.length > 1 ? "§e¡Empate!" : "¡Buen día en el agua!"}`);
  }
}

/** @param {import("@minecraft/server").Player} p @param {number} t */
function fishingForPlayer(p, t) {
  const hook = nearestHook(p);
  if (!hook) {
    fishHookSince.delete(p.id);
    fishEnd(p);
    return;
  }
  const since = fishHookSince.get(p.id) ?? t;
  fishHookSince.set(p.id, since);
  if (t - since < 60) return; // acaba de lanzarla: espera 3 s a que caiga

  const joined = new Set();
  for (const w of p.dimension.getEntities({ families: ["waifu"], location: hook.location, maxDistance: FISH_RANGE })) {
    if (!WAIFUS[w.typeId] || !isTamed(w) || ownerOf(w)?.id !== p.id || !hasRod(w)) continue;
    if (getState(w) === ST_SLEEP || inCombat(w) || campDanger(w)) continue;
    const active = fishActive.has(w.id);
    if (!active && w.getProperty(SITTING) === true && w.getDynamicProperty(FISH_PROP) !== true && w.getDynamicProperty(CAMP_PROP) !== true) continue; // la sentaste tú: te espera
    joined.add(w.id);
    if (!active) fishStart(w, p, hook, t);
    if (fighting.has(w.id)) continue;
    faceTo(w, hook.location);
    const left = (fishNext.get(w.id) ?? t) - t;
    if (left > 0 && left <= 40) splash(w.dimension, { x: hook.location.x, y: hook.location.y + 0.2, z: hook.location.z }); // ¡algo pica!
    if (left <= 0) {
      fishCatch(w, p, hook);
      fishNext.set(w.id, t + fishWait(w));
    }
  }
  // Las que se alejaron o entraron en combate dejan de pescar.
  for (const [wid, pid] of fishActive) {
    if (pid !== p.id || joined.has(wid) || fighting.has(wid)) continue;
    const w = world.getEntity(wid);
    if (w) fishStop(w);
    else fishActive.delete(wid);
  }

  // Picardía entre ellas cada 12-20 s.
  const fishers = fishersOf(p.id).filter((w) => !fighting.has(w.id));
  if (fishers.length < 2) return;
  if (!fishBanter.has(p.id)) fishBanter.set(p.id, t + rnd(160, 300));
  if (t < (fishBanter.get(p.id) ?? 0)) return;
  fishBanter.set(p.id, t + rnd(240, 400));
  const a = pick(fishers);
  const b = pick(fishers.filter((w) => w.id !== a.id));
  const ca = WAIFUS[a.typeId];
  p.onScreenDisplay.setActionBar(`${ca.color}${ca.name}: §f${fmt(pick(RIVAL_LINES), ca.name, WAIFUS[b.typeId].name, fishScore.get(a.id) ?? 0)}`);
  faceTo(a, b.location);
  // A veces la picardía termina en persecución.
  if (t >= (fishFightAt.get(p.id) ?? 0) && Math.random() < 0.2) system.runTimeout(() => fishFight(b, a, p), 40);
}

system.runInterval(() => {
  const t = now();
  for (const p of world.getAllPlayers()) {
    try {
      fishingForPlayer(p, t);
    } catch (err) {
      const key = "pesca" + String(err).split("\n")[0];
      if (!reported.has(key)) {
        reported.add(key);
        console.warn(`[Waifus] Error en la pesca: ${err && err.stack ? err.stack : err}`);
      }
    }
  }
  // Se quedó "pescando" de una sesión anterior (se recargó el mundo): se levanta.
  if (t % 200 < 20) {
    for (const id of ["overworld", "nether", "the_end"]) {
      for (const w of world.getDimension(id).getEntities({ families: ["waifu"] })) {
        if (w.getDynamicProperty(FISH_PROP) === true && !fishActive.has(w.id)) fishStop(w);
      }
    }
  }
}, 20);

// Prueba: /scriptevent waifus:pescar        -> las que están pescando sacan algo en 1 segundo.
//         /scriptevent waifus:pescar pelea  -> dos de las que pescan se persiguen.
system.afterEvents.scriptEventReceive.subscribe(({ id, message, sourceEntity }) => {
  if (id !== "waifus:pescar" || !sourceEntity || sourceEntity.typeId !== "minecraft:player") return;
  const p = /** @type {import("@minecraft/server").Player} */ (sourceEntity);
  const fishers = fishersOf(p.id);
  if (fishers.length === 0) {
    p.sendMessage("§e[Waifus] Nadie pesca todavía: dales una caña (clic con la caña en la mano), lanza la tuya al agua con ellas a menos de 18 bloques del anzuelo y espera 3 segundos.");
    return;
  }
  if (message.trim() === "pelea") {
    if (fishers.length < 2) return p.sendMessage("§e[Waifus] Necesitas al menos 2 waifus pescando para una pelea.");
    fishFightAt.set(p.id, 0);
    fishFight(fishers[0], fishers[1], p);
    return;
  }
  for (const w of fishers) fishNext.set(w.id, now() + 20);
  p.sendMessage(`§b[Waifus] ${fishers.length} waifu(s) pescando: sacan algo en 1 segundo.`);
});

// Con la caña en la mano el juego la lanza en vez de "usarla en la entidad":
// si estás mirando a tu waifu (a menos de 5 bloques), se la das en lugar de lanzarla.
world.beforeEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack.typeId !== "minecraft:fishing_rod") return;
  const player = ev.source;
  let w;
  try {
    w = player.getEntitiesFromViewDirection({ maxDistance: 5 }).map((h) => h.entity).find((e) => WAIFUS[e.typeId]);
  } catch {
    return;
  }
  if (!w || !w.hasComponent("minecraft:is_tamed") || hasRod(w)) return; // ya tiene: pescas normal
  ev.cancel = true;
  const cfg = WAIFUS[w.typeId];
  system.run(() => {
    if (w.isValid && player.isValid) rodInteract(player, w, cfg, "minecraft:fishing_rod");
  });
});

// ---------------------------------------------------------------------------
// TIEMPO EN FAMILIA
//   Hijas: si estás casado con ella (Anillo) y duermen juntos en la noche, a veces
//   amanece con una hija (máx. 2 por mamá). Las hijas juegan, corren y se ríen;
//   si llega un monstruo lloran y corren hacia ti, y su mamá se enfurece (+30% daño y velocidad).
//   Cuando la mamá se acerca, a veces la carga en brazos.
//   Mesa y sillas: quédate quieto junto a la Mesa Familiar y la familia se sienta a comer.
//   Prueba: /function waifu_ataques/probar_familia  y  /scriptevent waifus:hija
// ---------------------------------------------------------------------------
const HIJA = "waifus:hija";
/** Mismo orden que tools/familia.mjs (es el número de piel de la hija). */
const MADRES = [
  "megumin", "raiden", "furina", "zero_two", "rias", "kurumi", "power", "hu_tao", "yae_miko",
  "mavuika", "arlecchino", "ganyu", "columbina", "mona", "citlali", "mualani", "sandrone", "varesa",
];
/** Menores de edad en su serie: no tienen hijas (son las tías que juegan con las demás). */
const NO_HIJAS = new Set(["waifus:megumin", "waifus:kurumi"]);
const MADRE_PROP = "waifus:madre_id";
const HIJAS_PROP = "waifus:hijas";
const DIA_HIJA_PROP = "waifus:dia_hija";
const MAX_HIJAS = 2;

/** @type {Record<string, string>} */
const BIRTH_LINES = {
  "waifus:raiden": "La eternidad... ahora tiene una sonrisa pequeñita. La protegeré siempre.",
  "waifus:furina": "¡El estreno más importante de mi vida! ¡Una ovación para ella!",
  "waifus:zero_two": "Darling... mira. Es nuestra. Tiene mis cuernitos, ¿verdad?",
  "waifus:rias": "Nuestra pequeña heredera Gremory. Nadie la tocará jamás.",
  "waifus:power": "¡¿Es mía?! ¡Es la bebé más fuerte del mundo! ¡Como Power!",
  "waifus:hu_tao": "¡Hehe! ¡Una mini directora para la funeraria! ...cuando sea grande.",
  "waifus:yae_miko": "Fufu~ una zorrita más en la familia. Va a ser tremenda.",
  "waifus:mavuika": "¡Una llamita nueva! ¡Va a arder más fuerte que el sol!",
  "waifus:arlecchino": "...Familia. Esta vez la protegeré como siempre debió ser.",
  "waifus:ganyu": "Es tan pequeñita... ¡te voy a cuidar mil años, mi amor!",
  "waifus:columbina": "Le cantaré una canción de cuna cada noche...",
  "waifus:mona": "Las estrellas lo dijeron: hoy nacía alguien especial.",
  "waifus:citlali": "Itzpapa, guarda la partida: este es el mejor logro.",
  "waifus:mualani": "¡Wuuu! ¡Mi pequeña surfista! ¡Le enseñaré a montar olas!",
  "waifus:sandrone": "Análisis: nivel de ternura... fuera de escala. Error feliz.",
  "waifus:varesa": "¡KABLAM! ¡La heroína más pequeña del mundo llegó!",
};
const RAGE_LINES = [
  "¡¿QUIÉN SE ATREVE A ASUSTAR A MI HIJA?!",
  "¡Aléjate de mi pequeña, monstruo!",
  "¡Nadie hace llorar a mi bebé!",
  "¡Mi hija está detrás de mí! ¡No pasarás!",
];
const CRY_LINES = ["*llora* ¡Mamá! ¡Papá! ¡Un monstruo!", "*snif* ¡Tengo miedo! ¡Papá!", "¡Buaaa! ¡Mamáaa!"];
const CALM_LINES = ["*snif* ...¿ya se fue?", "*se limpia las lágrimas* ¡Mamá es la más fuerte!", "...¡gracias, mamá!"];
const PLAY_LINES = ["¡Jijiji, atrápame!", "¡Mira cómo salto!", "¡Tú la llevas!", "¡Juguemos a las escondidas!", "¡Papá, mírame!", "¡Carreritas!"];
const CARRY_LINES = ["¿Quién es la bebé más bonita? ¡Tú!", "Upa~ arriba, mi amor.", "Ven acá, pequeña~", "¿Te cansaste de correr? Yo te cargo."];
const TABLE_LINES = ["¡Qué rico huele!", "¡Esta familia es la mejor!", "¿Me pasas el pan?", "¡Primero se come, luego se juega!", "Me encanta comer todos juntos."];

const nightWith = new Map(); // jugador -> waifus (casadas) que durmieron cerca
const wasSleeping = new Map(); // jugador -> estaba dormido el segundo anterior
const rageUntil = new Map(); // mamá -> tick en que se le pasa la furia
const kidScared = new Set(); // hijas llorando
const playAt = new Map(); // hija -> tick de su próximo juego
const carryUntil = new Map(); // hija -> tick en que la bajan
const carryCd = new Map(); // hija -> tick en que la pueden volver a cargar
const seated = new Map(); // entidad -> { loc, chair, pid } sentada a la mesa
const tableTalk = new Map(); // jugador -> tick de la próxima plática en la mesa
const fetches = new Map(); // hija -> mamá yendo por ella (se alejó)
const fetchingMoms = new Set(); // mamás ocupadas recogiendo a su hija
const KID_LEASH = 8; // más lejos que esto de mamá: mamá va por ella
const FETCH_LINES = ["¡Hey! ¿A dónde vas tan solita?", "¡Pequeña, no te alejes!", "Ven acá, traviesa~", "¡Te vi! No te vayas lejos de mamá."];
const CAUGHT_LINES = ["¡Te atrapé! Upa~", "¡Ajá! ¿Ibas a una aventura sin mamá?", "Arriba, mi amor. Nos regresamos."];
const KID_CAUGHT = ["¡Jijiji! ¡Me atrapaste!", "¡Noo, yo quería explorar!", "¡Perdón, mamá!"];
const PUTBACK_LINES = ["Aquí, cerquita de mamá, ¿sí?", "Listo. Quédate donde te vea.", "Juega aquí, mi vida~"];

const kidOwner = (k) => {
  const id = k.getDynamicProperty(OWNER_PROP);
  const p = world.getAllPlayers().find((pl) => pl.id === id);
  return p && p.dimension.id === k.dimension.id ? p : undefined;
};
const kidMom = (k) => {
  const id = k.getDynamicProperty(MADRE_PROP);
  const m = typeof id === "string" ? world.getEntity(id) : undefined;
  return m && m.isValid && m.dimension.id === k.dimension.id ? m : undefined;
};
const kidName = (k) => k.nameTag || "Hija";
const ridingOn = (k) => {
  try {
    return k.getComponent("minecraft:riding")?.entityRidingOn;
  } catch {
    return undefined;
  }
};
/** 0 juega, 1 sentada, 2 dormida. @param {import("@minecraft/server").Entity} k @param {number} v */
function setQuieta(k, v) {
  if (k.getProperty("waifus:quieta") === v) return;
  k.setProperty("waifus:quieta", v);
  k.triggerEvent(v === 0 ? "waifus:jugar" : v === 2 ? "waifus:dormirse" : "waifus:quedarse");
}
function dropKid(k) {
  const on = ridingOn(k);
  try {
    on?.getComponent("minecraft:rideable")?.ejectRider(k);
  } catch {
    // ignorar
  }
  carryUntil.delete(k.id);
  lapKids.delete(k.id);
  try {
    if (k.getProperty("waifus:pose") !== 0) k.setProperty("waifus:pose", 0);
  } catch {
    // ignorar
  }
  if (on) system.runTimeout(() => syncCarry(on), 1);
}

// --- Nacimiento ----------------------------------------------------------------
/** @param {import("@minecraft/server").Entity} w @param {import("@minecraft/server").Player} p */
function spawnDaughter(w, p) {
  const cfg = WAIFUS[w.typeId];
  const idx = MADRES.indexOf(w.typeId.replace("waifus:", ""));
  if (!cfg || idx < 0) return undefined;
  const count = Number(w.getDynamicProperty(HIJAS_PROP) ?? 0);
  const l = w.location;
  const kid = w.dimension.spawnEntity(HIJA, { x: l.x + 0.7, y: l.y, z: l.z + 0.7 });
  kid.setProperty("waifus:madre", idx);
  kid.setDynamicProperty(MADRE_PROP, w.id);
  kid.setDynamicProperty(OWNER_PROP, p.id);
  kid.nameTag = `${count === 0 ? "Pequeña" : "Mini"} ${cfg.name}`;
  w.setDynamicProperty(HIJAS_PROP, count + 1);
  w.setDynamicProperty(DIA_HIJA_PROP, world.getDay());
  hearts(w, 8);
  hearts(kid, 5);
  sound(w.dimension, "random.levelup", l, 1, 1.5);
  for (let i = 0; i < 4; i++) later(w, i * 5, () => particle(w.dimension, "minecraft:totem_particle", { x: l.x, y: l.y + 1.2, z: l.z }));
  p.onScreenDisplay.setTitle("§d👶 ¡Nueva integrante!", { subtitle: `§f${cfg.color}${cfg.name}§f y tú tienen una hija: §d${kid.nameTag}`, fadeInDuration: 10, stayDuration: 70, fadeOutDuration: 20 });
  system.runTimeout(() => {
    if (p.isValid && w.isValid) p.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${BIRTH_LINES[w.typeId] ?? "¡Mírala! Tiene tus ojos... y mi sonrisa."}`);
  }, 100);
  gainAff(w, 20);
  return kid;
}

/** ¿Puede tener otra hija hoy? @param {import("@minecraft/server").Entity} w */
function canHaveDaughter(w) {
  if (NO_HIJAS.has(w.typeId) || !hasRing(w)) return false;
  if (Number(w.getDynamicProperty(HIJAS_PROP) ?? 0) >= MAX_HIJAS) return false;
  const last = w.getDynamicProperty(DIA_HIJA_PROP);
  return typeof last !== "number" || world.getDay() - last >= 2;
}

/** @param {import("@minecraft/server").Player} p */
function birthTick(p) {
  const sleeping = p.isSleeping;
  if (sleeping) {
    const set = nightWith.get(p.id) ?? new Set();
    for (const w of p.dimension.getEntities({ families: ["waifu"], location: p.location, maxDistance: 16 })) {
      if (WAIFUS[w.typeId] && isTamed(w) && ownerOf(w)?.id === p.id && canHaveDaughter(w)) set.add(w.id);
    }
    nightWith.set(p.id, set);
  } else if (wasSleeping.get(p.id)) {
    const set = nightWith.get(p.id);
    nightWith.delete(p.id);
    // Solo si la noche pasó de verdad (no si te levantaste a media noche).
    if (set && !isNight()) {
      let delay = 60;
      for (const id of set) {
        const w = world.getEntity(id);
        if (!w || !w.isValid || !canHaveDaughter(w) || Math.random() >= 0.5) continue;
        system.runTimeout(() => {
          if (w.isValid && p.isValid) spawnDaughter(w, p);
        }, delay);
        delay += 140;
      }
    }
  }
  wasSleeping.set(p.id, sleeping);
}

// --- Furia de mamá -------------------------------------------------------------
/** @param {import("@minecraft/server").Entity} mom @param {import("@minecraft/server").Entity} monster @param {number} t */
function momRage(mom, monster, t) {
  const was = (rageUntil.get(mom.id) ?? 0) > t;
  rageUntil.set(mom.id, t + 200);
  markEnemy(mom, monster);
  const l = mom.location;
  particle(mom.dimension, "minecraft:villager_angry", { x: l.x, y: l.y + 2.2, z: l.z });
  if (was) return;
  try {
    const mv = mom.getComponent("minecraft:movement");
    if (mv) mv.setCurrentValue(mv.defaultValue * 1.3);
  } catch {
    // ignorar
  }
  const cfg = WAIFUS[mom.typeId];
  if (mom.getProperty(SITTING) === true) mom.triggerEvent("waifus:stand");
  sound(mom.dimension, "mob.wolf.growl", l, 1, 1.3);
  announce(mom, `${cfg.color}${cfg.name}: §c${pick(RAGE_LINES)} §7(+30% daño y velocidad)`);
}

function rageEnd(t) {
  for (const [id, until] of rageUntil) {
    if (until > t) continue;
    rageUntil.delete(id);
    const mom = world.getEntity(id);
    if (!mom || !mom.isValid) continue;
    try {
      mom.getComponent("minecraft:movement")?.resetToDefaultValue();
    } catch {
      // ignorar
    }
    const cfg = WAIFUS[mom.typeId];
    if (cfg) announce(mom, `${cfg.color}${cfg.name}: §f*respira hondo* ...Ya pasó, mi amor. Mamá está aquí.`);
  }
}

// --- Hijas: jugar, llorar, que las carguen --------------------------------------
/** @param {import("@minecraft/server").Entity} k @param {number} t */
function kidTick(k, t) {
  // En tus brazos: la mueve el script cada tick.
  if (playerCarry.has(k.id)) return;
  if (!physOk.has(k.id)) {
    // Repara a las niñas que quedaron sin física (salían volando) o que se recargaron en tus brazos.
    physOk.add(k.id);
    setArms(k, false);
    if (k.getProperty("waifus:pose") === 4) k.setProperty("waifus:pose", 0);
  }
  const owner = kidOwner(k);
  const mom = kidMom(k);
  if (mom) momRecover(mom);

  // ¿Monstruo cerca? Llora, corre hacia ti y mamá se enfurece.
  const monsters = k.dimension
    .getEntities({ location: k.location, maxDistance: 10, families: ["monster"] })
    .filter((e) => !e.hasComponent("minecraft:is_tamed"));
  if (monsters.length > 0) {
    if (k.getProperty("waifus:llora") !== true) k.setProperty("waifus:llora", true);
    endFetch(k.id, false);
    leaveGame(k);
    dropKid(k);
    seated.delete(k.id);
    setQuieta(k, 0);
    kidFree(k, false);
    const l = k.location;
    if (t % 20 < 10) {
      splash(k.dimension, { x: l.x + 0.15, y: l.y + 0.95, z: l.z });
      splash(k.dimension, { x: l.x - 0.15, y: l.y + 0.95, z: l.z });
    }
    if (t % 40 < 10) sound(k.dimension, "mob.villager.no", l, 0.7, 1.9);
    if (!kidScared.has(k.id)) {
      kidScared.add(k.id);
      if (owner) owner.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(CRY_LINES)}`);
    }
    // Corre (de verdad, sin teletransportarse) hacia ti.
    if (owner && dist(owner.location, l) < 40) moveTo(k, owner, 0.27, 14, 1.6);
    if (mom && dist(mom.location, l) < 32 && isTamed(mom)) momRage(mom, monsters[0], t);
    return;
  }
  if (k.getProperty("waifus:llora") === true) k.setProperty("waifus:llora", false);
  if (kidScared.delete(k.id)) {
    stopMove(k);
    if (owner) {
      hearts(k, 2);
      owner.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(CALM_LINES)}`);
    }
  }

  // Mamá la persigue o juegan a las escondidas: lo lleva el paso a paso (familyMoveTick).
  if (fetches.has(k.id) || hiding.has(k.id)) return;

  // Sentada a la mesa (en una silla o en el regazo de mamá): la mesa decide.
  if (toLap.has(k.id)) {
    if (mom && seated.has(mom.id)) return;
    toLap.delete(k.id);
    stopMove(k);
  }
  if (lapKids.has(k.id)) {
    if (ridingOn(k)?.id === lapKids.get(k.id)) return;
    lapKids.delete(k.id);
  }
  if (seated.has(k.id)) return;

  // Hora de dormir: mamá las junta en sus brazos y las lleva a la cama.
  const bedMom = mom && bedState.get(mom.id);
  if (mom && bedMom && bedMom.phase !== "duerme") {
    if (ridingOn(k)?.id === mom.id) {
      syncCarry(mom);
      return;
    }
    if (dist(mom.location, k.location) < 2.2) {
      dropKid(k);
      if (pickUp(mom, k)) {
        stopMove(k);
        return;
      }
    }
    kidFree(k, false);
    moveTo(k, mom, 0.3, 14, 1.0);
    return;
  }

  // Mamá dormida: se acurruca y duerme a su lado (en su cama, si tiene).
  if (mom && getState(mom) === ST_SLEEP && dist(mom.location, k.location) < 10) {
    dropKid(k);
    stopMove(k);
    try {
      k.clearVelocity();
    } catch {
      // ignorar
    }
    const bedSpot = kidSleepSpot(k, mom);
    const off = bedSpot && (Math.hypot(k.location.x - bedSpot.loc.x, k.location.z - bedSpot.loc.z) > 0.3 || Math.abs(k.getRotation().y - bedSpot.rot.y) > 15);
    if (k.getProperty("waifus:quieta") !== 2 || off) {
      const m = mom.location;
      try {
        if (bedSpot) k.teleport(bedSpot.loc, { rotation: bedSpot.rot });
        else k.teleport({ x: m.x + 0.8, y: m.y, z: m.z + 0.3 }, { facingLocation: m, checkForBlocks: true });
      } catch {
        // ignorar
      }
    }
    setQuieta(k, 2);
    if (t % 60 < 10) particle(k.dimension, "waifu:zzz", { x: k.location.x, y: k.location.y + 0.8, z: k.location.z });
    return;
  }
  setQuieta(k, 0);

  // En brazos de mamá.
  const on = ridingOn(k);
  if (on) {
    stopMove(k);
    syncCarry(on);
    const busyMom = !mom || on.id !== mom.id || inCombat(mom) || fishActive.has(mom.id) || mom.getProperty(SITTING) === true;
    // Mientras papá camina, mamá no la suelta.
    if (!busyMom && owner && ownerStillFor(owner, t) < 60) carryUntil.set(k.id, Math.max(carryUntil.get(k.id) ?? 0, t + 40));
    if (t >= (carryUntil.get(k.id) ?? 0) || busyMom) {
      dropKid(k);
      kidFree(k, true);
      carryCd.set(k.id, t + rnd(400, 900));
    } else if (t % 40 < 10) hearts(k, 1);
    return;
  }

  // Muy, muy lejos (te teletransportaste, por ejemplo): aparece junto a mamá o junto a ti.
  if (mom && dist(mom.location, k.location) > 48) {
    stopMove(k);
    try {
      k.teleport({ x: mom.location.x + 0.8, y: mom.location.y, z: mom.location.z + 0.8 }, { checkForBlocks: true });
    } catch {
      // ignorar
    }
    return;
  }
  if (!mom && owner && dist(owner.location, k.location) > 28) {
    try {
      k.teleport({ x: owner.location.x + 1, y: owner.location.y, z: owner.location.z + 1 }, { checkForBlocks: true });
    } catch {
      // ignorar
    }
    return;
  }

  const momFree = !!mom && momCanFetch(mom) && mom.getProperty(SITTING) !== true;

  // Papá camina y mamá lo sigue: mamá carga a sus hijas (a una con los dos brazos, a dos con un brazo cada una).
  if (momFree && mom && owner && ownerStillFor(owner, t) < 30 && dist(owner.location, mom.location) < 24) {
    if (dist(mom.location, k.location) < 2.2 && pickUp(mom, k)) {
      stopMove(k);
      kidFree(k, true);
      carryUntil.set(k.id, t + 60);
      const cfg = WAIFUS[mom.typeId];
      if (Math.random() < 0.35 && dist(owner.location, k.location) < 16) owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §fcarga a ${kidName(k)}: §f${pick(CARRY_LINES)}`);
      return;
    }
    kidFree(k, false);
    moveTo(k, mom, 0.3, 14, 1.0);
    return;
  }

  // Mamá camina sin cargarla: la sigue pegadita. Solo se separan cuando mamá se queda quieta.
  if (mom && isTamed(mom) && momMoving(mom, t) && !heldMoms.has(mom.id)) {
    // Se queda a su lado sin pasear sola; solo trota tras ella si mamá se le adelanta.
    kidFree(k, false);
    if (dist(mom.location, k.location) > 2.2) moveTo(k, () => (mom.isValid ? behind(mom, k) : undefined), 0.28, 14, 0.8);
    return;
  }
  kidFree(k, true);

  // Mamá la carga un ratito de cariño.
  if (
    mom &&
    momFree &&
    dist(mom.location, k.location) < 2.5 &&
    t >= (carryCd.get(k.id) ?? 0) &&
    getState(mom) === ST_IDLE
  ) {
    if (pickUp(mom, k)) {
      carryUntil.set(k.id, t + rnd(200, 400));
      hearts(mom, 3);
      const cfg = WAIFUS[mom.typeId];
      if (owner && dist(owner.location, k.location) < 16) owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §fcarga a ${kidName(k)}: §f${pick(CARRY_LINES)}`);
      return;
    }
    carryCd.set(k.id, t + 200);
  }

  // PRIORIDAD: se alejó de mamá. Si mamá está peleando, primero acaba con la amenaza; luego deja lo que esté
  // haciendo, va por ella y regresa contigo.
  if (mom && dist(mom.location, k.location) > KID_LEASH && isTamed(mom) && !inCombat(mom) && (rageUntil.get(mom.id) ?? 0) <= t && !fetchingMoms.has(mom.id) && !games.has(mom.id) && !ridingOn(mom)) {
    momDropAll(mom);
    startChase(k, mom, owner, t, false);
    return;
  }

  // De vez en cuando: travesura (se va a explorar) o escondidas con mamá. Solo de día y contigo cerca.
  if (mom && owner && momCanFetch(mom) && !isNight() && dist(owner.location, k.location) < 24 && dist(mom.location, k.location) < 6) {
    if (!gameCheck.has(mom.id)) gameCheck.set(mom.id, t + rnd(1200, 2400));
    else if (t >= (gameCheck.get(mom.id) ?? 0)) {
      gameCheck.set(mom.id, t + rnd(2400, 4800));
      const safe = mom.dimension.getEntities({ location: mom.location, maxDistance: 24, families: ["monster"] }).every((e) => e.hasComponent("minecraft:is_tamed"));
      if (safe && Math.random() < 0.6) {
        if (ownerStillFor(owner, t) >= 200 && Math.random() < 0.6) {
          if (startGame(mom, owner, t)) return;
        } else {
          startChase(k, mom, owner, t, true);
          return;
        }
      }
    }
  }

  // Jugar: saltitos hacia otra hija (o hacia mamá o hacia ti), notitas y risas.
  if (t < (playAt.get(k.id) ?? 0)) return;
  playAt.set(k.id, t + rnd(80, 200));
  // Juega con sus hermanitas/primas que estén cerca de mamá; si no, alrededor de mamá.
  const others = k.dimension
    .getEntities({ location: k.location, maxDistance: 10, families: ["waifu_hija"] })
    .filter((o) => o.id !== k.id && (!mom || dist(o.location, mom.location) < 6));
  const farFromMom = mom && dist(mom.location, k.location) > 6;
  const target = farFromMom ? mom : others.length > 0 && Math.random() < 0.7 ? pick(others) : Math.random() < 0.75 ? mom ?? owner : owner;
  const l = k.location;
  try {
    const dx = target ? target.location.x - l.x : 0;
    const dz = target ? target.location.z - l.z : 0;
    const d = Math.hypot(dx, dz) || 1;
    if (target && dist(target.location, l) > 1.2 && groundNear(k.dimension, l.x + (dx / d) * 1.4, l.y, l.z + (dz / d) * 1.4)) {
      k.applyImpulse({ x: (dx / d) * 0.35, y: 0.38, z: (dz / d) * 0.35 });
    } else k.applyImpulse({ x: 0, y: 0.42, z: 0 });
  } catch {
    // ignorar
  }
  particle(k.dimension, "minecraft:note_particle", { x: l.x, y: l.y + 1.2, z: l.z });
  if (owner && others.length > 0 && Math.random() < 0.3 && dist(owner.location, l) < 16) {
    owner.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(PLAY_LINES)}`);
  }
}

// --- Platos y sillas ---------------------------------------------------------------
const ASIENTO = "waifus:asiento";
const eatAt = new Map(); // sentada a la mesa -> tick en que vuelve a comer
const EAT_LINES = ["¡Gracias por la comida!", "¡Itadakimasu!", "¡Qué rico!", "Mmm~ cocinas delicioso.", "¡Comer en familia sabe mejor!"];
const KID_EAT_LINES = ["¡Ñam ñam!", "¡Está riquísimo!", "¡Me lo comí todo!", "¿Hay postre?"];
const chairKey = (l) => `${Math.floor(l.x)},${Math.floor(l.y)},${Math.floor(l.z)}`;
const plateKey = (b) => `waifus:plato:${b.dimension.id}:${b.x},${b.y},${b.z}`;
const PLATE_KIND = ["", "carne", "pollo", "pescado", "verdura", "pan"];

/** Qué dibujo poner en el plato según la comida. @param {string} id */
function plateKind(id) {
  const n = id.split(":")[1] ?? id;
  if (/beef|steak|porkchop|mutton|rabbit|carne|hamburguesa|flesh/.test(n)) return 1;
  if (/chicken|pollo/.test(n)) return 2;
  if (/cod|salmon|fish|pescado|tropical/.test(n)) return 3;
  if (/bread|cookie|pie|cake|honey|pan|pastel/.test(n)) return 5;
  return 4;
}
/** @param {string} id */
const foodName = (id) => DISH_NAMES[id] ?? (id.split(":")[1] ?? id).replace(/_/g, " ");

/** @param {import("@minecraft/server").Block} block @param {number} kind */
function setPlate(block, kind, itemId) {
  /** @type {any} */
  const perm = block.permutation;
  block.setPermutation(perm.withState("waifus:comida", kind));
  world.setDynamicProperty(plateKey(block), kind > 0 ? itemId : undefined);
}
/** @param {import("@minecraft/server").Block} block */
function plateFood(block) {
  const kind = Number(/** @type {any} */ (block.permutation).getState("waifus:comida") ?? 0);
  if (kind <= 0) return undefined;
  const id = world.getDynamicProperty(plateKey(block));
  return typeof id === "string" ? id : "minecraft:cooked_beef";
}

/** @param {import("@minecraft/server").Block} block @param {import("@minecraft/server").Player} player */
function plateInteract(block, player) {
  const top = { x: block.x + 0.5, y: block.y + 0.2, z: block.z + 0.5 };
  const container = player.getComponent("minecraft:inventory")?.container;
  const held = container?.getItem(player.selectedSlotIndex);
  const food = plateFood(block);
  const edible = held && held.getComponent("minecraft:food");
  if (!food && held && edible) {
    // Servir: el plato se queda con un bocado de lo que tengas en la mano.
    setPlate(block, plateKind(held.typeId), held.typeId);
    consumeHeld(player);
    sound(block.dimension, "random.pop", top, 0.8, 1.3);
    player.onScreenDisplay.setActionBar(`§6🍽 Serviste ${foodName(held.typeId)}. §fTócalo para comer, o deja que tu familia coma en la mesa.`);
    return;
  }
  if (food) {
    // Comer del plato.
    let n = 4;
    try {
      n = new ItemStack(food, 1).getComponent("minecraft:food")?.nutrition ?? 4;
    } catch {
      n = 4;
    }
    player.addEffect("saturation", 1, { amplifier: Math.max(0, n - 1), showParticles: false });
    setPlate(block, 0, undefined);
    sound(block.dimension, "random.eat", top, 1, 1);
    system.runTimeout(() => sound(block.dimension, "random.burp", top, 0.6, 1.2), 12);
    player.onScreenDisplay.setActionBar(`§6🍽 ¡Qué rico! §fTe comiste ${foodName(food)}.`);
    return;
  }
  player.onScreenDisplay.setActionBar("§7🍽 El plato está vacío. §fUsa comida sobre él para servir.");
}

/** Alguien sentado a la mesa come del plato más cercano. @param {import("@minecraft/server").Entity} e */
function familyEats(e, seat, p) {
  const plates = findBlocks(e.dimension, seat, 2, 1, "waifus:plato")
    .filter((b) => plateFood(b) && dist({ x: b.x + 0.5, y: b.y, z: b.z + 0.5 }, seat) < 2.2)
    .sort((a, b) => dist({ x: a.x + 0.5, y: a.y, z: a.z + 0.5 }, seat) - dist({ x: b.x + 0.5, y: b.y, z: b.z + 0.5 }, seat));
  const plate = plates[0];
  if (!plate) return;
  const food = plateFood(plate) ?? "";
  const top = { x: plate.x + 0.5, y: plate.y + 0.2, z: plate.z + 0.5 };
  setPlate(plate, 0, undefined);
  sound(e.dimension, "random.eat", e.location, 0.8, e.typeId === HIJA ? 1.5 : 1.1);
  particle(e.dimension, "minecraft:heart_particle", { x: e.location.x, y: e.location.y + 1.4, z: e.location.z });
  particle(e.dimension, "minecraft:villager_happy", top);
  const cfg = WAIFUS[e.typeId];
  let line;
  if (cfg) {
    const fav = CAMP[e.typeId]?.fav;
    const isFav = fav && food.includes(fav);
    if (hungry.has(e.id)) {
      hungry.delete(e.id);
      hungryAt.set(e.id, now() + rnd(9000, 15000));
    }
    gainAff(e, isFav ? 8 : 4);
    line = `${cfg.color}${cfg.name}: §f${isFav ? "¡Mi favorito! ¡Te amo!" : pick(EAT_LINES)}`;
  } else line = `§d${kidName(e)}: §f${pick(KID_EAT_LINES)}`;
  if (p.isValid && dist(p.location, e.location) < 16) p.onScreenDisplay.setActionBar(line);
}

/** Sentarte en la silla. @param {import("@minecraft/server").Block} block @param {import("@minecraft/server").Player} player */
function chairInteract(block, player) {
  if (player.isSneaking || ridingOn(player)) return;
  const key = `${block.x},${block.y},${block.z}`;
  const holder = [...seated].find(([, s]) => s.chair === key);
  if (holder) {
    const e = world.getEntity(holder[0]);
    const cfg = e && WAIFUS[e.typeId];
    player.onScreenDisplay.setActionBar(`§7Ese lugar es de ${cfg ? cfg.name : e ? kidName(e) : "alguien"}.`);
    return;
  }
  const c = { x: block.x + 0.5, y: block.y, z: block.z + 0.5 };
  const busy = block.dimension.getEntities({ type: ASIENTO, location: c, maxDistance: 0.6 });
  if (busy.some((a) => (a.getComponent("minecraft:rideable")?.getRiders().length ?? 0) > 0)) return;
  for (const a of busy) a.remove();
  // Mirando a la mesa si hay una al lado; si no, hacia el frente de la silla.
  const table = findBlocks(block.dimension, c, 1, 0, "waifus:mesa")[0];
  const dir = String(block.permutation.getState("minecraft:cardinal_direction") ?? "north");
  const yaw = table
    ? (Math.atan2(-(table.x + 0.5 - c.x), table.z + 0.5 - c.z) * 180) / Math.PI
    : { north: 180, south: 0, east: -90, west: 90 }[dir] ?? 0;
  const seat = block.dimension.spawnEntity(ASIENTO, c);
  seat.setRotation({ x: 0, y: yaw });
  let ok = false;
  try {
    ok = seat.getComponent("minecraft:rideable")?.addRider(player) === true;
  } catch {
    ok = false;
  }
  if (!ok) {
    seat.remove();
    return;
  }
  sound(block.dimension, "dig.wood", c, 0.6, 1.2);
  player.onScreenDisplay.setActionBar(table ? "§6🪑 Te sentaste a la mesa. §7(Agáchate para levantarte)" : "§6🪑 Te sentaste. §7(Agáchate para levantarte)");
}

// Los asientos vacíos (o sin silla) desaparecen.
system.runInterval(() => {
  for (const id of ["overworld", "nether", "the_end"]) {
    for (const a of world.getDimension(id).getEntities({ type: ASIENTO })) {
      try {
        const riders = a.getComponent("minecraft:rideable")?.getRiders() ?? [];
        const chair = a.dimension.getBlock(a.location);
        if (riders.length === 0 || chair?.typeId !== "waifus:silla") {
          for (const r of riders) a.getComponent("minecraft:rideable")?.ejectRider(r);
          a.remove();
        }
      } catch {
        // chunk descargado
      }
    }
  }
}, 20);

system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
  blockComponentRegistry.registerCustomComponent("waifus:plato", {
    onPlayerInteract: ({ block, player }) => {
      if (player) plateInteract(block, player);
    },
    onPlayerBreak: ({ block, brokenBlockPermutation, dimension }) => {
      const key = `waifus:plato:${dimension.id}:${block.x},${block.y},${block.z}`;
      const id = world.getDynamicProperty(key);
      if (Number(/** @type {any} */ (brokenBlockPermutation).getState("waifus:comida") ?? 0) > 0 && typeof id === "string") {
        dimension.spawnItem(new ItemStack(id, 1), { x: block.x + 0.5, y: block.y + 0.3, z: block.z + 0.5 });
      }
      world.setDynamicProperty(key, undefined);
    },
  });
  blockComponentRegistry.registerCustomComponent("waifus:silla", {
    onPlayerInteract: ({ block, player }) => {
      if (player) chairInteract(block, player);
    },
  });
});

// --- Caminar de verdad (sin teletransportarse) ---------------------------------------
// Plantas, antorchas, alfombras... se atraviesan.
const PASSABLE = /grass$|tall_grass|fern|flower|sapling|torch|snow_layer|vine|carpet|rail|button|lever|pressure_plate|sign|banner|dead_bush|seagrass|kelp|sugar_cane|wheat|carrots|potatoes|beetroot|mushroom|dandelion|poppy|tulip|orchid|allium|bluet|daisy|cornflower|lily_of|rose_bush|peony|lilac|sunflower|petals|leaf_litter|redstone_wire|tripwire|web|light_block|bush|firefly|structure_void/;
/** ¿Bloque sólido (que no se atraviesa)? @param {import("@minecraft/server").Block | undefined} b */
function solid(b) {
  return !!b && !b.isAir && !b.isLiquid && !PASSABLE.test(b.typeId);
}
// --- Buscar camino (A*): rodea paredes, sube escalones de 1, baja hasta 3, pasa por puertas abiertas ---
const NO_STAND = /fence|wall(?!_sign|_banner|_torch)|lava|fire|magma|cactus|sweet_berry|campfire|powder_snow/;
/** ¿Se puede atravesar ese bloque? */
function clearB(b) {
  if (!b) return false;
  if (b.isAir) return true;
  const id = b.typeId;
  if (/lava|fire|cactus|sweet_berry|powder_snow/.test(id)) return false;
  if (/door$/.test(id) && !/trapdoor/.test(id)) {
    try {
      return /** @type {any} */ (b.permutation).getState("open_bit") === true;
    } catch {
      return false;
    }
  }
  return !solid(b);
}
/** Camino de bloques de `from` a `to` (o hasta lo más cerca que alcance). @returns {{x:number,y:number,z:number}[] | undefined} */
function findPath(dim, from, to, tall = 2, budget = 900) {
  const cache = new Map();
  const get = (x, y, z) => {
    const k = `${x},${y},${z}`;
    if (cache.has(k)) return cache.get(k);
    let b;
    try {
      b = dim.getBlock({ x, y, z });
    } catch {
      b = undefined;
    }
    const v = b ? { clear: clearB(b), stand: solid(b) && !NO_STAND.test(b.typeId), water: b.isLiquid && !/lava/.test(b.typeId) } : { clear: false, stand: false, water: false };
    cache.set(k, v);
    return v;
  };
  const room = (x, y, z) => {
    for (let i = 0; i < tall; i++) if (!get(x, y + i, z).clear) return false;
    return true;
  };
  const canStand = (x, y, z) => room(x, y, z) && (get(x, y - 1, z).stand || get(x, y, z).water);
  /** El suelo más cercano a la altura y (sube 1, baja hasta 3). */
  const floorAt = (x, y, z, fromY) => {
    if (canStand(x, y, z)) return y;
    if (canStand(x, y + 1, z)) return y + 1; // escalón (el espacio para brincar se revisa afuera)
    for (let d = 1; d <= 3; d++) {
      if (!get(x, y - d + 1, z).clear) break;
      if (canStand(x, y - d, z)) return y - d;
    }
    return undefined;
  };
  const sx = Math.floor(from.x);
  const sy = Math.floor(from.y + 0.05);
  const sz = Math.floor(from.z);
  const gx = Math.floor(to.x);
  const gy = Math.floor(to.y + 0.05);
  const gz = Math.floor(to.z);
  const h = (x, y, z) => Math.hypot(x - gx, z - gz) + Math.abs(y - gy) * 0.5;
  const key = (x, y, z) => `${x},${y},${z}`;
  const open = [{ x: sx, y: sy, z: sz, g: 0, f: h(sx, sy, sz) }];
  const came = new Map();
  const gs = new Map([[key(sx, sy, sz), 0]]);
  let best = open[0];
  let bestH = open[0].f;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let n = 0;
  while (open.length && n++ < budget) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const c = open.splice(bi, 1)[0];
    const hc = h(c.x, c.y, c.z);
    if (hc < bestH) {
      bestH = hc;
      best = c;
    }
    if (Math.abs(c.x - gx) <= 1 && Math.abs(c.z - gz) <= 1 && Math.abs(c.y - gy) <= 2) {
      best = c;
      break;
    }
    for (const [dx, dz] of DIRS) {
      const nx = c.x + dx;
      const nz = c.z + dz;
      if (dx && dz && (!room(c.x + dx, c.y, c.z) || !room(c.x, c.y, c.z + dz))) continue; // no corta esquinas
      const ny = floorAt(nx, c.y, nz, c.y);
      if (ny === undefined) continue;
      if (ny > c.y && !get(c.x, c.y + tall, c.z).clear) continue; // sin espacio para brincar
      const k = key(nx, ny, nz);
      const g = c.g + (dx && dz ? 1.414 : 1) + (ny > c.y ? 0.6 : 0) + (ny < c.y ? 0.3 * (c.y - ny) : 0);
      if (g >= (gs.get(k) ?? Infinity)) continue;
      gs.set(k, g);
      came.set(k, c);
      open.push({ x: nx, y: ny, z: nz, g, f: g + h(nx, ny, nz) });
    }
  }
  const path = [];
  let p = best;
  while (p && !(p.x === sx && p.y === sy && p.z === sz)) {
    path.push({ x: p.x + 0.5, y: p.y, z: p.z + 0.5 });
    p = came.get(key(p.x, p.y, p.z));
  }
  path.reverse();
  return path.length ? path : undefined;
}
/** @type {Map<string, { goal: any, path: any[], i: number, at: number }>} */
const paths = new Map();
/** Siguiente punto del camino hacia `to` (o `to` mismo si está cerca y a la vista). */
function nextStep(e, to, stuck) {
  const l = e.location;
  const d = Math.hypot(to.x - l.x, to.z - l.z);
  const t = now();
  let p = paths.get(e.id);
  const old = !p || t - p.at > 40 || Math.hypot(p.goal.x - to.x, p.goal.z - to.z) > 2 || stuck;
  if (d < 2.2 && Math.abs(to.y - l.y) < 1.2 && !stuck) {
    paths.delete(e.id);
    return to;
  }
  if (old) {
    const path = findPath(e.dimension, l, to, e.typeId === HIJA ? 1 : 2);
    p = { goal: { ...to }, path: path ?? [], i: 0, at: t };
    paths.set(e.id, p);
  }
  // Avanza al siguiente punto cuando llega al actual.
  while (p.i < p.path.length && Math.hypot(p.path[p.i].x - l.x, p.path[p.i].z - l.z) < 0.55 && Math.abs(p.path[p.i].y - l.y) < 1.1) p.i++;
  // Mira un punto más adelante si el de en medio va en línea recta (camina más suave).
  return p.path[p.i] ?? to;
}

/** @type {Map<string, { best: number, at: number, hop: number }>} */
const walkRec = new Map();
/** Empuja a `e` hacia `to` como si caminara (salta escalones). Devuelve la distancia horizontal que falta.
 * @param {import("@minecraft/server").Entity} e @param {import("@minecraft/server").Vector3} to @param {number} speed @param {number} [stop] */
function walkTo(e, to, speed, stop = 0.4) {
  const l = e.location;
  const dx = to.x - l.x;
  const dz = to.z - l.z;
  const d = Math.hypot(dx, dz);
  let v;
  try {
    v = e.getVelocity();
  } catch {
    return d;
  }
  if (d <= stop) {
    try {
      e.applyImpulse({ x: -v.x * 0.8, y: 0, z: -v.z * 0.8 });
    } catch {
      // ignorar
    }
    walkRec.delete(e.id);
    paths.delete(e.id);
    return d;
  }
  const t = now();
  let r = walkRec.get(e.id);
  if (!r || d < r.best - 0.3 || d > r.best + 3) {
    r = { best: d, at: t, hop: r?.hop ?? 0 };
    walkRec.set(e.id, r);
  }
  // Sigue el camino (rodeando paredes); si lleva 2 s sin avanzar, lo vuelve a calcular.
  const step = nextStep(e, to, t - r.at > 40 && (t - r.at) % 40 < 1);
  const sdx = step.x - l.x;
  const sdz = step.z - l.z;
  const sd = Math.hypot(sdx, sdz) || 0.001;
  const ux = sdx / sd;
  const uz = sdz / sd;
  const s = Math.min(speed, Math.max(0.07, (d - stop) * 0.6));
  const imp = { x: ux * s - v.x, y: 0, z: uz * s - v.z };
  try {
    if (e.isOnGround) {
      // Un escalón enfrente (y espacio arriba): brinca, como al caminar.
      const fx = Math.floor(l.x + ux * 0.7);
      const fz = Math.floor(l.z + uz * 0.7);
      const fy = Math.floor(l.y + 0.05);
      const front = e.dimension.getBlock({ x: fx, y: fy, z: fz });
      let free = true;
      for (let i = 1; i <= (e.typeId === HIJA ? 1 : 2); i++) if (solid(e.dimension.getBlock({ x: fx, y: fy + i, z: fz }))) free = false;
      if ((solid(front) && free) || step.y > l.y + 0.5) imp.y = 0.42;
      else if (t - r.at > 30 && t - r.hop > 20) {
        // Se atoró: intenta brincar.
        imp.y = 0.45;
        r.hop = t;
      }
    }
    // Atorada de verdad (10 s sin avanzar): último recurso, un saltito hacia adelante.
    if (t - r.at > 200) {
      const pth = paths.get(e.id);
      const ahead = pth && pth.path[Math.min(pth.i + 2, pth.path.length - 1)];
      const spot = ahead ?? standAt(e.dimension, l.x + ux * 1.5, l.y + 1, l.z + uz * 1.5);
      if (spot) e.teleport(spot);
      paths.delete(e.id);
      walkRec.set(e.id, { best: d, at: t, hop: t });
      return d;
    }
    e.applyImpulse(imp);
    e.setRotation({ x: 0, y: (Math.atan2(-sdx, sdz) * 180) / Math.PI });
  } catch {
    // ignorar
  }
  return d;
}

/** Corre/camina: mueve las piernas aunque la empuje el script. @param {import("@minecraft/server").Entity} e @param {boolean} on */
function setRun(e, on) {
  try {
    const prop = e.typeId === HIJA ? "waifus:corre" : "waifus:paseo";
    if (e.getProperty(prop) !== on) e.setProperty(prop, on);
  } catch {
    // ignorar
  }
}

/** Movimientos pedidos por kidTick (cada 10 ticks) que se aplican cada tick.
 * @type {Map<string, { e: import("@minecraft/server").Entity, target: any, speed: number, stop: number, until: number }>} */
const movers = new Map();
/** @param {import("@minecraft/server").Entity} e @param {any} target entidad, punto o función que da un punto */
function moveTo(e, target, speed, ticks, stop) {
  movers.set(e.id, { e, target, speed, stop, until: now() + ticks });
}
/** @param {import("@minecraft/server").Entity} e */
function stopMove(e) {
  if (!movers.delete(e.id)) return;
  walkRec.delete(e.id);
  if (e.isValid) setRun(e, false);
}

/** Un punto detrás de mamá (un poco a un lado, para que dos hijas no choquen). */
function behind(mom, k) {
  const yaw = (mom.getRotation().y * Math.PI) / 180;
  const fx = -Math.sin(yaw);
  const fz = Math.cos(yaw);
  const side = k.id.charCodeAt(k.id.length - 1) % 2 ? 0.55 : -0.55;
  const m = mom.location;
  return { x: m.x - fx * 1.3 - fz * side, y: m.y, z: m.z - fz * 1.3 + fx * side };
}

/** ¿Mamá se está moviendo (o se movió hace menos de 1.5 s)? */
const momLast = new Map(); // mamá -> { x, z, t, movedAt }
function momMoving(mom, t) {
  const l = mom.location;
  let m = momLast.get(mom.id);
  if (!m) {
    momLast.set(mom.id, { x: l.x, z: l.z, t, movedAt: -999 });
    return false;
  }
  if (m.t !== t) {
    if (Math.hypot(l.x - m.x, l.z - m.z) > 1.5) {
      m.movedAt = t;
      m.x = l.x;
      m.z = l.z;
      m.t = t;
    } else if (t - m.t > 40) {
      // Se movió poquito en 2 s: no está caminando. Nuevo punto de partida.
      m.x = l.x;
      m.z = l.z;
      m.t = t;
    }
  }
  return t - m.movedAt < 40;
}

/** La IA de la hija: jugando (pasea sola) o quieta (la mueve el script). */
const kidBusyAI = new Set();
function kidFree(k, on) {
  if (on) {
    if (!kidBusyAI.delete(k.id)) return;
    stopMove(k);
    if (k.getProperty("waifus:quieta") === 0) k.triggerEvent("waifus:jugar");
  } else if (!kidBusyAI.has(k.id)) {
    kidBusyAI.add(k.id);
    k.triggerEvent("waifus:quedarse");
  }
}
/** Se levanta sin volver a pasear sola (la sigue moviendo el script). */
function kidStand(k) {
  if (k.getProperty("waifus:quieta") !== 0) k.setProperty("waifus:quieta", 0);
  kidBusyAI.add(k.id);
  k.triggerEvent("waifus:quedarse");
}

/** Mamá deja de seguirte/pasear mientras el script la mueve. */
const heldMoms = new Set();
function momHold(mom, on) {
  if (on) {
    if (heldMoms.has(mom.id)) return;
    heldMoms.add(mom.id);
    mom.triggerEvent("waifus:pausar");
    mom.setDynamicProperty("waifus:pausada", true);
  } else {
    if (!heldMoms.delete(mom.id)) return;
    mom.triggerEvent("waifus:reanudar");
    mom.setDynamicProperty("waifus:pausada", undefined);
    setRun(mom, false);
  }
}
/** Si el mundo se recargó a media persecución o con las niñas en el regazo, la deja normal. */
function momRecover(mom) {
  if (!heldMoms.has(mom.id) && mom.getDynamicProperty("waifus:pausada") === true) {
    mom.setDynamicProperty("waifus:pausada", undefined);
    mom.triggerEvent("waifus:reanudar");
    setRun(mom, false);
  }
  if (!lapMoms.has(mom.id) && mom.getDynamicProperty("waifus:regazo") === true) lapOff(mom);
  syncCarry(mom);
}

// --- Cargar a las hijas (1 en cuna, 2 una en cada brazo, o en el regazo) -----------------
const lapMoms = new Set(); // mamás sentadas a la mesa con las niñas en el regazo
const lapKids = new Map(); // hija -> mamá en cuyo regazo está
const toLap = new Set(); // hijas caminando hacia el regazo de mamá
function momRiders(mom) {
  try {
    return (mom.getComponent("minecraft:rideable")?.getRiders() ?? []).filter((r) => r.typeId === HIJA);
  } catch {
    return [];
  }
}
/** Pose de mamá y de cada niña según cuántas lleva. */
function syncCarry(mom) {
  if (!mom || !mom.isValid) return;
  const riders = momRiders(mom);
  const n = riders.length;
  const lap = lapMoms.has(mom.id);
  let carga = n === 0 ? 0 : lap ? 3 : n === 1 ? 1 : 2;
  if (n === 0 && bedState.get(mom.id)?.phase === "duerme" && mom.getProperty("waifus:carga") === 4) carga = 4; // abrazando en la cama
  try {
    if (mom.getProperty("waifus:carga") !== carga) mom.setProperty("waifus:carga", carga);
  } catch {
    // ignorar
  }
  for (const r of riders) {
    try {
      if (r.getProperty("waifus:pose") !== carga) r.setProperty("waifus:pose", carga);
    } catch {
      // ignorar
    }
  }
}
function pickUp(mom, k) {
  let ok = false;
  try {
    ok = mom.getComponent("minecraft:rideable")?.addRider(k) === true;
  } catch {
    ok = false;
  }
  if (ok) {
    syncCarry(mom);
    system.runTimeout(() => syncCarry(mom), 1);
  }
  return ok;
}
function lapOn(mom) {
  if (lapMoms.has(mom.id)) return;
  for (const r of momRiders(mom)) dropKid(r);
  lapMoms.add(mom.id);
  mom.triggerEvent("waifus:regazo_si");
  mom.setDynamicProperty("waifus:regazo", true);
}
function lapOff(mom) {
  for (const [kid, m] of lapKids) {
    if (m !== mom.id) continue;
    lapKids.delete(kid);
    const k = world.getEntity(kid);
    if (k && k.isValid) {
      dropKid(k);
      kidFree(k, true);
      playAt.set(k.id, now() + 60);
    }
  }
  for (const r of momRiders(mom)) dropKid(r);
  lapMoms.delete(mom.id);
  mom.triggerEvent("waifus:regazo_no");
  mom.setDynamicProperty("waifus:regazo", undefined);
  system.runTimeout(() => syncCarry(mom), 1);
}

// --- Mamá persigue a su hija y la trae de vuelta contigo --------------------------------
const gameCheck = new Map(); // mamá -> tick en que puede haber travesura o escondidas
const ESCAPE_LINES = ["¡Jijiji! ¡Me voy a explorar!", "¡Atrápame, mamá!", "¡Mira, una mariposa! ¡Voy por ella!"];
const KID_TIRED = ["*jadea* ...¡me cansé! ¡Jijiji!", "¡Ya no puedo correr más!"];

/** @param {import("@minecraft/server").Entity} mom */
/** Mamá suelta todo para ir por su hija. */
function momDropAll(mom) {
  if (fishActive.has(mom.id)) fishStop(mom);
  if (seated.has(mom.id)) unseat(mom);
  if (bedState.has(mom.id)) bedLeave(mom);
  campRelease(mom);
  fighting.delete(mom.id); // las peleas de broma pescando sí las deja
  if (getState(mom) === ST_SLEEP) wakeUp(mom);
  if (getState(mom) !== ST_IDLE) mom.setProperty(STATE, ST_IDLE);
  busyUntil.set(mom.id, 0);
  if (mom.getProperty(SITTING) === true) mom.triggerEvent("waifus:stand");
  sleepPose.delete(mom.id);
}
function momCanFetch(mom) {
  return (
    isTamed(mom) &&
    getState(mom) === ST_IDLE &&
    !inCombat(mom) &&
    !fishActive.has(mom.id) &&
    !fighting.has(mom.id) &&
    !fetchingMoms.has(mom.id) &&
    !games.has(mom.id) &&
    !bedState.has(mom.id) &&
    (rageUntil.get(mom.id) ?? 0) <= now() &&
    !ridingOn(mom)
  );
}

/** Un lugar donde pararse cerca de (x, y, z): pies y cabeza libres, suelo firme. */
function standAt(dim, x, y, z) {
  for (const dy of [0, 1, -1]) {
    const fy = Math.floor(y) + dy;
    try {
      const feet = dim.getBlock({ x: Math.floor(x), y: fy, z: Math.floor(z) });
      const head = dim.getBlock({ x: Math.floor(x), y: fy + 1, z: Math.floor(z) });
      const below = dim.getBlock({ x: Math.floor(x), y: fy - 1, z: Math.floor(z) });
      if (feet && head && below && !solid(feet) && !solid(head) && !feet.isLiquid && (solid(below) || below.typeId.includes("slab") || below.typeId.startsWith("waifus:")))
        return { x, y: fy, z };
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/** @param {import("@minecraft/server").Entity} k @param {import("@minecraft/server").Entity} mom @param {boolean} prank se va a explorar a propósito */
function startChase(k, mom, owner, t, prank) {
  const momSeat = seated.get(mom.id);
  const sat = mom.getProperty(SITTING) === true;
  if (momSeat) {
    seated.delete(mom.id);
    lapOff(mom);
  }
  if (sat || momSeat) mom.triggerEvent("waifus:stand");
  campRelease(mom);
  dropKid(k);
  stopMove(k);
  kidStand(k);
  momHold(mom, true);
  fetchingMoms.add(mom.id);
  fetches.set(k.id, {
    mom: mom.id,
    phase: prank ? "escapa" : "persigue",
    home: { ...mom.location },
    momSeat,
    sat,
    owner: owner?.id,
    start: t,
    tiredAt: t + rnd(120, 200),
    until: t + 1200,
    dir: Math.random() * Math.PI * 2,
  });
  const cfg = WAIFUS[mom.typeId];
  if (owner && dist(owner.location, k.location) < 24) {
    owner.onScreenDisplay.setActionBar(prank ? `§d${kidName(k)}: §f${pick(ESCAPE_LINES)}` : `${cfg.color}${cfg.name}: §f${pick(FETCH_LINES)}`);
  }
}

/** Termina la persecución. Si `putBack`, mamá la baja (y si estaban a la mesa, se vuelve a sentar). */
function endFetch(kidId, putBack) {
  const f = fetches.get(kidId);
  if (!f) return;
  fetches.delete(kidId);
  fetchingMoms.delete(f.mom);
  const mom = world.getEntity(f.mom);
  const k = world.getEntity(kidId);
  if (k && k.isValid) {
    setRun(k, false);
    dropKid(k);
    kidFree(k, true);
    if (k.getProperty("waifus:quieta") === 0) k.triggerEvent("waifus:jugar");
    carryCd.set(k.id, now() + 600);
    playAt.set(k.id, now() + 100);
  }
  if (!mom || !mom.isValid) return;
  setRun(mom, false);
  momHold(mom, false);
  if (!putBack || !k || !k.isValid) return;
  // Mamá vuelve a su silla (la mesa sienta a la niña en su regazo) o a sentarse si la tenías esperando.
  const chairFree = f.momSeat && ![...seated.values()].some((s) => s.chair === f.momSeat.chair);
  if (chairFree && !seated.has(mom.id)) {
    mom.triggerEvent("waifus:sit");
    try {
      mom.teleport(f.momSeat.loc, { facingLocation: f.momSeat.table });
    } catch {
      // ignorar
    }
    seated.set(mom.id, f.momSeat);
  } else if (f.sat) mom.triggerEvent("waifus:sit");
  const cfg = WAIFUS[mom.typeId];
  const owner = typeof f.owner === "string" ? world.getAllPlayers().find((p) => p.id === f.owner) : undefined;
  hearts(k, 2);
  if (owner && dist(owner.location, mom.location) < 20) owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${pick(PUTBACK_LINES)}`);
}

function chaseTick(t) {
  for (const [kidId, f] of fetches) {
    const k = world.getEntity(kidId);
    const mom = world.getEntity(f.mom);
    if (!k || !k.isValid || !mom || !mom.isValid || t > f.until || inCombat(mom) || kidScared.has(kidId)) {
      endFetch(kidId, false);
      continue;
    }
    const owner = typeof f.owner === "string" ? world.getAllPlayers().find((p) => p.id === f.owner) : undefined;
    const cfg = WAIFUS[mom.typeId];
    if (f.phase === "escapa") {
      // Se va a explorar; cuando ya se alejó, mamá sale tras ella.
      const l = k.location;
      walkTo(k, { x: l.x + Math.cos(f.dir) * 3, y: l.y, z: l.z + Math.sin(f.dir) * 3 }, 0.17);
      setRun(k, true);
      if (dist(mom.location, l) > 7 || t - f.start > 120) {
        f.phase = "persigue";
        f.tiredAt = t + rnd(100, 180);
        if (owner && dist(owner.location, mom.location) < 24) owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${pick(FETCH_LINES)}`);
      }
      continue;
    }
    if (f.phase === "persigue") {
      // Mamá corre más rápido que la niña, que huye riéndose hasta cansarse.
      const d = walkTo(mom, k.location, 0.25, 0.9);
      setRun(mom, true);
      if (t < f.tiredAt) {
        const l = k.location;
        const ax = l.x - mom.location.x;
        const az = l.z - mom.location.z;
        const a = Math.hypot(ax, az) || 1;
        const wob = Math.sin(t / 9) * 0.8;
        walkTo(k, { x: l.x + (ax / a) * 2 - (az / a) * wob, y: l.y, z: l.z + (az / a) * 2 + (ax / a) * wob }, 0.17);
        setRun(k, true);
        if (t % 25 === 0) particle(k.dimension, "minecraft:note_particle", { x: l.x, y: l.y + 1.2, z: l.z });
      } else {
        if (t === f.tiredAt && owner && dist(owner.location, k.location) < 24) owner.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(KID_TIRED)}`);
        walkTo(k, k.location, 0, 1);
        setRun(k, false);
      }
      if (d > 1.4) continue;
      if (!pickUp(mom, k)) {
        endFetch(kidId, false);
        continue;
      }
      setRun(k, false);
      f.phase = "regresa";
      hearts(mom, 3);
      sound(mom.dimension, "random.pop", mom.location, 0.6, 1.6);
      if (owner && dist(owner.location, mom.location) < 24) {
        owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${pick(CAUGHT_LINES)}  §d${kidName(k)}: §f${pick(KID_CAUGHT)}`);
      }
      continue;
    }
    // Con la niña en brazos, de regreso contigo (o a donde estaba si no estás).
    if (!ridingOn(k)) {
      endFetch(kidId, false);
      continue;
    }
    const home = owner && dist(owner.location, mom.location) < 64 ? owner.location : f.home;
    const d = walkTo(mom, home, 0.21, owner ? 2.4 : 0.6);
    setRun(mom, d > (owner ? 2.4 : 0.6));
    if (d <= (owner ? 2.4 : 0.6)) endFetch(kidId, true);
  }
}

// --- Escondidas -----------------------------------------------------------------------
/** @type {Map<string, any>} mamá -> juego */
const games = new Map();
/** @type {Map<string, { mom: string, spot: import("@minecraft/server").Vector3, hidden: boolean, found: boolean, since: number }>} */
const hiding = new Map();
const SEEK_START = ["¡Juguemos a las escondidas! Cuento hasta 30... ¡1, 2, 3...!", "¡A esconderse, niñas! Mamá cuenta hasta 30.", "¡Escondidas! Cierro los ojos... ¡1, 2, 3...!"];
const KID_HIDE = ["¡Jijiji, a esconderme!", "¡No me vas a encontrar!", "¡Shhh! ¡Papá, no le digas dónde estoy!"];
const SEEK_GO = ["...28, 29, ¡30! ¡Lista o no, ahí voy!", "¡30! ¿Dónde estarán mis niñas~?", "¡Ahí voy! ¡Más vale que estén bien escondidas!"];
const SEEK_FOUND = ["¡Te encontré, {k}!", "¡Ajá! ¡Ahí estás, {k}!", "¡Te vi, {k}! ¿Creíste que no te encontraría?"];
const KID_FOUND = ["¡Noo! ¡Me encontraste!", "¡Jijiji! ¡Otra vez, otra vez!", "¡Hiciste trampa, mamá!"];
const SEEK_DANGER = ["¡¿Un monstruo?! ¡Niñas, salgan ya, vengan con mamá!", "¡Se acabó el juego! ¡Hay peligro, vengan!"];
const SEEK_RESCUE = ["¡Te tengo, {k}! Arriba, mi amor, mamá te cuida.", "¡{k}! Ven a mis brazos, rápido."];
const SEEK_END = ["¡Las encontré a todas! ¡Mamá gana!", "¡Qué buenas escondiéndose! Mamá casi no las encuentra."];

/** Suelo donde pararse (sin subir árboles ni bajar a cuevas). */
function groundAt(dim, x, y, z) {
  const bx = Math.floor(x);
  const bz = Math.floor(z);
  for (let dy = 2; dy >= -4; dy--) {
    const fy = Math.floor(y) + dy;
    try {
      const below = dim.getBlock({ x: bx, y: fy - 1, z: bz });
      const feet = dim.getBlock({ x: bx, y: fy, z: bz });
      const head = dim.getBlock({ x: bx, y: fy + 1, z: bz });
      if (!below || !feet || !head) return undefined;
      if (solid(below) && !below.isLiquid && !solid(feet) && !feet.isLiquid && !solid(head)) return { x: bx + 0.5, y: fy, z: bz + 0.5 };
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/** Un escondite a 8-30 bloques: detrás de un bloque, donde mamá no la vea. */
function hideSpot(mom) {
  const dim = mom.dimension;
  const c = mom.location;
  const eye = { x: c.x, y: c.y + 1.6, z: c.z };
  let fallback;
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 8 + Math.random() * 22;
    const g = groundAt(dim, c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r);
    if (!g) continue;
    const dx = g.x - eye.x;
    const dy = g.y + 0.5 - eye.y;
    const dz = g.z - eye.z;
    const d = Math.hypot(dx, dy, dz);
    let hit;
    try {
      hit = dim.getBlockFromRay(eye, { x: dx / d, y: dy / d, z: dz / d }, { maxDistance: d - 0.7, includeLiquidBlocks: false, includePassableBlocks: false });
    } catch {
      continue;
    }
    if (!hit) continue;
    // Pegadita a un bloque del lado de mamá: "detrás" de él.
    const h = Math.hypot(c.x - g.x, c.z - g.z) || 1;
    let wall;
    try {
      wall = dim.getBlock({ x: Math.floor(g.x + ((c.x - g.x) / h) * 0.9), y: g.y, z: Math.floor(g.z + ((c.z - g.z) / h) * 0.9) });
    } catch {
      wall = undefined;
    }
    if (solid(wall)) return g;
    fallback ??= g;
  }
  return fallback;
}

function startGame(mom, owner, t) {
  const kids = mom.dimension
    .getEntities({ type: HIJA, location: mom.location, maxDistance: 14 })
    .filter((k) => kidMom(k)?.id === mom.id && !kidScared.has(k.id) && !playerCarry.has(k.id) && !fetches.has(k.id) && !seated.has(k.id) && !lapKids.has(k.id));
  if (kids.length === 0) return false;
  const sat = mom.getProperty(SITTING) === true;
  if (sat) mom.triggerEvent("waifus:stand");
  campRelease(mom);
  momHold(mom, true);
  fetchingMoms.add(mom.id);
  games.set(mom.id, { kids: kids.map((k) => k.id), owner: owner?.id, phase: "cuenta", start: t, home: { ...mom.location }, sat, urgent: false, until: t + 600 + 2400 });
  for (const k of kids) {
    dropKid(k);
    stopMove(k);
    kidStand(k);
    hiding.set(k.id, { mom: mom.id, spot: hideSpot(mom) ?? { ...k.location }, hidden: false, found: false, since: t });
  }
  const cfg = WAIFUS[mom.typeId];
  if (owner) {
    owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${pick(SEEK_START)}  §d${kidName(kids[0])}: §f${pick(KID_HIDE)}`);
    sound(owner.dimension, "random.orb", owner.location, 0.5, 1.4);
  }
  return true;
}

/** La hija se sale del juego (por ejemplo, salió corriendo por un monstruo). */
function leaveGame(k) {
  const h = hiding.get(k.id);
  if (!h) return;
  hiding.delete(k.id);
  setRun(k, false);
  const g = games.get(h.mom);
  if (g) g.kids = g.kids.filter((id) => id !== k.id);
}

function endGame(momId) {
  const g = games.get(momId);
  if (!g) return;
  games.delete(momId);
  fetchingMoms.delete(momId);
  const mom = world.getEntity(momId);
  for (const id of g.kids) {
    hiding.delete(id);
    const k = world.getEntity(id);
    if (!k || !k.isValid) continue;
    setRun(k, false);
    if (ridingOn(k)) carryUntil.set(k.id, now() + 100);
    else {
      setQuieta(k, 0);
      kidFree(k, true);
      k.triggerEvent("waifus:jugar");
    }
    playAt.set(k.id, now() + 60);
  }
  if (!mom || !mom.isValid) return;
  setRun(mom, false);
  momHold(mom, false);
  if (g.sat && !inCombat(mom)) mom.triggerEvent("waifus:sit");
}

function gameTick(t) {
  for (const [momId, g] of games) {
    const mom = world.getEntity(momId);
    if (!mom || !mom.isValid || t > g.until) {
      endGame(momId);
      continue;
    }
    const owner = typeof g.owner === "string" ? world.getAllPlayers().find((p) => p.id === g.owner) : undefined;
    const kids = g.kids.map((id) => world.getEntity(id)).filter((k) => k && k.isValid && hiding.has(k.id));
    if (kids.length === 0) {
      endGame(momId);
      continue;
    }
    const cfg = WAIFUS[mom.typeId];
    const say = (text) => {
      if (owner && dist(owner.location, mom.location) < 40) owner.onScreenDisplay.setActionBar(text);
    };
    // Un monstruo pegado a mamá: pelea (y la persecución las traerá después).
    if (enemiesNear(mom, mom.location, 6, undefined).length > 0) {
      endGame(momId);
      continue;
    }
    // Algo hostil cerca de mamá o de una niña: se acaba el juego y mamá corre a buscarlas.
    if (!g.urgent && t % 10 === 0) {
      const danger = [mom, ...kids].some((e) =>
        e.dimension.getEntities({ location: e.location, maxDistance: 16, families: ["monster"] }).some((m) => !m.hasComponent("minecraft:is_tamed")),
      );
      if (danger) {
        g.urgent = true;
        g.phase = "busca";
        say(`${cfg.color}${cfg.name}: §c${pick(SEEK_DANGER)}`);
        sound(mom.dimension, "mob.wolf.growl", mom.location, 0.8, 1.4);
      }
    }
    if (g.phase === "cuenta") {
      // Mamá cuenta con los ojos tapados; las niñas corren a esconderse.
      for (const k of kids) {
        const h = hiding.get(k.id);
        if (!h || h.hidden) continue;
        const d = walkTo(k, h.spot, 0.2, 0.45);
        setRun(k, d > 0.45);
        if (d <= 0.45 || t - h.since > 320) {
          h.hidden = true;
          setRun(k, false);
          setQuieta(k, 1); // agachadita, escondida
        }
      }
      const n = Math.floor((t - g.start) / 20);
      if ((t - g.start) % 200 === 0 && n > 0 && n < 30) say(`${cfg.color}${cfg.name}: §7...${n}...`);
      if (t - g.start >= 600) {
        g.phase = "busca";
        say(`${cfg.color}${cfg.name}: §f${pick(SEEK_GO)}`);
      }
      continue;
    }
    if (g.phase === "busca") {
      // Las que ya encontró la siguen (o van en sus brazos si había peligro).
      for (const k of kids) {
        const h = hiding.get(k.id);
        if (!h?.found || ridingOn(k)) continue;
        const d = walkTo(k, behind(mom, k), 0.26, 0.6);
        setRun(k, d > 0.6);
      }
      const left = kids.filter((k) => !hiding.get(k.id)?.found).sort((a, b) => dist(a.location, mom.location) - dist(b.location, mom.location));
      if (left.length === 0) {
        g.phase = "vuelve";
        if (!g.urgent) say(`${cfg.color}${cfg.name}: §f${pick(SEEK_END)}`);
        continue;
      }
      const k = left[0];
      const d = walkTo(mom, k.location, g.urgent ? 0.3 : 0.19, 1.2);
      setRun(mom, d > 1.2);
      if (d > 1.5) continue;
      const h = hiding.get(k.id);
      if (!h) continue;
      h.found = true;
      if (g.urgent && pickUp(mom, k)) {
        say(`${cfg.color}${cfg.name}: §f${pick(SEEK_RESCUE).replaceAll("{k}", kidName(k))}`);
        hearts(mom, 2);
      } else {
        kidStand(k);
        try {
          k.applyImpulse({ x: 0, y: 0.45, z: 0 });
        } catch {
          // ignorar
        }
        particle(k.dimension, "minecraft:note_particle", { x: k.location.x, y: k.location.y + 1.2, z: k.location.z });
        say(`${cfg.color}${cfg.name}: §f${pick(SEEK_FOUND).replaceAll("{k}", kidName(k))}  §d${kidName(k)}: §f${pick(KID_FOUND)}`);
        sound(k.dimension, "random.pop", k.location, 0.6, 1.8);
      }
      continue;
    }
    // De regreso contigo (o a donde estaban), con las niñas detrás o en brazos.
    for (const k of kids) {
      if (ridingOn(k)) continue;
      const d = walkTo(k, behind(mom, k), 0.26, 0.6);
      setRun(k, d > 0.6);
    }
    const home = owner && dist(owner.location, mom.location) < 64 ? owner.location : g.home;
    const stopAt = owner ? 2.5 : 0.8;
    const d = walkTo(mom, home, g.urgent ? 0.26 : 0.2, stopAt);
    setRun(mom, d > stopAt);
    if (d <= stopAt) endGame(momId);
  }
}

// Cada tick: persecuciones, escondidas y los pasos pedidos por kidTick.
system.runInterval(() => {
  if (fetches.size === 0 && games.size === 0 && movers.size === 0) return;
  const t = now();
  try {
    if (fetches.size) chaseTick(t);
    if (games.size) gameTick(t);
    for (const [id, m] of movers) {
      const e = m.e;
      if (!e.isValid || t > m.until || ridingOn(e)) {
        movers.delete(id);
        walkRec.delete(id);
        if (e.isValid) setRun(e, false);
        continue;
      }
      const to = typeof m.target === "function" ? m.target() : "location" in m.target ? (m.target.isValid ? m.target.location : undefined) : m.target;
      if (!to) {
        stopMove(e);
        continue;
      }
      const d = walkTo(e, to, m.speed, m.stop);
      setRun(e, d > m.stop);
    }
  } catch (err) {
    const key = "familia-mov" + String(err).split("\n")[0];
    if (!reported.has(key)) {
      reported.add(key);
      console.warn(`[Waifus] Error moviendo a la familia: ${err && err.stack ? err.stack : err}`);
    }
  }
}, 1);

// --- Mesa familiar ---------------------------------------------------------------
/** Busca un bloque por id cerca de un punto. */
function findBlocks(dim, c, r, h, id) {
  const out = [];
  for (let x = -r; x <= r; x++)
    for (let y = -h; y <= h; y++)
      for (let z = -r; z <= r; z++) {
        let b;
        try {
          b = dim.getBlock({ x: Math.floor(c.x) + x, y: Math.floor(c.y) + y, z: Math.floor(c.z) + z });
        } catch {
          continue;
        }
        if (b && b.typeId === id) out.push(b);
      }
  return out;
}

/** @param {import("@minecraft/server").Entity} e */
function unseat(e) {
  const s = seated.get(e.id);
  seated.delete(e.id);
  if (!s || !e.isValid) return;
  if (e.typeId === HIJA) setQuieta(e, 0);
  else {
    if (lapMoms.has(e.id)) lapOff(e);
    if (e.getProperty(SITTING) === true) e.triggerEvent("waifus:stand");
  }
}

/** @param {import("@minecraft/server").Player} p @param {number} t */
function tableTick(p, t) {
  const mine = [...seated].filter(([, s]) => s.pid === p.id);
  const still = ownerStillFor(p, t) >= 40;
  const table = still ? findBlocks(p.dimension, p.location, 3, 1, "waifus:mesa")[0] : undefined;
  const tablePos = table ? { x: table.x + 0.5, y: table.y + 0.5, z: table.z + 0.5 } : undefined;

  // Te alejaste de la mesa: todas se levantan.
  if (mine.length > 0 && mine.some(([, s]) => dist(p.location, s.loc) > 7)) {
    for (const [id] of mine) {
      const e = world.getEntity(id);
      if (e) unseat(e);
      else seated.delete(id);
    }
    return;
  }

  const chairs = !tablePos ? [] : findBlocks(p.dimension, tablePos, 3, 1, "waifus:silla");
  const taken = new Set([...seated.values()].map((s) => s.chair));
  // Las sillas donde está sentado un jugador tampoco están libres.
  if (tablePos) for (const a of p.dimension.getEntities({ type: ASIENTO, location: tablePos, maxDistance: 6 })) taken.add(chairKey(a.location));
  const free = chairs.filter((c) => !taken.has(`${c.x},${c.y},${c.z}`));
  if (free.length > 0) {
    const moms = p.dimension.getEntities({ families: ["waifu"], location: tablePos, maxDistance: 16 }).filter(
      (w) => WAIFUS[w.typeId] && isTamed(w) && ownerOf(w)?.id === p.id && getState(w) !== ST_SLEEP && !inCombat(w) && !fishActive.has(w.id) && !fetchingMoms.has(w.id) && !bedState.has(w.id) && w.getProperty(SITTING) !== true,
    );
    const atTable = new Set([...moms.map((w) => w.id), ...[...seated].filter(([, s]) => s.pid === p.id).map(([id]) => id)]);
    const family = [
      ...moms,
      // Solo las hijas cuya mamá no está a la mesa ocupan una silla.
      ...p.dimension
        .getEntities({ families: ["waifu_hija"], location: tablePos, maxDistance: 16 })
        .filter((k) => kidOwner(k)?.id === p.id && !kidScared.has(k.id) && !playerCarry.has(k.id) && !fetches.has(k.id) && !hiding.has(k.id) && !lapKids.has(k.id) && !atTable.has(String(k.getDynamicProperty(MADRE_PROP)))),
    ].filter((e) => !seated.has(e.id));
    let first = mine.length === 0;
    for (const c of free) {
      if (family.length === 0) break;
      const seat = { x: c.x + 0.5, y: c.y + 0.63, z: c.z + 0.5 };
      if (!tablePos) break;
      family.sort((a, b) => dist(a.location, seat) - dist(b.location, seat));
      const e = family.shift();
      if (e.typeId === HIJA) {
        dropKid(e);
        setQuieta(e, 1);
      } else {
        campRelease(e);
        e.triggerEvent("waifus:sit");
      }
      try {
        e.teleport(seat, { facingLocation: tablePos });
      } catch {
        // ignorar
      }
      seated.set(e.id, { loc: seat, chair: `${c.x},${c.y},${c.z}`, pid: p.id, table: tablePos });
      if (first) {
        first = false;
        p.onScreenDisplay.setActionBar("§6🍽 ¡Hora de comer en familia!");
        sound(p.dimension, "random.orb", p.location, 0.6, 1.2);
      }
    }
  }

  // Se quedan en su silla y platican.
  const now2 = [...seated].filter(([, s]) => s.pid === p.id);
  for (const [id, s] of now2) {
    const e = world.getEntity(id);
    if (!e || !e.isValid) {
      seated.delete(id);
      continue;
    }
    if (e.typeId !== HIJA && (inCombat(e) || campDanger(e))) {
      unseat(e);
      continue;
    }
    if (dist(e.location, s.loc) > 0.4) {
      try {
        e.teleport(s.loc, { facingLocation: s.table });
      } catch {
        // ignorar
      }
    }
  }
  // Las hijas, en el regazo de su mamá (caminan hasta ella y mamá las sube).
  for (const [id] of now2) {
    const mom = world.getEntity(id);
    if (!mom || !mom.isValid || mom.typeId === HIJA) continue;
    const kids = mom.dimension
      .getEntities({ type: HIJA, location: mom.location, maxDistance: 16 })
      .filter((k) => kidMom(k)?.id === mom.id && !kidScared.has(k.id) && !playerCarry.has(k.id) && !fetches.has(k.id) && !hiding.has(k.id) && !seated.has(k.id));
    if (kids.length === 0) continue;
    if (!lapMoms.has(mom.id)) {
      lapOn(mom); // el regazo queda listo para la siguiente vuelta
      continue;
    }
    for (const k of kids) {
      if (lapKids.get(k.id) === mom.id) continue;
      if (ridingOn(k)?.id === mom.id) {
        lapKids.set(k.id, mom.id);
        syncCarry(mom);
        continue;
      }
      if (dist(k.location, mom.location) < 1.8) {
        dropKid(k);
        stopMove(k);
        toLap.delete(k.id);
        setQuieta(k, 0);
        if (pickUp(mom, k)) {
          lapKids.set(k.id, mom.id);
          if (Math.random() < 0.5) p.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f¡Yo me siento con mamá!`);
        }
      } else {
        toLap.add(k.id);
        kidFree(k, false);
        moveTo(k, mom, 0.25, 14, 1.0);
      }
    }
  }
  // Comen de los platos que tengan enfrente (las niñas, desde el regazo de mamá).
  const lapHere = [...lapKids].filter(([, m]) => seated.get(m)?.pid === p.id).map(([kid, m]) => /** @type {[string, any]} */ ([kid, seated.get(m)]));
  for (const [id, s] of [...now2, ...lapHere]) {
    if (t < (eatAt.get(id) ?? t + 1)) {
      if (!eatAt.has(id)) eatAt.set(id, t + rnd(100, 240));
      continue;
    }
    eatAt.set(id, t + rnd(300, 500));
    const e = world.getEntity(id);
    if (e && e.isValid) familyEats(e, s.loc, p);
  }

  const talkers = [...now2, ...lapHere];
  if (talkers.length >= 2 && t >= (tableTalk.get(p.id) ?? t + 1)) {
    const [id] = pick(talkers);
    const e = world.getEntity(id);
    if (e) {
      const cfg = WAIFUS[e.typeId];
      const who = cfg ? `${cfg.color}${cfg.name}` : `§d${kidName(e)}`;
      p.onScreenDisplay.setActionBar(`${who}: §f${pick(e.typeId === HIJA ? PLAY_LINES.concat(TABLE_LINES) : TABLE_LINES)}`);
      if (cfg) gainAff(e, 1);
    }
  }
  if (!tableTalk.has(p.id) || t >= (tableTalk.get(p.id) ?? 0)) tableTalk.set(p.id, t + rnd(240, 400));
}

system.runInterval(() => {
  const t = now();
  for (const id of ["overworld", "nether", "the_end"]) {
    for (const k of world.getDimension(id).getEntities({ type: HIJA })) {
      try {
        kidTick(k, t);
      } catch (err) {
        reportError(k, err);
      }
    }
  }
  rageEnd(t);
  if (t % 20 < 10) {
    for (const p of world.getAllPlayers()) {
      try {
        birthTick(p);
        tableTick(p, t);
      } catch (err) {
        const key = "familia" + String(err).split("\n")[0];
        if (!reported.has(key)) {
          reported.add(key);
          console.warn(`[Waifus] Error en familia: ${err && err.stack ? err.stack : err}`);
        }
      }
    }
  }
}, 10);

// Prueba: /scriptevent waifus:hija  -> la waifu domada más cercana tiene una hija ya (sin anillo ni espera).
system.afterEvents.scriptEventReceive.subscribe(({ id, sourceEntity }) => {
  if (id !== "waifus:hija" || !sourceEntity || sourceEntity.typeId !== "minecraft:player") return;
  const p = /** @type {import("@minecraft/server").Player} */ (sourceEntity);
  const w = p.dimension
    .getEntities({ families: ["waifu"], location: p.location, maxDistance: 8 })
    .filter((e) => WAIFUS[e.typeId] && isTamed(e) && ownerOf(e)?.id === p.id)
    .sort((a, b) => dist(a.location, p.location) - dist(b.location, p.location))[0];
  if (!w) return p.sendMessage("§e[Waifus] Acércate (8 bloques) a una waifu domada por ti.");
  if (NO_HIJAS.has(w.typeId)) return p.sendMessage(`§e[Waifus] ${WAIFUS[w.typeId].name} es menor en su serie: no tiene hijas, pero juega con las de las demás.`);
  if (Number(w.getDynamicProperty(HIJAS_PROP) ?? 0) >= MAX_HIJAS) return p.sendMessage(`§e[Waifus] ${WAIFUS[w.typeId].name} ya tiene ${MAX_HIJAS} hijas.`);
  spawnDaughter(w, p);
});

// --- Disparos de las waifus que pelean a distancia ---------------------------------------
const DISPARO = "waifus:disparo";
/** Estela de cada una. */
const SHOT_TRAIL = {
  "waifus:megumin": "waifu:megumin_chispazo",
  "waifus:citlali": "waifu:cit_escarcha",
  "waifus:columbina": "waifu:col_pluma",
  "waifus:ganyu": "waifu:ganyu_flecha",
  "waifus:kurumi": "waifu:kurumi_bala",
  "waifus:kurumi_clone": "waifu:kurumi_bala",
  "waifus:mona": "waifu:mona_burbuja",
  "waifus:rias": "waifu:rias_estela",
  "waifus:yae_miko": "waifu:yae_chispa",
};
/** Daño del disparo normal (el mismo que su golpe). */
const SHOT_DMG = {
  "waifus:megumin": 5,
  "waifus:citlali": 6,
  "waifus:columbina": 6,
  "waifus:ganyu": 5,
  "waifus:kurumi": 6,
  "waifus:kurumi_clone": 6,
  "waifus:mona": 6,
  "waifus:rias": 8,
  "waifus:yae_miko": 6,
};
const SHOT_SND = { "waifus:ganyu": ["random.bow", 1.2], "waifus:kurumi": ["firework.blast", 1.6], "waifus:kurumi_clone": ["firework.blast", 1.4] };
/** @type {Map<string, { e: import("@minecraft/server").Entity, type: string | undefined, until: number }>} */
const shots = new Map();

world.afterEvents.entitySpawn.subscribe(({ entity }) => {
  if (entity.typeId !== DISPARO) return;
  let w;
  try {
    w = entity.getComponent("minecraft:projectile")?.owner;
  } catch {
    w = undefined;
  }
  shots.set(entity.id, { e: entity, type: w?.typeId, until: now() + 60 });
  if (w && w.isValid) {
    const [snd, pitch] = SHOT_SND[w.typeId] ?? ["mob.blaze.shoot", 1.7];
    sound(w.dimension, snd, w.location, 0.5, pitch);
    const fx = FX[w.typeId];
    if (fx) particle(w.dimension, "waifu:" + fx.cast, front(w, 0.7));
  }
});

// La estela del disparo (y se borra si no le pegó a nada).
system.runInterval(() => {
  if (shots.size === 0) return;
  const t = now();
  for (const [id, s] of shots) {
    if (!s.e.isValid) {
      shots.delete(id);
      continue;
    }
    if (t > s.until) {
      shots.delete(id);
      try {
        s.e.remove();
      } catch {
        // ignorar
      }
      continue;
    }
    if (!s.type) {
      try {
        s.type = s.e.getComponent("minecraft:projectile")?.owner?.typeId;
      } catch {
        // ignorar
      }
    }
    try {
      particle(s.e.dimension, (s.type && SHOT_TRAIL[s.type]) ?? "minecraft:basic_crit_particle", s.e.location);
    } catch {
      // ignorar
    }
  }
}, 1);

/** ¿Es aliada de quien disparó? (No se lastiman entre ellas, ni a ti si es tuya.) */
function shotAlly(w, e) {
  if (WAIFUS[e.typeId] || e.typeId === HIJA || e.typeId === CLONE || e.typeId === ASIENTO) return true;
  if (e.hasComponent("minecraft:is_tamed")) return true;
  if (e.typeId === "minecraft:player") return WAIFUS[w.typeId] ? isTamed(w) : true;
  return false;
}

world.afterEvents.projectileHitEntity.subscribe((ev) => {
  let mine = false;
  try {
    mine = ev.projectile.typeId === DISPARO;
  } catch {
    mine = false;
  }
  if (!mine) return;
  const w = ev.source;
  const hit = ev.getEntityHit()?.entity;
  if (!w || !w.isValid || !hit || !hit.isValid || hit.id === w.id || shotAlly(w, hit)) return;
  damage(w, hit, SHOT_DMG[w.typeId] ?? 5, EntityDamageCause.projectile);
  markEnemy(w, hit);
  if (WAIFUS[w.typeId]) {
    colWake(w, hit);
    monaOnHit(w, hit);
  }
});

// Pruebas:
//   /scriptevent waifus:escondite  -> la mamá más cercana juega a las escondidas con sus hijas.
//   /scriptevent waifus:travesura  -> la hija más cercana se va a explorar y su mamá la persigue.
system.afterEvents.scriptEventReceive.subscribe(({ id, sourceEntity }) => {
  if ((id !== "waifus:escondite" && id !== "waifus:travesura") || !sourceEntity || sourceEntity.typeId !== "minecraft:player") return;
  const p = /** @type {import("@minecraft/server").Player} */ (sourceEntity);
  const t = now();
  const kids = p.dimension
    .getEntities({ type: HIJA, location: p.location, maxDistance: 16 })
    .filter((k) => kidOwner(k)?.id === p.id && kidMom(k))
    .sort((a, b) => dist(a.location, p.location) - dist(b.location, p.location));
  const k = kids[0];
  const mom = k && kidMom(k);
  if (!k || !mom) return p.sendMessage("§e[Waifus] Acércate (16 bloques) a una de tus hijas con su mamá cerca.");
  if (fetches.has(k.id) || games.has(mom.id)) return p.sendMessage("§e[Waifus] Ya están jugando.");
  if (seated.has(mom.id)) unseat(mom);
  if (id === "waifus:escondite") {
    if (!startGame(mom, p, t)) p.sendMessage("§e[Waifus] Ahora no pueden jugar (¿hay monstruos cerca?).");
  } else startChase(k, mom, p, t, true);
});

// --- Camas: de noche cada waifu va a su cama; las mamás llevan a sus hijas y duermen juntas ----
const BEDS_PROP = "waifus:camas";
/** Hacia dónde mira el pie de la cama (hacia quien la puso). La cabecera queda del lado contrario. */
const BED_FRONT = { north: { x: 0, z: -1 }, south: { x: 0, z: 1 }, east: { x: 1, z: 0 }, west: { x: -1, z: 0 } };
/** @type {Map<string, { key: string, phase: string, since: number, sat?: boolean }>} waifu -> su cama */
const bedState = new Map();
const BED_GO = ["¡A la cama! Hoy duermo en la camita rosa~", "*bosteza* ...me voy a dormir, ¿sí?", "Buenas noches~ no tardes en acostarte tú también."];
const BED_KIDS = ["¡Niñas, a dormir! Vengan con mamá~", "Hora de la camita, mis amores. Arriba~", "¿Quién tiene sueñito? ¡Vamos a la cama!"];

/** @returns {[string, number, number, number, number, number][]} [dim, x, y, z del pie, cabecera x, cabecera z] */
function beds() {
  try {
    const v = world.getDynamicProperty(BEDS_PROP);
    return typeof v === "string" ? JSON.parse(v) : [];
  } catch {
    return [];
  }
}
function saveBeds(list) {
  world.setDynamicProperty(BEDS_PROP, JSON.stringify(list.slice(-128)));
}
const bedKey = (e) => `${e[0]}|${e[1]}|${e[2]}|${e[3]}`;
function addBed(dimId, foot, h) {
  const list = beds().filter((e) => !(e[0] === dimId && e[1] === foot.x && e[2] === foot.y && e[3] === foot.z));
  list.push([dimId, foot.x, foot.y, foot.z, h.x, h.z]);
  saveBeds(list);
}
function removeBed(dimId, foot) {
  saveBeds(beds().filter((e) => !(e[0] === dimId && e[1] === foot.x && e[2] === foot.y && e[3] === foot.z)));
}
/** La cama (si sigue ahí). @param {import("@minecraft/server").Dimension} dim */
function bedInfo(e, dim) {
  try {
    const b = dim.getBlock({ x: e[1], y: e[2], z: e[3] });
    if (b && b.typeId !== "waifus:cama") {
      removeBed(e[0], { x: e[1], y: e[2], z: e[3] });
      return undefined;
    }
  } catch {
    // chunk sin cargar: se queda en la lista
  }
  return { key: bedKey(e), foot: { x: e[1], y: e[2], z: e[3] }, h: { x: e[4], z: e[5] } };
}
function bedGet(key, dim) {
  const e = beds().find((x) => bedKey(x) === key);
  return e && e[0] === dim.id ? bedInfo(e, dim) : undefined;
}
// --- Cama tipo aldeano: cada waifu elige su cama; de noche va sola y duerme hasta que amanece ---
const MY_BED = "waifus:micama"; // la cama que eligió (clave "dim|x|y|z")
const bedScanAt = new Map(); // zona -> tick del último escaneo
/** Busca Camas Waifu alrededor de un punto y anota las que falten en la lista. */
function scanBeds(dim, l) {
  const t = now();
  const zone = `${dim.id}|${Math.floor(l.x / 16)}|${Math.floor(l.z / 16)}`;
  if (t - (bedScanAt.get(zone) ?? -9999) < 200) return;
  bedScanAt.set(zone, t);
  const x = Math.floor(l.x);
  const y = Math.floor(l.y);
  const z = Math.floor(l.z);
  let found;
  try {
    found = dim.getBlocks(new BlockVolume({ x: x - 24, y: y - 6, z: z - 24 }, { x: x + 24, y: y + 6, z: z + 24 }), { includeTypes: ["waifus:cama"] }, true);
  } catch {
    return;
  }
  const known = new Set(beds().map(bedKey));
  for (const loc of found.getBlockLocationIterator()) {
    let b;
    try {
      b = dim.getBlock(loc);
    } catch {
      continue;
    }
    if (!b || b.typeId !== "waifus:cama") continue;
    const perm = /** @type {any} */ (b.permutation);
    if (perm.getState("waifus:cabecera") === true) continue;
    const f = BED_FRONT[String(perm.getState("minecraft:cardinal_direction") ?? "north")] ?? BED_FRONT.north;
    if (!known.has(`${dim.id}|${b.x}|${b.y}|${b.z}`)) addBed(dim.id, b.location, { x: -f.x, z: -f.z });
  }
}
/** Camas que ya eligieron otras waifus (cargadas en el mundo). */
function takenBeds(w) {
  const taken = new Set([...bedState].filter(([id]) => id !== w.id).map(([, s]) => s.key));
  for (const o of w.dimension.getEntities({ families: ["waifu"], location: w.location, maxDistance: 96 })) {
    if (o.id === w.id) continue;
    const k = o.getDynamicProperty(MY_BED);
    if (typeof k === "string") taken.add(k);
  }
  return taken;
}
/** Su cama: la que ya eligió (si sigue ahí) o la libre más cercana, a 32 bloques. */
function myBed(w) {
  scanBeds(w.dimension, w.location);
  const mine = w.getDynamicProperty(MY_BED);
  if (typeof mine === "string") {
    const b = bedGet(mine, w.dimension);
    if (b && dist(w.location, { x: b.foot.x + 0.5, y: b.foot.y, z: b.foot.z + 0.5 }) < 64) return b;
    if (!b) w.setDynamicProperty(MY_BED, undefined);
  }
  const taken = takenBeds(w);
  let best;
  let bestD = 32;
  for (const e of beds()) {
    if (e[0] !== w.dimension.id || taken.has(bedKey(e))) continue;
    const d = dist({ x: e[1] + 0.5, y: e[2], z: e[3] + 0.5 }, w.location);
    if (d >= bestD) continue;
    const info = bedInfo(e, w.dimension);
    if (!info) continue;
    best = info;
    bestD = d;
  }
  if (best) {
    // Como los aldeanos: la elige y se la queda.
    w.setDynamicProperty(MY_BED, best.key);
    particle(w.dimension, "minecraft:villager_happy", { x: best.foot.x + 0.5, y: best.foot.y + 1, z: best.foot.z + 0.5 });
    const cfg = WAIFUS[w.typeId];
    const owner = ownerOf(w);
    if (cfg && owner && dist(owner.location, w.location) < 32) owner.sendMessage(`§d🛏 ${cfg.color}${cfg.name} §feligió una Cama Waifu como suya.`);
  }
  return best;
}
const bedWhy = new Map(); // waifu -> por qué no está en su cama (para /scriptevent waifus:camas)
const bedRetry = new Map(); // waifu -> no intenta ir a la cama antes de este tick (la despertaron)
/** Dónde se acuesta mamá (de lado, cabeza en la almohada) y dónde sus hijas, a cada lado. */
function bedSpots(bed) {
  const H = bed.h;
  const yaw = (Math.atan2(-H.z, -H.x) * 180) / Math.PI; // acostada de lado, el cuerpo va hacia su derecha: la cabeza queda en la almohada
  const r = (yaw * Math.PI) / 180;
  const f = { x: -Math.sin(r), z: Math.cos(r) }; // hacia donde mira, acostada
  const c = { x: bed.foot.x + 0.5, z: bed.foot.z + 0.5 };
  const y = bed.foot.y + 0.5625;
  return {
    rot: { x: 0, y: yaw },
    mom: { x: c.x - H.x * 0.45 - f.x * 0.1, y, z: c.z - H.z * 0.45 - f.z * 0.1 },
    kids: [
      { x: c.x + H.x * 0.12 + f.x * 0.26, y, z: c.z + H.z * 0.12 + f.z * 0.26 },
      { x: c.x + H.x * 0.08 - f.x * 0.36, y, z: c.z + H.z * 0.08 - f.z * 0.36 },
    ],
  };
}
/** Sus hijas cerca (que no estén ocupadas en otra cosa). */
function momKids(mom) {
  return mom.dimension
    .getEntities({ type: HIJA, location: mom.location, maxDistance: 16 })
    .filter((k) => kidMom(k)?.id === mom.id && !kidScared.has(k.id) && !playerCarry.has(k.id) && !fetches.has(k.id) && !hiding.has(k.id))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** Se levanta de la cama. */
function bedLeave(w) {
  const st = bedState.get(w.id);
  if (!bedState.delete(w.id)) return;
  if (st?.sat && !isNight()) w.triggerEvent("waifus:sit"); // la habías sentado: vuelve a quedarse quieta
  try {
    if (w.getProperty("waifus:carga") === 4) w.setProperty("waifus:carga", 0);
  } catch {
    // ignorar
  }
  stopMove(w);
  if (getState(w) === ST_SLEEP) wakeUp(w);
  sleepPose.delete(w.id);
  momHold(w, false);
}

/** Se acuesta (y suelta a sus hijas, que se acurrucan a su lado). */
/** @param {any} owner */
function lieDown(w, bed, owner, t) {
  stopMove(w);
  setRun(w, false);
  for (const r of momRiders(w)) dropKid(r);
  const sp = bedSpots(bed);
  try {
    w.teleport(sp.mom, { rotation: sp.rot });
  } catch {
    // ignorar
  }
  w.setProperty(STATE, ST_SLEEP);
  busyUntil.set(w.id, t + 45);
  sleepPose.set(w.id, { loc: { ...sp.mom }, rot: sp.rot });
  sound(w.dimension, "dig.cloth", w.location, 0.8, 1);
  const cfg = WAIFUS[w.typeId];
  if (cfg && owner && dist(owner.location, w.location) < 24) owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §fse acostó en su cama... §7Zzz`);
}

/** Una vez por segundo. Como los aldeanos: de noche va a su cama y duerme hasta que amanece.
 * Devuelve true si la cama decide qué hace (entonces no corre el campamento). */
function bedTick(w, t) {
  if (!isTamed(w) || !WAIFUS[w.typeId]) return false;
  const st = bedState.get(w.id);
  const owner = ownerOf(w);
  const why = fishActive.has(w.id) ? "pescando" : seated.has(w.id) ? "en la mesa" : games.has(w.id) || fetchingMoms.has(w.id) ? "jugando con sus hijas" : campDanger(w) ? "hay peligro cerca" : "";
  if (why) {
    bedWhy.set(w.id, why);
    if (st) {
      bedLeave(w);
      bedRetry.set(w.id, t + 200);
    }
    return false;
  }
  if (!isNight()) {
    bedWhy.set(w.id, "es de día");
    if (st) bedLeave(w);
    return false;
  }
  if (!st) {
    if ((bedRetry.get(w.id) ?? 0) > t) {
      bedWhy.set(w.id, "la despertaron, vuelve en un rato");
      return false;
    }
    const bed = myBed(w);
    if (!bed) {
      bedWhy.set(w.id, "no hay Cama Waifu libre a 32 bloques");
      return false;
    }
    const sat = w.getProperty(SITTING) === true && w.getDynamicProperty(CAMP_PROP) !== true;
    campRelease(w);
    sleepUntil.delete(w.id);
    restSleep.delete(w.id);
    if (getState(w) === ST_SLEEP) {
      w.setProperty(STATE, ST_IDLE);
      busyUntil.set(w.id, 0);
    }
    if (w.getProperty(SITTING) === true) w.triggerEvent("waifus:stand");
    momHold(w, true);
    const kids = momKids(w);
    bedState.set(w.id, { key: bed.key, phase: kids.length ? "junta" : "va", since: t, sat });
    const cfg = WAIFUS[w.typeId];
    if (owner && dist(owner.location, w.location) < 24) owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name}: §f${pick(kids.length ? BED_KIDS : BED_GO)}`);
    bedWhy.set(w.id, "va a su cama");
    return true;
  }
  const bed = bedGet(st.key, w.dimension);
  if (!bed) {
    bedLeave(w);
    w.setDynamicProperty(MY_BED, undefined);
    return false;
  }
  if (st.phase === "junta") {
    // Espera (máx. 6 s) a que sus hijas lleguen a sus brazos.
    if (momRiders(w).length >= momKids(w).length || t - st.since > 120) {
      st.phase = "va";
      st.since = t;
    }
    return true;
  }
  const sp = bedSpots(bed);
  if (st.phase === "va") {
    // Camina hasta la cama (con las niñas en brazos) y se sube; si no llega en 15 s, aparece en ella.
    moveTo(w, sp.mom, 0.22, 30, 0.6);
    if (Math.hypot(w.location.x - sp.mom.x, w.location.z - sp.mom.z) <= 1.0 || t - st.since > 300) {
      lieDown(w, bed, owner, t);
      st.phase = "duerme";
      bedWhy.set(w.id, "durmiendo en su cama");
    }
    return true;
  }
  if (getState(w) !== ST_SLEEP) {
    // Algo la despertó: se levanta y vuelve en un rato.
    bedLeave(w);
    bedRetry.set(w.id, t + 200);
    return false;
  }
  busyUntil.set(w.id, t + 45);
  heal(w, 4);
  if (t % 1200 < 20) gainAff(w, 2);
  particle(w.dimension, "waifu:zzz", { x: w.location.x, y: w.location.y + 0.9, z: w.location.z });
  const camp = CAMP[w.typeId];
  const cfg = WAIFUS[w.typeId];
  if (owner && camp && cfg && Math.random() < 1 / 15 && dist(owner.location, w.location) < 16) {
    owner.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §7(dormida): §f${pick(camp.sleep)}`);
  }
  // Abraza a su hija si está acostada a su lado.
  const hug = momKids(w).some((k) => dist(k.location, w.location) < 2.5) ? 4 : 0;
  try {
    if (w.getProperty("waifus:carga") !== hug) w.setProperty("waifus:carga", hug);
  } catch {
    // ignorar
  }
  return true;
}

/** Hija dormida junto a mamá: en la cama, a su lado; si no, en el suelo junto a ella. */
function kidSleepSpot(k, mom) {
  const bs = bedState.get(mom.id);
  if (bs?.phase !== "duerme") return undefined;
  const bed = bedGet(bs.key, mom.dimension);
  if (!bed) return undefined;
  const sp = bedSpots(bed);
  const idx = Math.max(0, momKids(mom).findIndex((x) => x.id === k.id));
  return { loc: sp.kids[Math.min(idx, 1)], rot: sp.rot };
}

// --- Cargar a tu hija ----------------------------------------------------------------
const physOk = new Set(); // niñas a las que ya se les revisó la física
/** En brazos (sin gravedad) o en el suelo (física normal). Siempre se quita un grupo y luego se pone el otro. */
function setArms(k, up) {
  try {
    k.triggerEvent(up ? "waifus:soltar_suelo" : "waifus:soltar_brazos");
    k.triggerEvent(up ? "waifus:alzar" : "waifus:bajar");
  } catch {
    // ignorar
  }
}
/** @type {Map<string, { pid: string, since: number }>} hija -> quién la carga */
const playerCarry = new Map();
const carryLast = new Map(); // hija -> tick en que la bajaron
const carryWhines = new Map(); // hija -> { n, at } quejas seguidas
const noCarryUntil = new Map(); // hija -> tick hasta el que mamá no deja que la cargues
const HOLD_LINES = ["¡Wiii! ¡Papá me carga!", "¡Qué alto se ve todo desde aquí!", "*te abraza del cuello* ¡Jijiji!", "¡Más alto, más alto!"];
const DOWN_LINES = ["¡Ya bájame, quiero jugar!", "¡Bájame, bájame! Ya me cansé de estar aquí arriba.", "*se baja de un saltito* ¡Gracias, papá!"];
const WHINE_LINES = ["¡Nooo, ya no quiero! ¡Bájame!", "¡Papá, ya! *hace pucheros*", "¡Que noooo! *patalea*", "¡Déjame jugaaar! *se retuerce*"];
const MOM_ANGRY = ["¡Ya basta! ¿No ves que la estás haciendo enojar? Ven, mi amor.", "¡Oye! Si dice que no, es no. Dámela.", "Hmph. Así no se trata a mi niña. Ven con mamá."];
const NO_CARRY = ["¡No! ¡Quiero estar con mamá! *se esconde detrás de ella*", "*te saca la lengua* ¡Mamá dijo que no!"];

/** @param {import("@minecraft/server").Entity} k @param {import("@minecraft/server").Player | undefined} p @param {boolean} tired se bajó sola */
function putDown(k, p, tired) {
  playerCarry.delete(k.id);
  carryLast.set(k.id, now());
  if (!k.isValid) return;
  setArms(k, false);
  try {
    k.setProperty("waifus:pose", 0);
  } catch {
    // ignorar
  }
  if (p && p.isValid) {
    const yaw = (p.getRotation().y * Math.PI) / 180;
    const l = p.location;
    const spot = standAt(p.dimension, l.x - Math.sin(yaw) * 0.9, l.y, l.z + Math.cos(yaw) * 0.9) ?? { x: l.x, y: l.y, z: l.z };
    try {
      k.teleport(spot, { facingLocation: l });
    } catch {
      // ignorar
    }
    if (tired) p.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(DOWN_LINES)}`);
  }
  kidFree(k, true);
  if (k.getProperty("waifus:quieta") === 0) k.triggerEvent("waifus:jugar");
  playAt.set(k.id, now() + 60);
}

/** Se quejó demasiado: mamá se enoja contigo y se la lleva. */
function momTakesKid(k, p, t) {
  noCarryUntil.set(k.id, t + 1200);
  carryWhines.delete(k.id);
  const l = k.location;
  particle(k.dimension, "minecraft:villager_angry", { x: l.x, y: l.y + 1.2, z: l.z });
  sound(k.dimension, "mob.villager.no", l, 0.8, 1.9);
  const mom = kidMom(k);
  if (!mom || !mom.isValid) {
    p.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(WHINE_LINES)}`);
    return;
  }
  const cfg = WAIFUS[mom.typeId];
  gainAff(mom, -30);
  particle(mom.dimension, "minecraft:villager_angry", { x: mom.location.x, y: mom.location.y + 2.2, z: mom.location.z });
  sound(mom.dimension, "mob.wolf.growl", mom.location, 0.8, 1.3);
  p.sendMessage(`${cfg.color}${cfg.name}: §c${pick(MOM_ANGRY)} §7(-30 de afecto)`);
  p.onScreenDisplay.setActionBar(`${cfg.color}${cfg.name} §cse enojó contigo §7(-30 de afecto)`);
  // Mamá va por ella y se la lleva en brazos (la niña no huye: quiere irse con mamá).
  if (seated.has(mom.id)) unseat(mom);
  if (momCanFetch(mom)) {
    startChase(k, mom, undefined, t, false);
    const f = fetches.get(k.id);
    if (f) f.tiredAt = t;
  }
}

/** Clic derecho a tu hija: la cargas (o la bajas si ya la cargabas). */
function kidInteract(p, k) {
  if (!k.isValid || !p.isValid) return;
  const t = now();
  const c = playerCarry.get(k.id);
  if (c) {
    if (c.pid === p.id) putDown(k, p, false);
    return;
  }
  if (kidOwner(k)?.id !== p.id || kidScared.has(k.id)) return;
  if ([...playerCarry.values()].some((x) => x.pid === p.id)) {
    p.onScreenDisplay.setActionBar("§7Ya estás cargando a una de tus hijas.");
    return;
  }
  if (t < (noCarryUntil.get(k.id) ?? 0)) {
    p.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(NO_CARRY)}`);
    return;
  }
  // ¿La vuelves a cargar menos de 3 s después de bajarla? Se queja.
  let whine = false;
  if (t - (carryLast.get(k.id) ?? -9999) < 60) {
    const w = carryWhines.get(k.id);
    const n = (w && t - w.at < 1200 ? w.n : 0) + 1;
    carryWhines.set(k.id, { n, at: t });
    whine = true;
    if (n > 3) {
      momTakesKid(k, p, t);
      return;
    }
  }
  // Deja lo que estaba haciendo.
  endFetch(k.id, false);
  leaveGame(k);
  if (seated.has(k.id)) unseat(k);
  lapKids.delete(k.id);
  toLap.delete(k.id);
  dropKid(k);
  stopMove(k);
  setQuieta(k, 0);
  kidFree(k, false);
  setArms(k, true);
  try {
    k.setProperty("waifus:pose", 4);
  } catch {
    // ignorar
  }
  playerCarry.set(k.id, { pid: p.id, since: t });
  const l = k.location;
  if (whine) {
    particle(k.dimension, "minecraft:villager_angry", { x: l.x, y: l.y + 1.2, z: l.z });
    sound(k.dimension, "mob.villager.no", l, 0.7, 2);
    const n = carryWhines.get(k.id)?.n ?? 1;
    p.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(WHINE_LINES)} §7(queja ${n}/3)`);
  } else {
    hearts(k, 3);
    sound(k.dimension, "random.pop", l, 0.6, 1.8);
    p.onScreenDisplay.setActionBar(`§d${kidName(k)}: §f${pick(HOLD_LINES)}`);
  }
}

world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
  if (ev.target.typeId !== HIJA) return;
  if (ev.itemStack?.typeId === "minecraft:name_tag") return;
  ev.cancel = true;
  const p = ev.player;
  const k = ev.target;
  system.run(() => kidInteract(p, k));
});

// En tus brazos: va pegada a tu pecho, mirándote. A los 15 s se baja sola.
system.runInterval(() => {
  if (playerCarry.size === 0) return;
  const t = now();
  for (const [kid, c] of playerCarry) {
    const k = world.getEntity(kid);
    if (!k || !k.isValid) {
      playerCarry.delete(kid);
      continue;
    }
    const p = world.getAllPlayers().find((x) => x.id === c.pid);
    if (!p || p.dimension.id !== k.dimension.id) {
      putDown(k, undefined, false);
      continue;
    }
    if (t - c.since >= 300) {
      putDown(k, p, true);
      continue;
    }
    const ry = p.getRotation().y;
    const yaw = (ry * Math.PI) / 180;
    const l = p.location;
    try {
      k.teleport({ x: l.x - Math.sin(yaw) * 0.42, y: l.y + 0.62, z: l.z + Math.cos(yaw) * 0.42 }, { rotation: { x: 0, y: ry + 180 } });
    } catch {
      // ignorar
    }
    if ((t - c.since) % 60 === 30) hearts(k, 1);
  }
}, 1);

system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
  /** @param {any} perm */
  const front = (perm) => BED_FRONT[String(perm.getState("minecraft:cardinal_direction") ?? "north")] ?? BED_FRONT.north;
  blockComponentRegistry.registerCustomComponent("waifus:cama", {
    beforeOnPlayerPlace: (ev) => {
      const perm = /** @type {any} */ (ev.permutationToPlace);
      if (perm.getState("waifus:cabecera") === true) return;
      const f = front(perm);
      let head;
      try {
        head = ev.block.offset({ x: -f.x, y: 0, z: -f.z });
      } catch {
        head = undefined;
      }
      if (!head || !(head.isAir || PASSABLE.test(head.typeId))) {
        ev.cancel = true;
        const p = ev.player;
        if (p) system.run(() => p.onScreenDisplay.setActionBar("§c🛏 No cabe: la cama ocupa 2 bloques (el de enfrente debe estar libre)."));
      }
    },
    onPlace: ({ block }) => {
      const perm = /** @type {any} */ (block.permutation);
      if (perm.getState("waifus:cabecera") === true) return;
      const f = front(perm);
      const head = block.offset({ x: -f.x, y: 0, z: -f.z });
      if (!head) return;
      head.setPermutation(perm.withState("waifus:cabecera", true));
      addBed(block.dimension.id, block.location, { x: -f.x, z: -f.z });
    },
    onPlayerBreak: ({ block, brokenBlockPermutation, dimension }) => {
      const perm = /** @type {any} */ (brokenBlockPermutation);
      const f = front(perm);
      const isHead = perm.getState("waifus:cabecera") === true;
      const other = isHead ? { x: block.x + f.x, y: block.y, z: block.z + f.z } : { x: block.x - f.x, y: block.y, z: block.z - f.z };
      removeBed(dimension.id, isHead ? other : block.location);
      try {
        if (dimension.getBlock(other)?.typeId === "waifus:cama") dimension.runCommand(`setblock ${other.x} ${other.y} ${other.z} air destroy`);
      } catch {
        // ignorar
      }
    },
    onPlayerInteract: ({ block, player }) => {
      if (!player) return;
      const perm = /** @type {any} */ (block.permutation);
      const f = front(perm);
      const foot = perm.getState("waifus:cabecera") === true ? { x: block.x + f.x, y: block.y, z: block.z + f.z } : block.location;
      const key = `${block.dimension.id}|${foot.x}|${foot.y}|${foot.z}`;
      if (!beds().some((e) => bedKey(e) === key)) addBed(block.dimension.id, foot, { x: -f.x, z: -f.z });
      const who = [...bedState].find(([, s]) => s.key === key);
      const w = who && world.getEntity(who[0]);
      const cfg = w && WAIFUS[w.typeId];
      player.onScreenDisplay.setActionBar(
        cfg ? `§d🛏 Cama de ${cfg.color}${cfg.name}` : "§d🛏 Cama Waifu: §funa de tus waifus (a 32 bloques) la elegirá y de noche dormirá aquí sola, como los aldeanos (con sus hijas).",
      );
    },
  });
});

// Prueba: /scriptevent waifus:quejas -> tu hija más cercana ya lleva 3 quejas: el próximo clic derecho hace que mamá se enoje.
system.afterEvents.scriptEventReceive.subscribe(({ id, sourceEntity }) => {
  if (id !== "waifus:quejas" || !sourceEntity || sourceEntity.typeId !== "minecraft:player") return;
  const p = /** @type {import("@minecraft/server").Player} */ (sourceEntity);
  const k = p.dimension
    .getEntities({ type: HIJA, location: p.location, maxDistance: 16 })
    .filter((e) => kidOwner(e)?.id === p.id)
    .sort((a, b) => dist(a.location, p.location) - dist(b.location, p.location))[0];
  if (!k) return p.sendMessage("§e[Waifus] Acércate (16 bloques) a una de tus hijas.");
  const t = now();
  carryWhines.set(k.id, { n: 3, at: t });
  carryLast.set(k.id, t + 1200); // cuenta como "recién bajada" durante un minuto
  noCarryUntil.delete(k.id);
  p.sendMessage("§d[Waifus] §f3 quejas puestas. Ahora haz clic derecho a la hija: mamá se enoja (-30 de afecto).");
});

// Prueba: /scriptevent waifus:camas -> camas que conocen y qué está haciendo cada waifu (y por qué no duerme).
system.afterEvents.scriptEventReceive.subscribe(({ id, sourceEntity }) => {
  if (id !== "waifus:camas" || !sourceEntity || sourceEntity.typeId !== "minecraft:player") return;
  const p = /** @type {import("@minecraft/server").Player} */ (sourceEntity);
  bedScanAt.clear();
  scanBeds(p.dimension, p.location);
  const near = beds().filter((e) => e[0] === p.dimension.id && dist({ x: e[1], y: e[2], z: e[3] }, p.location) < 48);
  p.sendMessage(`§d🛏 [Waifus] Camas Waifu cerca: §f${near.length} §7| hora: ${world.getTimeOfDay()} (${isNight() ? "noche" : "día"})`);
  for (const w of p.dimension.getEntities({ families: ["waifu"], location: p.location, maxDistance: 48 })) {
    const cfg = WAIFUS[w.typeId];
    if (!cfg || !isTamed(w)) continue;
    const mine = w.getDynamicProperty(MY_BED);
    const st = bedState.get(w.id);
    p.sendMessage(`  ${cfg.color}${cfg.name}§f: ${st ? st.phase : bedWhy.get(w.id) ?? "—"} §7| cama: ${typeof mine === "string" ? mine.split("|").slice(1).join(" ") : "ninguna"}`);
  }
});

// --- Las niñas no se caen al vacío -------------------------------------------------
/** ¿Hay suelo firme a 2 bloques o menos debajo de (x, y, z)? */
function groundNear(dim, x, y, z) {
  for (let dy = 0; dy <= 2; dy++) {
    try {
      const b = dim.getBlock({ x: Math.floor(x), y: Math.floor(y) - 1 - dy, z: Math.floor(z) });
      if (!b) return false;
      if (/lava|fire|magma|cactus/.test(b.typeId)) return false;
      if (solid(b) || (b.isLiquid && !/lava/.test(b.typeId))) return true;
    } catch {
      return false;
    }
  }
  return false;
}
const kidSafe = new Map(); // hija -> último lugar seguro donde estuvo parada
system.runInterval(() => {
  for (const id of ["overworld", "nether", "the_end"]) {
    let kids;
    try {
      kids = world.getDimension(id).getEntities({ type: HIJA });
    } catch {
      continue;
    }
    for (const k of kids) {
      try {
        if (playerCarry.has(k.id) || ridingOn(k)) {
          kidSafe.delete(k.id);
          continue;
        }
        const l = k.location;
        const safe = kidSafe.get(k.id);
        if (k.isOnGround) {
          const below = k.dimension.getBlock({ x: Math.floor(l.x), y: Math.floor(l.y - 0.1), z: Math.floor(l.z) });
          if (below && !/lava|fire|magma|cactus/.test(below.typeId)) kidSafe.set(k.id, { x: l.x, y: l.y, z: l.z, dim: id });
          continue;
        }
        // En el aire: si ya cayó más de 3 bloques (o va al vacío), la regresa.
        const v = k.getVelocity();
        const tooDeep = l.y < k.dimension.heightRange.min + 2;
        if (safe && safe.dim === id && v.y < -0.2 && (safe.y - l.y > 3 || tooDeep)) {
          k.clearVelocity();
          k.teleport({ x: safe.x, y: safe.y, z: safe.z });
          particle(k.dimension, "minecraft:heart_particle", { x: safe.x, y: safe.y + 1, z: safe.z });
          sound(k.dimension, "random.pop", safe, 0.6, 1.6);
        }
      } catch {
        // se descargó
      }
    }
  }
}, 2);

// --- Marca de agua / créditos (Waifus Add-On © maiguxd, TikTok @maigu.xd) ----------
world.afterEvents.playerSpawn.subscribe(({ initialSpawn }) => {
  if (!initialSpawn) return;
  // Sello oculto en el mundo: prueba de autoría si alguien resube el addon.
  try {
    if (!world.getDynamicProperty("waifus:autor")) {
      world.setDynamicProperty("waifus:autor", "Waifus Add-On by maiguxd | TikTok @maigu.xd | github.com/maiguxd/waifus-addon");
      world.setDynamicProperty("waifus:sello", Date.now());
    }
  } catch {
    // ignorar
  }
});


// ---------------------------------------------------------------------------
// Contra el Wither: defensas, alcanzarlo cuando vuela y avisos.
// ---------------------------------------------------------------------------
const WITHER = "minecraft:wither";
const WITHER_SRC = new Set([WITHER, "minecraft:wither_skull", "minecraft:wither_skull_dangerous"]);
const MELEE_W = new Set(["waifus:raiden", "waifus:furina", "waifus:arlecchino", "waifus:hu_tao", "waifus:mavuika", "waifus:mualani", "waifus:power", "waifus:sandrone", "waifus:varesa", "waifus:zero_two"]);
const WITHER_LINES = [
  "¡Cuidado, es el Wither! Todas en guardia~",
  "¡Ese monstruo otra vez! No te separes de mí.",
  "¡El Wither! Yo te protejo, ¿sí?",
  "Tranquilo, entre todas lo bajamos.",
  "¡Ahí viene! ¡Prepárate!",
];

/** El daño del Wither (golpes, calaveras y explosiones) les llega a la mitad. */
world.afterEvents.entityHurt.subscribe(({ hurtEntity, damageSource, damage: dmg }) => {
  if (!WAIFUS[hurtEntity.typeId] || dmg <= 0) return;
  const src = damageSource.damagingEntity?.typeId;
  const proj = damageSource.damagingProjectile?.typeId;
  if (!(src && WITHER_SRC.has(src)) && !(proj && WITHER_SRC.has(proj))) return;
  try {
    const h = hurtEntity.getComponent("minecraft:health");
    if (h && h.currentValue > 0) h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + dmg * 0.5));
  } catch {
    // ignorar
  }
});

/** El efecto Wither les dura como mucho 3 segundos. @param {Entity} w */
function witherShorten(w) {
  try {
    const eff = w.getEffect("wither");
    if (!eff || eff.duration <= 60) return;
    const amp = eff.amplifier;
    w.removeEffect("wither");
    w.addEffect("wither", 60, { amplifier: amp, showParticles: true });
  } catch {
    // ignorar
  }
}

/** Si el Wither vuela por encima, las de cuerpo a cuerpo saltan a pegarle y las demás le lanzan un poder. @param {Entity} w @param {Entity} t */
function witherReach(w, t) {
  const dy = t.location.y - w.location.y;
  if (dy < 2.2 || !cdReady(w, "wreach")) return;
  const dx = t.location.x - w.location.x, dz = t.location.z - w.location.z;
  const hd = Math.hypot(dx, dz);
  if (MELEE_W.has(w.typeId) && dy <= 7 && hd <= 7) {
    setCd(w, "wreach", 50);
    const k = hd > 0.1 ? Math.min(hd, 6) * 0.16 / hd : 0;
    try {
      w.applyImpulse({ x: dx * k, y: Math.min(1.3, Math.max(0.6, 0.5 + dy * 0.11)), z: dz * k });
    } catch {
      // ignorar
    }
    sound(w.dimension, "random.swim", w.location, 0.6, 1.6);
    later(w, 8, () => {
      if (t.isValid && dist(chest(w), chest(t)) <= 4.5) damage(w, t, 14, EntityDamageCause.entityAttack);
    });
    return;
  }
  if (hd <= 20 && dy <= 16) {
    setCd(w, "wreach", 40);
    const fx = FX[w.typeId];
    beam(w.dimension, front(w, 0.6), chest(t), fx ? "waifu:" + fx.cast : "minecraft:basic_crit_particle");
    sound(w.dimension, "mob.blaze.shoot", w.location, 0.7, 1.5);
    damage(w, t, 9, EntityDamageCause.magic);
  }
}

/** Al aparecer el Wither, las waifus domadas cercanas avisan y se ponen en guardia. */
world.afterEvents.entitySpawn.subscribe(({ entity }) => {
  if (entity.typeId !== WITHER) return;
  system.runTimeout(() => {
    if (!entity.isValid) return;
    const near = entity.dimension.getEntities({ location: entity.location, maxDistance: 64, families: ["waifu"] }).filter((w) => WAIFUS[w.typeId] && isTamed(w));
    if (near.length === 0) return;
    announce(entity, "§4§l⚠ ¡El Wither apareció!");
    const told = new Set();
    for (const w of near) {
      markEnemy(w, entity);
      const p = ownerOf(w);
      if (!p || told.has(p.id + w.typeId) || told.size >= 3) continue;
      told.add(p.id + w.typeId);
      const cfg = WAIFUS[w.typeId];
      p.sendMessage(`${cfg.color}${cfg.name}: §f${pick(WITHER_LINES)}`);
    }
  }, 10);
});

// ---------------------------------------------------------------------------
// Contra jefes, las que atacan de lejos disparan hasta 30 bloques (el disparo normal llega a 11).
// ---------------------------------------------------------------------------
const BOSS_RANGE = 30;
const RANGED_W = new Set(["waifus:megumin", "waifus:citlali", "waifus:columbina", "waifus:ganyu", "waifus:kurumi", "waifus:mona", "waifus:rias", "waifus:yae_miko"]);

/** @param {Entity} w @param {Entity} t */
function bossShot(w, t) {
  const d = dist(w.location, t.location);
  if (d <= 11 || d > BOSS_RANGE || !cdReady(w, "jefe")) return;
  setCd(w, "jefe", 30);
  const to = { x: t.location.x, y: t.location.y + 1.5, z: t.location.z };
  const from = { x: w.location.x, y: w.location.y + 1.4, z: w.location.z };
  const v = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  try {
    w.setRotation({ x: 0, y: (Math.atan2(-v.x, v.z) * 180) / Math.PI });
  } catch {
    // ignorar
  }
  const start = { x: from.x + (v.x / len) * 0.8, y: from.y + (v.y / len) * 0.8, z: from.z + (v.z / len) * 0.8 };
  try {
    const shot = w.dimension.spawnEntity(DISPARO, start);
    const proj = shot.getComponent("minecraft:projectile");
    if (!proj) return shot.remove();
    proj.owner = w;
    proj.shoot({ x: (v.x / len) * 2.2, y: (v.y / len) * 2.2, z: (v.z / len) * 2.2 });
  } catch {
    // ignorar
  }
}
