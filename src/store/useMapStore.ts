import { create } from 'zustand';
import { GridCell, Province } from '@/types';
import { generateProvince, generateBlockGrid } from '@/utils/mapGenerator';
import { usePlayerStore } from '@/store/usePlayerStore';

interface MapState {
  province: Province | null;
  currentBlockId: string | null;
  grid: GridCell[][];
  playerPosition: { x: number; y: number };
  
  // Actions
  initMap: () => void;
  loadBlock: (blockId: string, entryDirection?: 'north' | 'south' | 'east' | 'west') => void;
  movePlayer: (direction: 'up' | 'down' | 'left' | 'right') => void;
  teleportPlayer: (x: number, y: number) => void;
  checkEncounter: () => boolean;
  clearEncounter: (x: number, y: number) => void;
  collectLoot: (x: number, y: number) => void;
}

export const useMapStore = create<MapState>((set, get) => ({
  province: null,
  currentBlockId: null,
  grid: [],
  playerPosition: { x: 2, y: 2 },

  initMap: () => {
    const province = generateProvince('p1', '初始行省');
    set({ province });
    get().loadBlock(province.startBlockId);
  },

  loadBlock: (blockId, entryDirection) => {
    const { province, currentBlockId } = get();
    if (!province) return;

    const block = province.blocks[blockId];
    if (!block) return;

    // Generate grid if not exists (or always regenerate for freshness/randomness? Let's cache if we want persistence, but for now regenerate is simpler memory-wise, though loses changes. Let's stick to regen for MVP, maybe cache later)
    // Actually, if we want to save cleared enemies, we should cache.
    // For now, let's just generate.
    let grid = block.grid;
    if (!grid) {
        grid = generateBlockGrid(block, province);
        block.grid = grid; // Cache it in the block object
    }

    // Determine Spawn Position
    let spawnX = Math.floor(block.width / 2);
    let spawnY = Math.floor(block.height / 2);

    if (entryDirection) {
        // Came from a direction, spawn on opposite side
        if (entryDirection === 'east') { // Entered moving East (from West)
            spawnX = 1; 
            spawnY = Math.floor(block.height / 2);
        } else if (entryDirection === 'west') { // Entered moving West (from East)
            spawnX = block.width - 2;
            spawnY = Math.floor(block.height / 2);
        } else if (entryDirection === 'south') { // Entered moving South (from North)
            spawnX = Math.floor(block.width / 2);
            spawnY = 1;
        } else if (entryDirection === 'north') { // Entered moving North (from South)
            spawnX = Math.floor(block.width / 2);
            spawnY = block.height - 2;
        }
    } else if (blockId === province.startBlockId) {
        // Default spawn for camp
        spawnX = Math.floor(block.width / 2);
        spawnY = Math.floor(block.height / 2);
    }

    // Ensure spawn is safe
    // ...

    set({ 
      currentBlockId: blockId,
      grid,
      playerPosition: { x: spawnX, y: spawnY }
    });
  },

  movePlayer: (direction) => {
    const { playerPosition, grid, loadBlock, currentBlockId, province } = get();
    let { x, y } = playerPosition;

    if (direction === 'up') y -= 1;
    if (direction === 'down') y += 1;
    if (direction === 'left') x -= 1;
    if (direction === 'right') x += 1;

    // Bounds Check
    if (y < 0 || y >= grid.length || x < 0 || x >= grid[0].length) return;

    const targetCell = grid[y][x];

    // Portal Interaction
    if (targetCell.portalTarget) {
        // Move to next block
        let entryDir: 'north' | 'south' | 'east' | 'west' | undefined;
        if (direction === 'up') entryDir = 'north';
        if (direction === 'down') entryDir = 'south';
        if (direction === 'left') entryDir = 'west';
        if (direction === 'right') entryDir = 'east';
        
        loadBlock(targetCell.portalTarget, entryDir);
        return;
    }

    if (targetCell.isWalkable) {
      set({ playerPosition: { x, y } });
    }
  },

  teleportPlayer: (x, y) => set({ playerPosition: { x, y } }),

  checkEncounter: () => {
    const { playerPosition, grid } = get();
    const cell = grid[playerPosition.y]?.[playerPosition.x];
    if (!cell) return false;
    return !!cell.hasEnemy;
  },
  
  clearEncounter: (x, y) => set((state) => {
      const newGrid = [...state.grid];
      if (newGrid[y] && newGrid[y][x]) {
          newGrid[y][x] = { ...newGrid[y][x], hasEnemy: false };
      }
      // Also update the cached block grid
      if (state.province && state.currentBlockId) {
          const block = state.province.blocks[state.currentBlockId];
          if (block) block.grid = newGrid;
      }
      return { grid: newGrid };
  }),

  collectLoot: (x, y) => set((state) => {
      const newGrid = [...state.grid];
      if (newGrid[y] && newGrid[y][x]) {
          newGrid[y][x] = { 
              ...newGrid[y][x], 
              hasChest: false, 
              chestLoot: undefined,
              hasItem: false,
              itemLoot: undefined
          };
      }
      // Also update the cached block grid
      if (state.province && state.currentBlockId) {
          const block = state.province.blocks[state.currentBlockId];
          if (block) block.grid = newGrid;
      }
      return { grid: newGrid };
  }),
}));
