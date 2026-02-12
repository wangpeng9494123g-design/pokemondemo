import { Pokemon, Skill } from '@/types';

const TACKLE: Skill = { id: 'tackle', name: '撞击', type: 'Wind', power: 40, accuracy: 100, description: '基础攻击', cooldown: 0, range: 1, category: 'Damage' };
const EMBER: Skill = { id: 'ember', name: '火花', type: 'Fire', power: 40, accuracy: 100, description: '火焰攻击', cooldown: 0, range: 3, category: 'Damage' };
const WATER_GUN: Skill = { id: 'water_gun', name: '水枪', type: 'Water', power: 40, accuracy: 100, description: '水流攻击', cooldown: 0, range: 3, category: 'Damage' };
const THUNDER_SHOCK: Skill = { id: 'thunder_shock', name: '电击', type: 'Light', power: 40, accuracy: 100, description: '电流攻击', cooldown: 0, range: 3, category: 'Damage' };

// New Skills
const FLAME_BURST: Skill = { id: 'flame_burst', name: '烈焰溅射', type: 'Fire', power: 60, accuracy: 90, description: '强力火焰', cooldown: 2, range: 3, category: 'Damage' };
const HEAL_PULSE: Skill = { id: 'heal_pulse', name: '治愈波动', type: 'Light', power: 0, accuracy: 100, description: '治疗', cooldown: 3, category: 'Heal', range: 4 }; 
const AQUA_RING: Skill = { id: 'aqua_ring', name: '水流环', type: 'Water', power: 0, accuracy: 100, description: '治疗', cooldown: 3, category: 'Heal', range: 4 };
const RAZOR_LEAF: Skill = { id: 'razor_leaf', name: '飞叶快刀', type: 'Wind', power: 55, accuracy: 95, description: '锋利的叶片', cooldown: 1, range: 3, category: 'Damage' };
const HOWL: Skill = { id: 'howl', name: '长嚎', type: 'Wind', power: 0, accuracy: 100, description: '提升攻击', cooldown: 3, category: 'Buff', range: 0 }; // Self buff

// Additional Skills
const BITE: Skill = { id: 'bite', name: '咬住', type: 'Dark', power: 60, accuracy: 100, description: '用力咬合', cooldown: 0, range: 1, category: 'Damage' };
const DARK_PULSE: Skill = { id: 'dark_pulse', name: '恶之波动', type: 'Dark', power: 80, accuracy: 100, description: '黑暗光环', cooldown: 2, range: 3, category: 'Damage' };
const FIRE_SPIN: Skill = { id: 'fire_spin', name: '火焰旋涡', type: 'Fire', power: 35, accuracy: 90, description: '困住敌人', cooldown: 1, range: 3, category: 'Damage' };
const BUBBLE: Skill = { id: 'bubble', name: '泡沫', type: 'Water', power: 40, accuracy: 100, description: '泡沫攻击', cooldown: 0, range: 3, category: 'Damage' };
const SPARK: Skill = { id: 'spark', name: '电光', type: 'Light', power: 65, accuracy: 100, description: '令人麻痹的电击', cooldown: 1, range: 1, category: 'Damage' }; // Physical electric move usually
const VINE_WHIP: Skill = { id: 'vine_whip', name: '藤鞭', type: 'Wind', power: 45, accuracy: 100, description: '藤蔓鞭打', cooldown: 0, range: 2, category: 'Damage' };
const HYDRO_PUMP: Skill = { id: 'hydro_pump', name: '水炮', type: 'Water', power: 110, accuracy: 80, description: '巨大的水流', cooldown: 4, range: 4, category: 'Damage' };
const SOLAR_BEAM: Skill = { id: 'solar_beam', name: '日光束', type: 'Wind', power: 120, accuracy: 100, description: '积蓄日光并发射', cooldown: 4, range: 5, category: 'Damage' };
const FIRE_BLAST: Skill = { id: 'fire_blast', name: '大字爆炎', type: 'Fire', power: 110, accuracy: 85, description: '巨大的火焰', cooldown: 4, range: 4, category: 'Damage' };
const THUNDER: Skill = { id: 'thunder', name: '打雷', type: 'Light', power: 110, accuracy: 70, description: '巨大的雷电', cooldown: 4, range: 4, category: 'Damage' };
const SHADOW_BALL: Skill = { id: 'shadow_ball', name: '暗影球', type: 'Dark', power: 80, accuracy: 100, description: '幽灵般的能量球', cooldown: 2, range: 3, category: 'Damage' };

export const SKILL_POOL = [
    TACKLE, EMBER, WATER_GUN, THUNDER_SHOCK,
    FLAME_BURST, HEAL_PULSE, AQUA_RING, RAZOR_LEAF, HOWL,
    BITE, DARK_PULSE, FIRE_SPIN, BUBBLE, SPARK, VINE_WHIP,
    HYDRO_PUMP, SOLAR_BEAM, FIRE_BLAST, THUNDER, SHADOW_BALL
];

export const POKEMON_DB: Record<string, Pokemon> = {
  // --- Fire ---
  'charmander': {
    id: 'charmander', name: '小火龙', element: 'Fire',
    stats: { hp: 120, maxHp: 120, atk: 52, def: 43, speed: 65 },
    skills: [EMBER, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/charmander.gif',
    moveRange: 3, attackRange: 1
  },
  'charmeleon': {
    id: 'charmeleon', name: '火恐龙', element: 'Fire',
    stats: { hp: 150, maxHp: 150, atk: 64, def: 58, speed: 80 },
    skills: [EMBER, FLAME_BURST, TACKLE], level: 16, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/charmeleon.gif',
    moveRange: 3, attackRange: 1
  },
  'charizard': {
    id: 'charizard', name: '喷火龙', element: 'Fire',
    stats: { hp: 200, maxHp: 200, atk: 84, def: 78, speed: 100 },
    skills: [FLAME_BURST, FIRE_BLAST, TACKLE], level: 36, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/charizard.gif',
    moveRange: 4, attackRange: 3
  },
  'vulpix': {
    id: 'vulpix', name: '六尾', element: 'Fire',
    stats: { hp: 110, maxHp: 110, atk: 41, def: 40, speed: 65 },
    skills: [EMBER, FIRE_SPIN], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/vulpix.gif',
    moveRange: 3, attackRange: 3
  },
  'ninetales': {
    id: 'ninetales', name: '九尾', element: 'Fire',
    stats: { hp: 180, maxHp: 180, atk: 76, def: 75, speed: 100 },
    skills: [FIRE_SPIN, FLAME_BURST, FIRE_BLAST], level: 30, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/ninetales.gif',
    moveRange: 4, attackRange: 3
  },

  // --- Water ---
  'squirtle': {
    id: 'squirtle', name: '杰尼龟', element: 'Water',
    stats: { hp: 130, maxHp: 130, atk: 48, def: 65, speed: 43 },
    skills: [WATER_GUN, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/squirtle.gif',
    moveRange: 3, attackRange: 1
  },
  'wartortle': {
    id: 'wartortle', name: '卡咪龟', element: 'Water',
    stats: { hp: 160, maxHp: 160, atk: 63, def: 80, speed: 58 },
    skills: [WATER_GUN, BUBBLE, TACKLE], level: 16, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/wartortle.gif',
    moveRange: 3, attackRange: 1
  },
  'blastoise': {
    id: 'blastoise', name: '水箭龟', element: 'Water',
    stats: { hp: 220, maxHp: 220, atk: 83, def: 100, speed: 78 },
    skills: [BUBBLE, HYDRO_PUMP, AQUA_RING], level: 36, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/blastoise.gif',
    moveRange: 2, attackRange: 4
  },
  'psyduck': {
    id: 'psyduck', name: '可达鸭', element: 'Water',
    stats: { hp: 125, maxHp: 125, atk: 52, def: 48, speed: 55 },
    skills: [WATER_GUN, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/psyduck.gif',
    moveRange: 3, attackRange: 1
  },
  'golduck': {
    id: 'golduck', name: '哥达鸭', element: 'Water',
    stats: { hp: 190, maxHp: 190, atk: 82, def: 78, speed: 85 },
    skills: [WATER_GUN, HYDRO_PUMP, TACKLE], level: 33, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/golduck.gif',
    moveRange: 4, attackRange: 1
  },

  // --- Wind (Grass) ---
  'bulbasaur': {
    id: 'bulbasaur', name: '妙蛙种子', element: 'Wind',
    stats: { hp: 125, maxHp: 125, atk: 49, def: 49, speed: 45 },
    skills: [VINE_WHIP, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/bulbasaur.gif',
    moveRange: 3, attackRange: 1
  },
  'ivysaur': {
    id: 'ivysaur', name: '妙蛙草', element: 'Wind',
    stats: { hp: 155, maxHp: 155, atk: 62, def: 63, speed: 60 },
    skills: [VINE_WHIP, RAZOR_LEAF, TACKLE], level: 16, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/ivysaur.gif',
    moveRange: 3, attackRange: 1
  },
  'venusaur': {
    id: 'venusaur', name: '妙蛙花', element: 'Wind',
    stats: { hp: 210, maxHp: 210, atk: 82, def: 83, speed: 80 },
    skills: [RAZOR_LEAF, SOLAR_BEAM, HOWL], level: 36, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/venusaur.gif',
    moveRange: 2, attackRange: 3
  },
  'oddish': {
    id: 'oddish', name: '走路草', element: 'Wind',
    stats: { hp: 115, maxHp: 115, atk: 50, def: 55, speed: 30 },
    skills: [VINE_WHIP, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/oddish.gif',
    moveRange: 2, attackRange: 1
  },
  'gloom': {
    id: 'gloom', name: '臭臭花', element: 'Wind',
    stats: { hp: 140, maxHp: 140, atk: 65, def: 70, speed: 40 },
    skills: [VINE_WHIP, RAZOR_LEAF, TACKLE], level: 21, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/gloom.gif',
    moveRange: 2, attackRange: 1
  },

  // --- Light (Electric) ---
  'pikachu': {
    id: 'pikachu', name: '皮卡丘', element: 'Light',
    stats: { hp: 100, maxHp: 100, atk: 55, def: 40, speed: 90 },
    skills: [THUNDER_SHOCK, SPARK, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/pikachu.gif',
    moveRange: 4, attackRange: 1
  },
  'raichu': {
    id: 'raichu', name: '雷丘', element: 'Light',
    stats: { hp: 130, maxHp: 130, atk: 90, def: 55, speed: 110 },
    skills: [SPARK, THUNDER, TACKLE], level: 16, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/raichu.gif',
    moveRange: 4, attackRange: 1
  },
  'magnemite': {
    id: 'magnemite', name: '小磁怪', element: 'Light',
    stats: { hp: 100, maxHp: 100, atk: 35, def: 70, speed: 45 },
    skills: [THUNDER_SHOCK, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/magnemite.gif',
    moveRange: 3, attackRange: 3
  },
  'magneton': {
    id: 'magneton', name: '三合一磁怪', element: 'Light',
    stats: { hp: 140, maxHp: 140, atk: 60, def: 95, speed: 70 },
    skills: [SPARK, THUNDER_SHOCK, TACKLE], level: 30, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/magneton.gif',
    moveRange: 3, attackRange: 3
  },
  'joltik': { 
    id: 'joltik', name: '电电虫', element: 'Light',
    stats: { hp: 90, maxHp: 90, atk: 47, def: 50, speed: 65 },
    skills: [THUNDER_SHOCK, BITE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/joltik.gif',
    moveRange: 4, attackRange: 1
  },

  // --- Dark ---
  'eevee': { 
    id: 'eevee', name: '伊布', element: 'Dark',
    stats: { hp: 110, maxHp: 110, atk: 55, def: 50, speed: 55 },
    skills: [TACKLE, BITE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/eevee.gif',
    moveRange: 3, attackRange: 1
  },
  'umbreon': {
    id: 'umbreon', name: '月亮伊布', element: 'Dark',
    stats: { hp: 180, maxHp: 180, atk: 65, def: 110, speed: 65 },
    skills: [BITE, DARK_PULSE, TACKLE], level: 16, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/umbreon.gif',
    moveRange: 3, attackRange: 1
  },
  'gastly': {
    id: 'gastly', name: '鬼斯', element: 'Dark',
    stats: { hp: 90, maxHp: 90, atk: 35, def: 30, speed: 80 },
    skills: [BITE, TACKLE], level: 5, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/gastly.gif',
    moveRange: 4, attackRange: 3
  },
  'haunter': {
    id: 'haunter', name: '鬼斯通', element: 'Dark',
    stats: { hp: 115, maxHp: 115, atk: 50, def: 45, speed: 95 },
    skills: [BITE, SHADOW_BALL], level: 25, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/haunter.gif',
    moveRange: 4, attackRange: 3
  },
  'gengar': { 
    id: 'gengar', name: '耿鬼', element: 'Dark',
    stats: { hp: 150, maxHp: 150, atk: 65, def: 60, speed: 110 },
    skills: [SHADOW_BALL, DARK_PULSE, BITE], level: 35, exp: 0,
    sprite: 'https://img.pokemondb.net/sprites/black-white/anim/normal/gengar.gif',
    moveRange: 4, attackRange: 3
  }
};

export const INITIAL_PLAYER_TEAM = [POKEMON_DB['charmander']];

// Zone Pools
export const INITIAL_PLATEAU_POOL = [
    POKEMON_DB['charmander'], POKEMON_DB['squirtle'], POKEMON_DB['bulbasaur'], 
    POKEMON_DB['pikachu'], POKEMON_DB['eevee'], POKEMON_DB['vulpix'], 
    POKEMON_DB['psyduck'], POKEMON_DB['oddish'], POKEMON_DB['magnemite'], 
    POKEMON_DB['joltik'], POKEMON_DB['gastly']
];

export const ISTVAN_V_POOL = [
    POKEMON_DB['charmeleon'], POKEMON_DB['wartortle'], POKEMON_DB['ivysaur'], 
    POKEMON_DB['raichu'], POKEMON_DB['umbreon'], POKEMON_DB['ninetales'], 
    POKEMON_DB['golduck'], POKEMON_DB['gloom'], POKEMON_DB['magneton'], 
    POKEMON_DB['haunter'], POKEMON_DB['charizard'], POKEMON_DB['blastoise'],
    POKEMON_DB['venusaur'], POKEMON_DB['gengar']
];

export const WILD_POKEMON_POOL = Object.values(POKEMON_DB);
