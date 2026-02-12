export type ElementType = 'Fire' | 'Water' | 'Wind' | 'Light' | 'Dark';

export interface Stats {
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
}

export type SkillCategory = 'Single' | 'AOE' | 'Buff' | 'Heal';

export interface Buff {
  type: 'atk' | 'def' | 'speed';
  value: number; // Percentage increase (e.g., 0.2 for 20%)
  duration: number; // Turns
}

export interface Skill {
  id: string;
  name: string;
  type: ElementType;
  category: SkillCategory;
  power: number; // Damage or Heal amount
  accuracy: number;
  description: string;
  cooldown: number; // in turns
  range: number; // Cast range
  aoeRadius?: number; // For AOE skills (e.g., 1 for 3x3, 0 for 1x1)
  buff?: Buff; // For Buff skills
}

export interface Pokemon {
  id: string;
  name: string;
  element: ElementType;
  stats: Stats;
  skills: Skill[];
  level: number;
  exp: number;
  sprite: string; // URL or asset path
  isWild?: boolean;
  moveRange?: number; // Movement range on battle grid
  attackRange?: number; // Basic attack range on battle grid
  
  // Growth Systems
  starLevel?: number; // 0-5 stars
  effort?: number; // 努力值 (Effort Value)
  potential?: 'S' | 'A' | 'B' | 'C' | 'D'; // 资质/胚子
  
  // Resources for Upgrade (Stored here? No, inventory. But we need to know what it needs.)
  // Actually, upgrade logic is external.
  // Evolution
  evolutionTarget?: string; // ID of the next form
  evolutionLevel?: number; // Level required
}

export interface Player {
  name: string;
  team: Pokemon[]; // Max 4
  inventory: Item[];
  gold: number;
  diamonds: number;
  
  // Global Growth Resources
  dust: number; // 比宝粉尘 (Core Currency for all upgrades)
  shards: Record<string, number>; // 比宝碎片 (Specific to species)
  skillMaterials: Record<ElementType, number>; // 技能材料 (By Element)
  starMaterials: number; // 升星材料 (Generic or specific?) - Image says "升星材料"
}

export interface Item {
  id: string;
  name: string;
  count: number;
  type: 'consumable' | 'material';
  effect?: (target: Pokemon) => void;
}

export type CellType = 'empty' | 'wall' | 'grass' | 'water' | 'forest' | 'mountain' | 'camp_floor';
export type BuildingType = 'camp_center' | 'lumber_mill' | 'mine' | 'mana_well' | 'workshop' | 'tent';

export interface GridCell {
  x: number;
  y: number;
  type: CellType;
  isWalkable: boolean;
  hasEnemy?: boolean;
  enemyCount?: number; 
  enemyGroup?: Pokemon[]; 
  hasResource?: boolean;
  resourceType?: string;
  hasBuilding?: boolean;
  buildingType?: BuildingType;
  portalTarget?: string; 
  // Map Ecology
  hasChest?: boolean;
  chestLoot?: { type: string; amount: number; name: string }[];
  hasItem?: boolean;
  itemLoot?: { type: string; amount: number; name: string };
  isUniqueEncounter?: boolean; // Marks the unique pokemon of the block
}

export * from './map';

export interface GameState {
  currentScene: 'map' | 'battle' | 'menu' | 'pokedex';
  currentZoneId: number;
  playerPosition: { x: number; y: number };
}
