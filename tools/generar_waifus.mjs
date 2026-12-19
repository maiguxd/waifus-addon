// Generador de archivos de las waifus (no va dentro del addon).
// Uso: node tools/generar_waifus.mjs
// Para agregar una waifu nueva: añade una entrada a WAIFUS, copia su skin a
// resource_packs/waifus_rp/textures/entity/waifus/<id>.png y programa su habilidad en scripts/main.js.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BP = join(ROOT, "behavior_packs", "waifus_bp");
const RP = join(ROOT, "resource_packs", "waifus_rp");

const MAGE = "animation.waifus.cast_megumin"; // brazo arriba, conjurando
const SLASH = "animation.waifus.cast_raiden"; // levanta el arma y corta
const DANCE = "animation.waifus.cast_furina"; // brazos abiertos
const AIM = "animation.waifus.cast_aim"; // apunta con ambos brazos
const SPAWN_BLOCKS = [
  "minecraft:grass_block", "minecraft:sand", "minecraft:red_sand", "minecraft:snow", "minecraft:snow_layer",
  "minecraft:podzol", "minecraft:dirt", "minecraft:coarse_dirt", "minecraft:moss_block", "minecraft:mud",
  "minecraft:hardened_clay", "minecraft:stone",
];

const WAIFUS = [
  {
    id: "megumin", name: "Megumin", arms: "classic",
    health: 300, attack: 5, speed: 0.3, armor: 0.8,
    food: "waifu:pocion_mana", weapon: "waifu:baston_archimaga",
    egg: ["#8E1B1B", "#1C1C1C"], cast: "animation.waifus.cast_megumin",
    biomes: "plains", blocks: ["minecraft:grass_block"],
  },
  {
    id: "raiden", name: "Raiden Shogun", arms: "slim",
    health: 450, attack: 14, speed: 0.32, armor: 0.6,
    food: "waifu:dango_tricolor", weapon: "waifu:espada_musou",
    egg: ["#5B3A8C", "#C9A8F0"], cast: "animation.waifus.cast_raiden",
    biomes: "forest", blocks: ["minecraft:grass_block"],
  },
  {
    id: "furina", name: "Furina", arms: "slim",
    health: 320, attack: 7, speed: 0.31, armor: 0.8,
    food: "waifu:macaron_fontaine", weapon: "waifu:espada_fontaine",
    egg: ["#2B4FA8", "#E8F1FF"], cast: "animation.waifus.cast_furina",
    biomes: "beach", blocks: ["minecraft:sand"],
  },
  // --- Las otras 15 ---
  w("arlecchino", "Arlecchino", "slim", 380, 13, 0.32, 0.7, "waifu:rosa_carmesi", "waifu:guadana_carmesi", ["#1A1A1A", "#B3151B"], SLASH, "roofed"),
  w("citlali", "Citlali", "slim", 340, 6, 0.3, 0.75, "waifu:craneo_obsidiana", "waifu:catalizador_estelar", ["#E9E4F5", "#5FA8C9"], MAGE, "frozen"),
  w("columbina", "Columbina", "slim", 320, 6, 0.3, 0.8, "waifu:caja_musical", "waifu:catalizador_lunar", ["#F2F0FA", "#4B3B78"], DANCE, "birch"),
  w("ganyu", "Ganyu", "slim", 300, 5, 0.31, 0.8, "waifu:flor_qingxin", "waifu:arco_escarcha", ["#7CB4E6", "#2E2E4A"], AIM, "taiga"),
  w("hu_tao", "Hu Tao", "slim", 340, 12, 0.33, 0.8, "waifu:tarjeta_funeraria", "waifu:baculo_homa", ["#4A2A22", "#C0392B"], SLASH, "savanna"),
  w("kurumi", "Kurumi Tokisaki", "classic", 320, 6, 0.31, 0.8, "waifu:reloj_zafkiel", "waifu:pistola_zafkiel", ["#1A1A1A", "#C8102E"], AIM, "swamp"),
  w("mavuika", "Mavuika", "slim", 450, 13, 0.31, 0.6, "waifu:brasa_solar", "waifu:espadon_solar", ["#B33A1F", "#F2C14E"], SLASH, "mesa", "animation.waifus.montar_moto"),
  w("mona", "Mona", "slim", 300, 6, 0.3, 0.8, "waifu:carta_astral", "waifu:orbe_astrologico", ["#2D2A5E", "#E8C66A"], MAGE, "plains"),
  w("mualani", "Mualani", "slim", 330, 10, 0.34, 0.8, "waifu:brocheta_pescado", "waifu:catalizador_tiburon", ["#2FA9B8", "#F5E6C8"], SLASH, "beach", "animation.waifus.montar_sharky"),
  w("power", "Power", "slim", 400, 14, 0.33, 0.75, "waifu:filete_crudo", "waifu:martillo_sangre", ["#E8A0B4", "#7A0F1A"], SLASH, "desert"),
  w("rias", "Rias Gremory", "classic", 380, 8, 0.3, 0.75, "waifu:peon_ajedrez", "waifu:orbe_destruccion", ["#B3121F", "#2A2A2A"], MAGE, "roofed", "animation.waifus.fly"),
  w("sandrone", "Sandrone", "slim", 420, 9, 0.29, 0.65, "waifu:engranaje_dorado", "waifu:llave_cuerda", ["#5A4636", "#D9C7A0"], DANCE, "extreme_hills"),
  w("varesa", "Varesa", "slim", 360, 13, 0.34, 0.75, "waifu:fruta_tropical", "waifu:guanteletes_relampago", ["#F28AB3", "#3B2E5A"], SLASH, "jungle"),
  w("yae_miko", "Yae Miko", "slim", 300, 6, 0.31, 0.8, "waifu:tofu_frito", "waifu:libro_kagura", ["#F4A6C6", "#7A2E5A"], MAGE, "forest"),
  w("zero_two", "Zero Two", "slim", 450, 15, 0.32, 0.6, "waifu:pan_miel", "waifu:lanza_strelizia", ["#F29AB8", "#B3121F"], SLASH, "plains", "animation.waifus.franxx"),
];

// Animaciones extra de habilidades (waifus:skill 1-3).
WAIFUS.find((x) => x.id === "raiden").skills = {
  1: "animation.waifus.raiden_ojo",
  2: "animation.waifus.raiden_dash",
  3: "animation.waifus.raiden_meditar",
};
WAIFUS.find((x) => x.id === "megumin").skills = {
  1: "animation.waifus.megumin_canto",
  2: "animation.waifus.megumin_bastonazo",
  3: "animation.waifus.megumin_cielo",
};
WAIFUS.find((x) => x.id === "furina").skills = {
  1: "animation.waifus.furina_reverencia",
  2: "animation.waifus.furina_celebrar",
};
WAIFUS.find((x) => x.id === "zero_two").skills = {
  1: "animation.waifus.zt_transformar",
  2: "animation.waifus.zt_embestida",
  3: "animation.waifus.zt_lanzar",
};
WAIFUS.find((x) => x.id === "rias").skills = {
  1: "animation.waifus.rias_apuntar",
  2: "animation.waifus.rias_estrella",
  3: "animation.waifus.rias_pieza",
};
WAIFUS.find((x) => x.id === "kurumi").skills = {
  1: "animation.waifus.kurumi_sien",
  2: "animation.waifus.kurumi_doble",
  3: "animation.waifus.kurumi_ciudad",
};
WAIFUS.find((x) => x.id === "power").skills = {
  1: "animation.waifus.power_lanzar",
  2: "animation.waifus.power_martillazo",
  3: "animation.waifus.power_pose",
};
WAIFUS.find((x) => x.id === "hu_tao").skills = {
  1: "animation.waifus.hutao_paramita",
  2: "animation.waifus.hutao_danza",
  3: "animation.waifus.hutao_espiritu",
};
WAIFUS.find((x) => x.id === "yae_miko").skills = {
  1: "animation.waifus.yae_totem",
  2: "animation.waifus.yae_tenko",
  3: "animation.waifus.yae_engano",
};
WAIFUS.find((x) => x.id === "mavuika").skills = {
  1: "animation.waifus.mav_moto",
  2: "animation.waifus.mav_corte",
  3: "animation.waifus.mav_sol",
};
WAIFUS.find((x) => x.id === "arlecchino").skills = {
  1: "animation.waifus.arle_barrido",
  2: "animation.waifus.arle_luna",
  3: "animation.waifus.arle_giro",
};
WAIFUS.find((x) => x.id === "ganyu").skills = {
  1: "animation.waifus.ganyu_tensar",
  2: "animation.waifus.ganyu_qilin",
  3: "animation.waifus.ganyu_lluvia",
};
WAIFUS.find((x) => x.id === "columbina").skills = {
  1: "animation.waifus.col_cantar",
  2: "animation.waifus.col_luna",
  3: "animation.waifus.col_palomas",
};
WAIFUS.find((x) => x.id === "mona").skills = {
  1: "animation.waifus.mona_ilusion",
  2: "animation.waifus.mona_estelar",
  3: "animation.waifus.mona_torrente",
};
WAIFUS.find((x) => x.id === "citlali").skills = {
  1: "animation.waifus.cit_itzpapa",
  2: "animation.waifus.cit_tormenta",
  3: "animation.waifus.cit_escudo",
};
WAIFUS.find((x) => x.id === "mualani").skills = {
  1: "animation.waifus.mua_surf",
  2: "animation.waifus.mua_lanzar",
  3: "animation.waifus.mua_mega",
};
// Monturas 3D: se dibujan debajo de la waifu mientras waifus:buff está activo.
WAIFUS.find((x) => x.id === "mavuika").mount = { geo: "geometry.waifus.moto", tex: "textures/entity/waifus/moto", anim: "animation.waifus.moto.ruedas" };
WAIFUS.find((x) => x.id === "mualani").mount = { geo: "geometry.waifus.sharky", tex: "textures/entity/waifus/sharky", anim: "animation.waifus.sharky.nadar" };
WAIFUS.find((x) => x.id === "sandrone").skills = {
  1: "animation.waifus.san_ordenar",
  2: "animation.waifus.san_rayo",
  3: "animation.waifus.san_reparar",
};
WAIFUS.find((x) => x.id === "varesa").skills = {
  1: "animation.waifus.var_combo",
  2: "animation.waifus.var_salto",
  3: "animation.waifus.var_kablam",
};

function w(id, name, arms, health, attack, speed, armor, food, weapon, egg, cast, biomes, buff) {
  return { id, name, arms, health, attack, speed, armor, food, weapon, egg, cast, biomes, blocks: SPAWN_BLOCKS, buff };
}

function write(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n");
}

// Mamá carga a sus hijas: 1 hija en cuna (de frente a su pecho); 2 hijas, una en cada brazo.
const CARRY_SEATS = {
  seat_count: 2, family_types: ["waifu_hija"], interact_text: "", pull_in_entities: false,
  seats: [
    { position: [0, 0.82, 0.36], min_rider_count: 0, max_rider_count: 1, lock_rider_rotation: 0, rotate_rider_by: 180 },
    { position: [0.46, 0.62, 0.12], min_rider_count: 2, max_rider_count: 2, lock_rider_rotation: 0, rotate_rider_by: 0 },
    { position: [-0.46, 0.62, 0.12], min_rider_count: 2, max_rider_count: 2, lock_rider_rotation: 0, rotate_rider_by: 0 },
  ],
};
// Sentada a la mesa: las hijas en su regazo, mirando a la mesa.
const LAP_SEATS = {
  ...CARRY_SEATS,
  seats: [
    { position: [0, 0.2, 0.34], min_rider_count: 0, max_rider_count: 1, lock_rider_rotation: 0, rotate_rider_by: 0 },
    { position: [0.17, 0.2, 0.34], min_rider_count: 2, max_rider_count: 2, lock_rider_rotation: 0, rotate_rider_by: 0 },
    { position: [-0.17, 0.2, 0.34], min_rider_count: 2, max_rider_count: 2, lock_rider_rotation: 0, rotate_rider_by: 0 },
  ],
};
// Pelean a distancia: disparan (waifus:disparo) en vez de ir a golpear.
const RANGED = new Set(["megumin", "citlali", "columbina", "ganyu", "kurumi", "mona", "rias", "yae_miko", "kurumi_clone"]);
/** Atacar y mirar: en los grupos (salvaje/activa) para que dormida o pausada se apaguen. */
const awake = (w) => ({
  ...(RANGED.has(w.id) ? rangedAttack(3) : { "minecraft:behavior.melee_attack": { priority: 3, speed_multiplier: 1.25, track_target: true } }),
  "minecraft:behavior.look_at_player": { priority: 9, look_distance: 8 },
  "minecraft:behavior.random_look_around": { priority: 10 },
});
const rangedAttack = (priority) => ({
  "minecraft:shooter": { def: "waifus:disparo" },
  "minecraft:behavior.ranged_attack": {
    priority, speed_multiplier: 1.1, attack_interval_min: 1.3, attack_interval_max: 2.0, attack_radius: 11, ranged_fov: 90,
  },
});

const notFamily = (v) => ({ test: "is_family", subject: "other", operator: "!=", value: v });

function behaviorEntity(w) {
  const components = {
    "minecraft:type_family": { family: ["waifu", "mob"] },
    "minecraft:collision_box": { width: 0.6, height: 1.8 },
    "minecraft:health": { value: w.health, max: w.health },
    "minecraft:attack": { damage: w.attack },
    "minecraft:movement": { value: w.speed },
    "minecraft:movement.basic": {},
    "minecraft:navigation.walk": {
      can_path_over_water: true, avoid_damage_blocks: true, can_pass_doors: true, can_open_doors: true,
    },
    "minecraft:jump.static": {},
    "minecraft:can_climb": {},
    "minecraft:physics": {},
    "minecraft:pushable": { is_pushable: true, is_pushable_by_piston: true },
    "minecraft:knockback_resistance": { value: 1.0 },
    "minecraft:nameable": {},
    // Para cargar en brazos a su hija (solo la hija puede subirse).
    "minecraft:rideable": CARRY_SEATS,
    "minecraft:breathable": { total_supply: 15, suffocate_time: 0 },
    "minecraft:behavior.float": { priority: 0 },
    "minecraft:damage_sensor": {
      triggers: [
        { cause: "fall", deals_damage: "no" },
        { on_damage: { filters: { test: "is_family", subject: "other", value: "waifu" } }, deals_damage: "no" },
        {
          on_damage: {
            filters: { all_of: [
              { test: "is_family", subject: "other", value: "player" },
              { test: "has_component", subject: "self", value: "minecraft:is_tamed" },
            ] },
          },
          deals_damage: "no",
        },
        { cause: "sonic_boom", damage_multiplier: 0.4 },
        { on_damage: { filters: { test: "is_family", subject: "other", value: "warden" } }, damage_multiplier: 0.5 },
        { cause: "wither", damage_multiplier: 0.4 },
        { cause: "all", damage_multiplier: w.armor },
      ],
    },
  };
  if (w.weapon) {
    components["minecraft:equipment"] = {
      table: `loot_tables/equipment/${w.id}.json`,
      slot_drop_chance: [{ slot: "slot.weapon.mainhand", drop_chance: 0 }],
    };
  }

  return {
    format_version: "1.21.90",
    "minecraft:entity": {
      description: {
        identifier: `waifus:${w.id}`,
        is_spawnable: true,
        is_summonable: true,
        properties: {
          "waifus:state": { type: "int", range: [0, 4], default: 0, client_sync: true },
          "waifus:sitting": { type: "bool", default: false, client_sync: true },
          "waifus:buff": { type: "bool", default: false, client_sync: true },
          "waifus:skill": { type: "int", range: [0, 7], default: 0, client_sync: true },
          // Camina por script (va por su hija): mueve las piernas aunque se desplace con teleport.
          "waifus:paseo": { type: "bool", default: false, client_sync: true },
          // 0 nada, 1 una hija en cuna, 2 una hija en cada brazo, 3 hijas en el regazo.
          "waifus:carga": { type: "int", range: [0, 4], default: 0, client_sync: true },
        },
      },
      component_groups: {
        "waifus:wild": {
          "minecraft:tameable": {
            probability: 0.34,
            tame_items: [w.food],
            tame_event: { event: "waifus:on_tame", target: "self" },
          },
          "minecraft:behavior.hurt_by_target": { priority: 1 },
          "minecraft:behavior.random_stroll": { priority: 7, speed_multiplier: 0.8 },
          ...awake(w),
          "minecraft:despawn": { despawn_from_distance: { min_distance: 54, max_distance: 128 } },
        },
        "waifus:tamed": {
          "minecraft:is_tamed": {},
          // Se queda para que el script sepa quién es su dueño (probabilidad 0: no se vuelve a domar).
          "minecraft:tameable": { probability: 0, tame_items: ["minecraft:structure_void"] },
          "minecraft:interact": {
            interactions: [
              {
                interact_text: "action.interact.waifus_mimos",
                on_interact: {
                  filters: { test: "is_family", subject: "other", value: "player" },
                  event: "waifus:interacted",
                  target: "self",
                },
              },
            ],
          },
        },
        "waifus:active": {
          ...awake(w),
          "minecraft:pushable": { is_pushable: true, is_pushable_by_piston: true },
          "minecraft:behavior.owner_hurt_by_target": { priority: 1 },
          "minecraft:behavior.hurt_by_target": {
            priority: 1,
            entity_types: { filters: notFamily("player") },
          },
          "minecraft:behavior.owner_hurt_target": { priority: 2 },
          "minecraft:behavior.nearest_attackable_target": {
            priority: 3,
            must_see: true,
            reselect_targets: true,
            within_radius: 16,
            entity_types: [
              {
                filters: { all_of: [
                  { test: "is_family", subject: "other", value: "monster" },
                  notFamily("creeper"),
                  notFamily("warden"),
                ] },
                max_dist: 16,
              },
            ],
          },
          "minecraft:behavior.follow_owner": { priority: 4, speed_multiplier: 1.2, start_distance: 8, stop_distance: 3 },
          "minecraft:behavior.random_stroll": { priority: 8, speed_multiplier: 0.7 },
        },
        "waifus:sitting": {
          "minecraft:behavior.look_at_player": { priority: 5, look_distance: 10 },
          "minecraft:pushable": { is_pushable: true, is_pushable_by_piston: true },
        },
        // Sentada a la mesa con sus hijas en el regazo.
        "waifus:regazo": { "minecraft:rideable": LAP_SEATS },
        // El script la mueve (persigue a su hija, juega a las escondidas): sin seguirte ni pasear.
        "waifus:pausa": {
          "minecraft:pushable": { is_pushable: false, is_pushable_by_piston: false },
        },
        // Dormida: nada de IA (ni mirar, ni seguir, ni atacar) y nadie la empuja.
        "waifus:dormida": {
          "minecraft:pushable": { is_pushable: false, is_pushable_by_piston: false },
        },
        // Camina hacia la carpa del campamento (el script la sienta o la duerme al llegar).
        "waifus:camping": {
          "minecraft:behavior.move_to_block": {
            priority: 3,
            search_range: 16,
            search_height: 4,
            goal_radius: 2.5,
            speed_multiplier: 1.0,
            tick_interval: 10,
            start_chance: 1.0,
            target_selection_method: "nearest",
            target_blocks: ["waifus:carpa"],
          },
        },
      },
      components,
      events: {
        "minecraft:entity_spawned": { add: { component_groups: ["waifus:wild"] } },
        "waifus:on_tame": {
          remove: { component_groups: ["waifus:wild"] },
          add: { component_groups: ["waifus:tamed", "waifus:active"] },
        },
        "waifus:sit": {
          remove: { component_groups: ["waifus:active"] },
          add: { component_groups: ["waifus:sitting"] },
          set_property: { "waifus:sitting": true },
        },
        "waifus:stand": {
          remove: { component_groups: ["waifus:sitting"] },
          add: { component_groups: ["waifus:active"] },
          set_property: { "waifus:sitting": false },
        },
        "waifus:interacted": {},
        "waifus:dormir_si": { remove: { component_groups: ["waifus:active", "waifus:sitting", "waifus:pausa"] }, add: { component_groups: ["waifus:dormida"] } },
        "waifus:dormir_no": { remove: { component_groups: ["waifus:dormida"] } },
        "waifus:sentada_ai": { add: { component_groups: ["waifus:sitting"] } },
        "waifus:regazo_si": { add: { component_groups: ["waifus:regazo"] } },
        "waifus:regazo_no": { remove: { component_groups: ["waifus:regazo"] } },
        "waifus:pausar": { remove: { component_groups: ["waifus:active"] }, add: { component_groups: ["waifus:pausa"] } },
        "waifus:reanudar": { remove: { component_groups: ["waifus:pausa"] }, add: { component_groups: ["waifus:active"] } },
        "waifus:acampar": { add: { component_groups: ["waifus:camping"] } },
        "waifus:desacampar": { remove: { component_groups: ["waifus:camping"] } },
      },
    },
  };
}

function spawnRule(w) {
  return {
    format_version: "1.8.0",
    "minecraft:spawn_rules": {
      description: { identifier: `waifus:${w.id}`, population_control: "animal" },
      conditions: [
        {
          "minecraft:spawns_on_surface": {},
          "minecraft:spawns_on_block_filter": w.blocks,
          "minecraft:brightness_filter": { min: 7, max: 15, adjust_for_weather: false },
          "minecraft:weight": { default: 2 },
          "minecraft:herd": { min_size: 1, max_size: 1 },
          "minecraft:density_limit": { surface: 1 },
          "minecraft:biome_filter": { test: "has_biome_tag", value: w.biomes },
        },
      ],
    },
  };
}

function equipment(w) {
  return { pools: [{ rolls: 1, entries: [{ type: "item", name: w.weapon, weight: 1 }] }] };
}

const ACC = existsSync(join(ROOT, "tools", "accesorios_ids.txt")) ? JSON.parse(readFileSync(join(ROOT, "tools", "accesorios_ids.txt"), "utf8")) : [];

function clientEntity(w) {
  const animate = [{ look: "q.property('waifus:state') == 0" }, "main"];
  const extra = {};
  if (w.buff) {
    animate.push({ buff: "q.property('waifus:buff')" });
    extra.buff = w.buff;
  }
  const geometry = { default: `geometry.waifus.${w.arms}` };
  const textures = { default: `textures/entity/waifus/${w.id}` };
  /** @type {any[]} */
  const renderControllers = ["controller.render.default"];
  let walk = "v.walk = q.property('waifus:paseo') ? 1.0 : math.clamp(q.modified_move_speed * 2.0, 0.0, 1.0);";
  if (ACC.includes(w.id)) {
    // Accesorios 3D (alas, llave, palomas...) en una segunda geometría con los mismos huesos del cuerpo.
    geometry.acc = `geometry.waifus.acc_${w.id}`;
    textures.acc = `textures/entity/waifus/acc_${w.id}`;
    renderControllers.push(`controller.render.waifus.acc_${w.id}`);
    extra.acc = `animation.waifus.acc_${w.id}`;
    animate.push("acc");
  }
  if (w.mount) {
    geometry.mount = w.mount.geo;
    textures.mount = w.mount.tex;
    renderControllers.push({ "controller.render.waifus.mount": "q.property('waifus:buff')" });
    extra.mount = w.mount.anim;
    animate.push({ mount: "q.property('waifus:buff')" });
    // Sobre la montura no mueve las piernas al caminar.
    walk = "v.walk = q.property('waifus:buff') ? 0.0 : (q.property('waifus:paseo') ? 1.0 : math.clamp(q.modified_move_speed * 2.0, 0.0, 1.0));";
  }
  // Brazos en cuna mientras carga a su hija.
  animate.push({ cargar: "q.has_rider && q.property('waifus:carga') <= 1" });
  animate.push({ cargar2: "q.property('waifus:carga') == 2" });
  animate.push({ regazo: "q.property('waifus:carga') == 3" });
  animate.push({ abrazo: "q.property('waifus:carga') == 4" });
  return {
    format_version: "1.10.0",
    "minecraft:client_entity": {
      description: {
        identifier: `waifus:${w.id}`,
        materials: { default: "entity_alphatest" },
        textures,
        geometry,
        render_controllers: renderControllers,
        enable_attachables: true,
        spawn_egg: { base_color: w.egg[0], overlay_color: w.egg[1] },
        scripts: {
          pre_animation: [walk],
          animate,
        },
        animations: {
          look: "animation.common.look_at_target",
          main: "controller.animation.waifus.main",
          idle: "animation.waifus.idle",
          walk: "animation.waifus.walk",
          attack: "animation.waifus.attack",
          sit: "animation.waifus.sit",
          pet: "animation.waifus.pet",
          cast: w.cast,
          skill1: w.skills?.[1] ?? w.cast,
          skill2: w.skills?.[2] ?? w.cast,
          skill3: w.skills?.[3] ?? w.cast,
          exhausted: "animation.waifus.exhausted",
          dormir: "animation.waifus.dormir",
          abrazo: "animation.waifus.abrazo",
          celos: "animation.waifus.celos",
          cargar: "animation.waifus.cargar",
          cargar2: "animation.waifus.cargar2",
          regazo: "animation.waifus.regazo_mama",
          abrazo: "animation.waifus.abrazo_dormir",
          ...extra,
        },
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Invocaciones (no se doman, no tienen huevo, el script las quita solas)
// ---------------------------------------------------------------------------
const SUMMONS = [
  {
    id: "kurumi_clone", name: "Clon de Kurumi", texture: "kurumi", arms: "classic",
    health: 60, attack: 6, speed: 0.33, families: ["waifu", "waifu_summon", "mob"],
    pose: "animation.waifus.cast_aim", poseWhen: "v.attack_time > 0.0",
    ai: true,
  },
  {
    // Las familias irongolem/snowgolem hacen que zombis, esqueletos, arañas y saqueadores la persigan.
    id: "mona_decoy", name: "Ilusión de Mona", texture: "mona", arms: "slim",
    health: 80, attack: 0, speed: 0, families: ["irongolem", "snowgolem", "waifu_summon", "mob"],
    pose: "animation.waifus.cast_furina", poseWhen: "1.0",
    ai: false,
  },
  {
    // Autómata de cuerda de Sandrone (modelo propio, reemplaza al gólem de hierro).
    id: "sandrone_automata", name: "Autómata de Sandrone",
    health: 120, attack: 12, speed: 0.3, families: ["waifu", "waifu_summon", "mob"],
    collision: { width: 1.0, height: 2.4 },
    ai: true,
    client: {
      geometry: "geometry.waifus.automata",
      texture: "textures/entity/waifus/automata",
      animations: {
        look: "animation.common.look_at_target",
        idle: "animation.waifus.automata.reposo",
        walk: "animation.waifus.automata.caminar",
        attack: "animation.waifus.automata.golpe",
      },
      animate: ["look", "idle", { walk: "v.walk > 0.01" }, { attack: "v.attack_time > 0.0" }],
    },
  },
];

function summonBehavior(s) {
  const components = {
    "minecraft:type_family": { family: s.families },
    "minecraft:collision_box": s.collision ?? { width: 0.6, height: 1.8 },
    "minecraft:health": { value: s.health, max: s.health },
    "minecraft:physics": {},
    "minecraft:pushable": { is_pushable: false, is_pushable_by_piston: true },
    "minecraft:knockback_resistance": { value: 1.0 },
    "minecraft:breathable": { total_supply: 15, suffocate_time: 0 },
    "minecraft:damage_sensor": {
      triggers: [
        { cause: "fall", deals_damage: "no" },
        { on_damage: { filters: { test: "is_family", subject: "other", value: "waifu" } }, deals_damage: "no" },
        { on_damage: { filters: { test: "is_family", subject: "other", value: "player" } }, deals_damage: "no" },
        { cause: "all", damage_multiplier: 0.5 },
      ],
    },
    "minecraft:loot": { table: "loot_tables/empty.json" },
    "minecraft:experience_reward": { on_death: "0" },
  };
  if (s.ai) {
    Object.assign(components, {
      "minecraft:attack": { damage: s.attack },
      "minecraft:movement": { value: s.speed },
      "minecraft:movement.basic": {},
      "minecraft:navigation.walk": { can_path_over_water: true, avoid_damage_blocks: true },
      "minecraft:jump.static": {},
      "minecraft:behavior.float": { priority: 0 },
      "minecraft:behavior.hurt_by_target": { priority: 1, entity_types: { filters: notFamily("player") } },
      "minecraft:behavior.nearest_attackable_target": {
        priority: 2, must_see: true, reselect_targets: true, within_radius: 16,
        entity_types: [{
          filters: { all_of: [
            { test: "is_family", subject: "other", value: "monster" },
            notFamily("creeper"),
            notFamily("warden"),
          ] },
          max_dist: 16,
        }],
      },
      ...(RANGED.has(s.id) ? rangedAttack(3) : { "minecraft:behavior.melee_attack": { priority: 3, speed_multiplier: 1.3, track_target: true } }),
      "minecraft:behavior.random_stroll": { priority: 8, speed_multiplier: 0.8 },
      "minecraft:behavior.look_at_player": { priority: 9, look_distance: 8 },
    });
  } else {
    components["minecraft:movement"] = { value: 0 };
    components["minecraft:behavior.look_at_player"] = { priority: 9, look_distance: 10 };
  }
  return {
    format_version: "1.21.90",
    "minecraft:entity": {
      description: { identifier: `waifus:${s.id}`, is_spawnable: false, is_summonable: true },
      components,
    },
  };
}

function summonClient(s) {
  if (s.client) {
    return {
      format_version: "1.10.0",
      "minecraft:client_entity": {
        description: {
          identifier: `waifus:${s.id}`,
          materials: { default: "entity_alphatest" },
          textures: { default: s.client.texture },
          geometry: { default: s.client.geometry },
          render_controllers: ["controller.render.default"],
          scripts: {
            pre_animation: ["v.walk = math.clamp(q.modified_move_speed * 2.0, 0.0, 1.0);"],
            animate: s.client.animate,
          },
          animations: s.client.animations,
        },
      },
    };
  }
  return {
    format_version: "1.10.0",
    "minecraft:client_entity": {
      description: {
        identifier: `waifus:${s.id}`,
        materials: { default: "entity_alphatest" },
        textures: { default: `textures/entity/waifus/${s.texture}` },
        geometry: { default: `geometry.waifus.${s.arms}` },
        render_controllers: ["controller.render.default"],
        scripts: {
          pre_animation: ["v.walk = math.clamp(q.modified_move_speed * 2.0, 0.0, 1.0);"],
          animate: ["look", "idle", { walk: "v.walk > 0.01" }, { pose: s.poseWhen }],
        },
        animations: {
          look: "animation.common.look_at_target",
          idle: "animation.waifus.idle",
          walk: "animation.waifus.walk",
          pose: s.pose,
        },
      },
    },
  };
}

for (const s of SUMMONS) {
  write(join(BP, "entities", `${s.id}.json`), summonBehavior(s));
  write(join(RP, "entity", `${s.id}.entity.json`), summonClient(s));
}
write(join(BP, "loot_tables", "empty.json"), { pools: [] });

// Disparo de las waifus a distancia: invisible; el script dibuja la estela y aplica el daño.
write(join(BP, "entities", "disparo.json"), {
  format_version: "1.21.90",
  "minecraft:entity": {
    description: { identifier: "waifus:disparo", is_spawnable: false, is_summonable: true, runtime_identifier: "minecraft:snowball" },
    components: {
      "minecraft:collision_box": { width: 0.25, height: 0.25 },
      "minecraft:projectile": {
        on_hit: { impact_damage: { damage: 0, knockback: false, destroy_on_hit: true }, remove_on_hit: {} },
        power: 2.0, gravity: 0, inertia: 1, liquid_inertia: 1,
        uncertainty_base: 2, uncertainty_multiplier: 0, reflect_on_hurt: false,
      },
      "minecraft:physics": {},
      "minecraft:pushable": { is_pushable: false, is_pushable_by_piston: true },
    },
  },
});
write(join(RP, "entity", "disparo.entity.json"), {
  format_version: "1.10.0",
  "minecraft:client_entity": {
    description: {
      identifier: "waifus:disparo",
      materials: { default: "entity_alphatest" },
      textures: { default: "textures/entity/waifus/kurumi" },
      geometry: { default: "geometry.waifus.slim" },
      render_controllers: ["controller.render.waifus.invisible"],
    },
  },
});
// Para entidades que no se dibujan (asiento, disparo): el juego exige un render controller.
write(join(RP, "render_controllers", "waifus_invisible.render_controllers.json"), {
  format_version: "1.8.0",
  render_controllers: {
    "controller.render.waifus.invisible": {
      geometry: "Geometry.default",
      materials: [{ "*": "Material.default" }],
      textures: ["Texture.default"],
      part_visibility: [{ "*": false }],
    },
  },
});
write(join(RP, "render_controllers", "waifus.render_controllers.json"), {
  format_version: "1.8.0",
  render_controllers: {
    "controller.render.waifus.mount": {
      geometry: "Geometry.mount",
      materials: [{ "*": "Material.default" }],
      textures: ["Texture.mount"],
    },
  },
});

for (const w of WAIFUS) {
  write(join(BP, "entities", `${w.id}.json`), behaviorEntity(w));
  write(join(BP, "spawn_rules", `${w.id}.json`), spawnRule(w));
  if (w.weapon) write(join(BP, "loot_tables", "equipment", `${w.id}.json`), equipment(w));
  write(join(RP, "entity", `${w.id}.entity.json`), clientEntity(w));
}

const lang = (lines) => lines.join("\n") + "\n";
const names = WAIFUS.flatMap((w) => [
  `entity.waifus:${w.id}.name=${w.name}`,
  `item.spawn_egg.entity.waifus:${w.id}.name=Generar a ${w.name}`,
]);
const summonNames = SUMMONS.map((s) => `entity.waifus:${s.id}.name=${s.name}`);
const es = lang(["action.interact.waifus_mimos=Mimos", ...names, ...summonNames]);
const en = lang([
  "action.interact.waifus_mimos=Pet",
  ...summonNames,
  ...WAIFUS.flatMap((w) => [`entity.waifus:${w.id}.name=${w.name}`, `item.spawn_egg.entity.waifus:${w.id}.name=Spawn ${w.name}`]),
]);
// Nombres de los objetos (vienen del pack de objetos, guardados en tools/lang_objetos_*.lang).
const itemLang = (loc) => readFileSync(join(ROOT, "tools", `lang_objetos_${loc}.lang`), "utf8").trimEnd() + "\n";
write(join(RP, "texts", "es_MX.lang"), es + itemLang("es_MX"));
write(join(RP, "texts", "es_ES.lang"), es + itemLang("es_ES"));
write(join(RP, "texts", "en_US.lang"), en + itemLang("en_US"));
write(join(RP, "texts", "languages.json"), ["en_US", "es_MX", "es_ES"]);

// ---------------------------------------------------------------------------
// Recetas (mesa de crafteo, sin forma) para los 37 objetos
// ---------------------------------------------------------------------------
const RECIPES = {
  // Objetos para domar
  pocion_mana: ["glass_bottle", "lapis_lazuli", "glowstone_dust", "sugar"],
  dango_tricolor: ["stick", "wheat", "sugar", "sweet_berries", "dried_kelp"],
  macaron_fontaine: ["wheat", "sugar", "egg", "light_blue_dye"],
  rosa_carmesi: ["wither_rose", "redstone"],
  craneo_obsidiana: ["obsidian", "bone", "snowball"],
  caja_musical: ["noteblock", "gold_ingot", "amethyst_shard"],
  flor_qingxin: ["lily_of_the_valley", "snowball"],
  tarjeta_funeraria: ["paper", "ink_sac", "red_dye"],
  reloj_zafkiel: ["clock", "redstone", "gold_ingot"],
  brasa_solar: ["blaze_powder", "fire_charge", "gold_nugget"],
  carta_astral: ["paper", "lapis_lazuli", "glowstone_dust"],
  brocheta_pescado: ["stick", "cooked_cod", "cooked_salmon"],
  filete_crudo: ["beef", "redstone"],
  peon_ajedrez: ["red_dye", "stone", "gold_nugget"],
  engranaje_dorado: ["gold_ingot", "iron_ingot", "redstone"],
  fruta_tropical: ["apple", "glow_berries", "sugar"],
  tofu_frito: ["bread", "egg"],
  pan_miel: ["bread", "honey_bottle"],
  // Armas y catalizadores
  baston_archimaga: ["blaze_rod", "diamond", "redstone_block"],
  espada_musou: ["diamond_sword", "amethyst_shard", "amethyst_shard", "gold_ingot"],
  espada_fontaine: ["diamond_sword", "prismarine_crystals", "prismarine_shard"],
  guadana_carmesi: ["diamond_hoe", "redstone_block", "blaze_powder"],
  catalizador_estelar: ["amethyst_shard", "packed_ice", "diamond"],
  catalizador_lunar: ["amethyst_shard", "quartz", "ender_pearl"],
  arco_escarcha: ["bow", "packed_ice", "diamond"],
  baculo_homa: ["blaze_rod", "diamond", "gold_ingot", "magma"],
  pistola_zafkiel: ["iron_ingot", "gold_ingot", "clock", "gunpowder"],
  mosquete_zafkiel: ["crossbow", "clock", "gold_ingot"],
  espadon_solar: ["diamond_sword", "gold_block", "blaze_rod"],
  orbe_astrologico: ["ender_pearl", "lapis_lazuli", "glowstone_dust", "gold_ingot"],
  catalizador_tiburon: ["prismarine_crystals", "tropical_fish", "diamond"],
  martillo_sangre: ["diamond_axe", "redstone_block", "iron_block"],
  orbe_destruccion: ["ender_pearl", "redstone_block", "obsidian"],
  llave_cuerda: ["iron_block", "gold_ingot", "redstone"],
  guanteletes_relampago: ["iron_ingot", "copper_ingot", "lightning_rod", "diamond"],
  libro_kagura: ["book", "amethyst_shard", "pink_dye"],
  lanza_strelizia: ["diamond_sword", "redstone_block", "pink_dye"],
};

for (const [id, parts] of Object.entries(RECIPES)) {
  write(join(BP, "recipes", `${id}.json`), {
    format_version: "1.20.10",
    "minecraft:recipe_shapeless": {
      description: { identifier: `waifus:receta_${id}` },
      tags: ["crafting_table"],
      ingredients: parts.map((p) => ({ item: `minecraft:${p}` })),
      result: { item: `waifu:${id}` },
      unlock: [{ item: `minecraft:${parts[0]}` }],
    },
  });
}

console.log(`Listo: ${WAIFUS.length} waifus generadas.`);
