import { GridCell, CellType, Pokemon, MapBlock, Province, BiomeType } from '@/types';
import { WILD_POKEMON_POOL, INITIAL_PLATEAU_POOL, ISTVAN_V_POOL, POKEMON_DB } from '@/data/pokemon';
import { generatePokemon } from './pokemonGenerator';

// Constants
const BLOCK_SIZE_MIN = 12;
const BLOCK_SIZE_MAX = 18;
const PROVINCE_BLOCK_COUNT = 50;
const MAIN_LINE_LENGTH = 12;

// --- Ecology Configuration ---
const COMMON_ENEMIES_PER_BLOCK = 4; // Types of common enemies
const ENTITIES_PER_BLOCK = 5; // Total enemy entities to spawn
const CHEST_CHANCE = 0.03; // Chance per walkable cell
const ITEM_CHANCE = 0.05; // Chance per walkable cell

// Loot Tables based on User's Economy Structure
const LOOT_TABLE_BUILDING = [
    { type: 'material', name: '木头', amount: [5, 10] },
    { type: 'material', name: '木板', amount: [1, 3] }, // Processed wood
    { type: 'material', name: '矿石', amount: [3, 8] },
];

const LOOT_TABLE_RESEARCH = [
    { type: 'material', name: '奖券', amount: [1, 2] },
    { type: 'material', name: '科研点', amount: [5, 10] },
];

const LOOT_TABLE_POKEMON = [
    { type: 'consumable', name: '精灵球', amount: [1, 3] },
    { type: 'consumable', name: '魔水', amount: [1, 2] },
    { type: 'material', name: '进化石碎片', amount: [1, 1] },
];

// --- 1. Topology Generation ---

export const generateProvince = (id: string, name: string): Province => {
    // ... (Existing code kept same, will be included in full replacement if needed, 
    // but here I will focus on modifying the spawn logic. 
    // Wait, SearchReplace needs context. I'll replace the spawnEnemies and add spawnLoot)
    const blocks: Record<string, MapBlock> = {};
    const usedPositions = new Set<string>();

    // Helper to add block
    const addBlock = (blockId: string, name: string, type: BiomeType, level: number, isMain: boolean, lx: number, ly: number) => {
        blocks[blockId] = {
            id: blockId,
            name,
            type,
            level,
            isMainLine: isMain,
            connections: [],
            width: Math.floor(Math.random() * (BLOCK_SIZE_MAX - BLOCK_SIZE_MIN + 1)) + BLOCK_SIZE_MIN,
            height: Math.floor(Math.random() * (BLOCK_SIZE_MAX - BLOCK_SIZE_MIN + 1)) + BLOCK_SIZE_MIN,
            layoutX: lx,
            layoutY: ly
        };
        usedPositions.add(`${lx},${ly}`);
    };

    // 1. Generate Main Line (Eastward)
    for (let i = 0; i < MAIN_LINE_LENGTH; i++) {
        const type: BiomeType = i < 4 ? 'plains' : i < 8 ? 'forest' : 'mountain';
        const name = i === 0 ? "营地" : `主路 ${i}`;
        const level = i * 2 + 1;
        
        // Block 0 is Camp (Special)
        if (i === 0) {
            addBlock('0', '营地中心', 'camp', 1, true, 0, 0);
        } else {
            addBlock(`${i}`, name, type, level, true, i, 0);
            // Connect to previous
            connectBlocks(blocks, `${i-1}`, `${i}`);
        }
    }

    // 2. Generate Branches
    let currentId = MAIN_LINE_LENGTH;
    const queue: string[] = Object.keys(blocks); 
    
    while (Object.keys(blocks).length < PROVINCE_BLOCK_COUNT && queue.length > 0) {
        const parentId = queue[Math.floor(Math.random() * queue.length)];
        const parent = blocks[parentId];

        const dirs = [
            { dx: 0, dy: -1 }, // North
            { dx: 0, dy: 1 },  // South
            { dx: 0, dy: -1 }, 
            { dx: 0, dy: 1 }
        ];

        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        const nx = parent.layoutX + dir.dx;
        const ny = parent.layoutY + dir.dy;

        if (!usedPositions.has(`${nx},${ny}`)) {
            const newId = `${currentId++}`;
            const type = parent.type; 
            const level = parent.level + 1; 
            
            addBlock(newId, `区域 ${newId}`, type, level, false, nx, ny);
            connectBlocks(blocks, parentId, newId);
            queue.push(newId);
        }
        
        if (Math.random() < 0.3) {
            const idx = queue.indexOf(parentId);
            if (idx > -1) queue.splice(idx, 1);
        }
    }

    return {
        id,
        name,
        blocks,
        startBlockId: '0'
    };
};

const connectBlocks = (blocks: Record<string, MapBlock>, id1: string, id2: string) => {
    if (!blocks[id1].connections.includes(id2)) blocks[id1].connections.push(id2);
    if (!blocks[id2].connections.includes(id1)) blocks[id2].connections.push(id1);
};

// --- 2. Internal Grid Generation ---

export const generateBlockGrid = (block: MapBlock, province: Province): GridCell[][] => {
    const { width, height, type, connections, id, layoutX, layoutY } = block;
    const grid: GridCell[][] = [];

    // 1. Fill Base Terrain
    for (let y = 0; y < height; y++) {
        const row: GridCell[] = [];
        for (let x = 0; x < width; x++) {
            let cellType: CellType = 'grass';
            let isWalkable = true;

            // Biome logic
            if (type === 'camp') {
                cellType = 'camp_floor';
            } else if (type === 'forest') {
                if (Math.random() < 0.3) cellType = 'forest';
            } else if (type === 'mountain') {
                cellType = 'mountain';
                if (Math.random() < 0.4) isWalkable = false;
                else cellType = 'grass'; 
            } else if (type === 'lake') {
                cellType = 'water';
            }

            // Walls/Obstacles
            if (type !== 'camp' && Math.random() < 0.05) {
                cellType = 'wall';
                isWalkable = false;
            }

            row.push({ x, y, type: cellType, isWalkable });
        }
        grid.push(row);
    }

    // 2. Place Portals
    connections.forEach(targetId => {
        const target = province.blocks[targetId];
        const dx = target.layoutX - layoutX;
        const dy = target.layoutY - layoutY;

        let px = 0, py = 0;

        if (dx === 1) { px = width - 1; py = Math.floor(height / 2); } 
        else if (dx === -1) { px = 0; py = Math.floor(height / 2); } 
        else if (dy === 1) { px = Math.floor(width / 2); py = height - 1; } 
        else if (dy === -1) { px = Math.floor(width / 2); py = 0; }

        ensureWalkable(grid, px, py);
        grid[py][px].portalTarget = targetId;
        grid[py][px].type = 'empty'; 
    });

    // 3. Place Camp Buildings (Only for Camp Block)
    if (type === 'camp') {
        const cx = Math.floor(width / 2);
        const cy = Math.floor(height / 2);
        
        placeBuilding(grid, cx, cy, 'camp_center');
        placeBuilding(grid, cx - 2, cy, 'lumber_mill');
        placeBuilding(grid, cx + 2, cy, 'mine');
        placeBuilding(grid, cx, cy - 2, 'mana_well');
    }

    // 4. Spawn Ecology (Enemies & Loot)
    if (type !== 'camp') {
        spawnEcology(grid, block);
    }

    return grid;
};

const ensureWalkable = (grid: GridCell[][], x: number, y: number) => {
    if (grid[y] && grid[y][x]) {
        grid[y][x].isWalkable = true;
        grid[y][x].type = 'grass';
    }
};

const placeBuilding = (grid: GridCell[][], x: number, y: number, bType: any) => {
    if (grid[y] && grid[y][x]) {
        grid[y][x].hasBuilding = true;
        grid[y][x].buildingType = bType;
        grid[y][x].isWalkable = true;
    }
};

// --- Ecology System ---

const spawnEcology = (grid: GridCell[][], block: MapBlock) => {
    const validCells: GridCell[] = [];
    
    // Collect valid spawn points
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[0].length; x++) {
            const cell = grid[y][x];
            if (cell.isWalkable && !cell.portalTarget && !cell.hasBuilding) {
                validCells.push(cell);
            }
        }
    }

    // Shuffle valid cells
    for (let i = validCells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [validCells[i], validCells[j]] = [validCells[j], validCells[i]];
    }

    // 1. Determine Pokemon Pool for this Block
    // Logic: 
    // - Unique Pokemon: Determined by block ID hash
    // - Common Pool: 3-4 random ones from the level-appropriate global pool
    
    const globalPool = block.level < 15 ? INITIAL_PLATEAU_POOL : ISTVAN_V_POOL;
    
    // Hash block ID to get a deterministic unique pokemon index
    const blockIdNum = parseInt(block.id) || 0;
    const uniqueIndex = blockIdNum % globalPool.length;
    const uniquePokemon = globalPool[uniqueIndex];
    
    // Select 3-4 other common pokemon (excluding the unique one if possible)
    const commonPool = [uniquePokemon]; // Always include unique in common pool? Or keep it separate? User said "one is unique", implies others don't have it.
    // Let's say the unique one is ONLY found here (or rare elsewhere). 
    // Actually, "unique to this block" means "this block has it, others might not".
    // Let's pick 3 random others.
    while (commonPool.length < 4) {
        const randomPoke = globalPool[Math.floor(Math.random() * globalPool.length)];
        if (!commonPool.some(p => p.id === randomPoke.id)) {
            commonPool.push(randomPoke);
        }
    }

    // 2. Spawn Enemies (approx 5 groups)
    let spawnedCount = 0;
    const enemyLimit = ENTITIES_PER_BLOCK;

    // First spawn the Unique Encounter (guaranteed)
    if (validCells.length > 0) {
        const cell = validCells.pop()!;
        cell.hasEnemy = true;
        cell.isUniqueEncounter = true;
        cell.enemyCount = Math.floor(block.level / 3) + 1; // Unique boss group
        cell.enemyGroup = [
            generatePokemon({ ...uniquePokemon, level: block.level + 2 }), // Boss is higher level
            generatePokemon({ ...uniquePokemon, level: block.level })
        ];
        spawnedCount++;
    }

    // Spawn remaining common enemies
    while (spawnedCount < enemyLimit && validCells.length > 0) {
        const cell = validCells.pop()!;
        cell.hasEnemy = true;
        const count = Math.max(1, Math.min(3, Math.floor(block.level / 2) + 1));
        cell.enemyCount = count;
        
        // Pick from common pool (excluding the unique one mostly, or mix)
        // Let's mix freely from the 4 selected types
        const base = commonPool[Math.floor(Math.random() * commonPool.length)];
        cell.enemyGroup = Array(count).fill(0).map(() => 
            generatePokemon({ ...base, level: block.level })
        );
        spawnedCount++;
    }

    // 3. Spawn Loot (Chests & Items)
    // We still have validCells remaining
    while (validCells.length > 0) {
        const cell = validCells.pop()!;
        const rand = Math.random();
        
        if (rand < CHEST_CHANCE) {
            // Spawn Chest
            cell.hasChest = true;
            // Determine loot based on tables
            const lootType = Math.random();
            let lootTable = LOOT_TABLE_BUILDING;
            if (lootType > 0.6) lootTable = LOOT_TABLE_RESEARCH;
            if (lootType > 0.9) lootTable = LOOT_TABLE_POKEMON;

            const lootItem = lootTable[Math.floor(Math.random() * lootTable.length)];
            const amount = Math.floor(Math.random() * (lootItem.amount[1] - lootItem.amount[0] + 1)) + lootItem.amount[0];
            
            cell.chestLoot = [{
                type: lootItem.type,
                name: lootItem.name,
                amount: amount
            }];

        } else if (rand < CHEST_CHANCE + ITEM_CHANCE) {
            // Spawn Floor Item
            cell.hasItem = true;
            const lootTable = [...LOOT_TABLE_BUILDING, ...LOOT_TABLE_POKEMON]; // Floor items usually materials or consumables
            const lootItem = lootTable[Math.floor(Math.random() * lootTable.length)];
             const amount = Math.floor(Math.random() * (lootItem.amount[1] - lootItem.amount[0] + 1)) + lootItem.amount[0];

            cell.itemLoot = {
                type: lootItem.type,
                name: lootItem.name,
                amount: amount
            };
        }
    }
};
