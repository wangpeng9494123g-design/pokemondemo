import React, { useEffect } from 'react';
import { useMapStore } from '@/store/useMapStore';
import { cn } from '@/lib/utils';
import { User, Skull, Trees, Mountain, BookOpen, Users, Home, Tent, Shovel, Axe, Droplet, Hammer, ArrowBigRight, ArrowBigLeft, ArrowBigUp, ArrowBigDown, Coins, Package, Sparkles } from 'lucide-react';
import { CellType, BuildingType, GridCell } from '@/types';
import { Minimap } from './Minimap';
import { useGameFlowStore } from '@/store/useGameFlowStore';
import { useBattleStore } from '@/store/useBattleStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { INITIAL_PLAYER_TEAM, WILD_POKEMON_POOL, INITIAL_PLATEAU_POOL, ISTVAN_V_POOL } from '@/data/pokemon';
import { generatePokemon } from '@/utils/pokemonGenerator';

const BuildingIcon = ({ type }: { type: BuildingType }) => {
    switch (type) {
        case 'camp_center': return <Home className="w-6 h-6 text-yellow-400 drop-shadow-lg" />;
        case 'lumber_mill': return <Axe className="w-5 h-5 text-amber-700" />;
        case 'mine': return <Shovel className="w-5 h-5 text-stone-400" />;
        case 'mana_well': return <Droplet className="w-5 h-5 text-blue-400 animate-pulse" />;
        case 'workshop': return <Hammer className="w-5 h-5 text-orange-400" />;
        case 'tent': return <Tent className="w-5 h-5 text-green-400" />;
        default: return null;
    }
};

const CellIcon = ({ type, portalTarget }: { type: CellType, portalTarget?: string }) => {
  if (portalTarget) {
      return <div className="w-full h-full bg-purple-500/30 animate-pulse border-2 border-purple-400 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full animate-ping" />
      </div>;
  }

  switch (type) {
    case 'forest': return <Trees className="w-4 h-4 text-green-900 opacity-50" />;
    case 'mountain': return <Mountain className="w-4 h-4 text-stone-800 opacity-50" />;
    case 'camp_floor': return null;
    default: return null;
  }
};

const getCellColor = (type: CellType) => {
  switch (type) {
    case 'wall': return 'bg-slate-700';
    case 'water': return 'bg-blue-400';
    case 'forest': return 'bg-green-700';
    case 'mountain': return 'bg-stone-600';
    case 'camp_floor': return 'bg-amber-900/40 border-amber-800/50';
    case 'grass':
    default: return 'bg-green-500';
  }
};

const getBiomeBackground = (biome: string) => {
    switch (biome) {
        case 'camp': return 'bg-amber-950/20';
        case 'plains': return 'bg-green-900/20';
        case 'forest': return 'bg-emerald-950/30';
        case 'mountain': return 'bg-stone-900/30';
        case 'lake': return 'bg-blue-950/30';
        case 'volcano': return 'bg-red-950/20';
        case 'ruins': return 'bg-purple-950/20';
        default: return 'bg-black';
    }
};

import { TerrainTile } from './TerrainTile';

export const GridMap: React.FC = () => {
  const { grid, playerPosition, movePlayer, initMap, checkEncounter, clearEncounter, province, currentBlockId, collectLoot } = useMapStore();
  const { setScene } = useGameFlowStore();
  const { startBattle } = useBattleStore();
  const { team, addPokemon, level, exp, maxExp, wood, ore, mana, maxMana, gold, buildings, storage, refillMana, addResources, addItem } = usePlayerStore();

  const getAssignedWorker = (buildingType: BuildingType) => {
      const building = buildings[buildingType];
      if (!building?.assignedPokemonId) return null;
      return [...team, ...storage].find(p => p.id === building.assignedPokemonId);
  };

  // Viewport Settings
  const VIEWPORT_W = 9;
  const VIEWPORT_H = 13;
  
  const currentBlock = province?.blocks[currentBlockId || ''];
  const currentZoneName = currentBlock?.name || "未知区域";

  // Initialize map and team on mount if empty
  const [initialized, setInitialized] = React.useState(false);
  
  useEffect(() => {
    if (!province) {
      initMap();
    }
    
    if (team.length === 0 && !initialized) {
        setInitialized(true);
        if (usePlayerStore.getState().team.length === 0) {
            INITIAL_PLAYER_TEAM.forEach(p => addPokemon(generatePokemon(p)));
        }
    }
  }, [province, initMap, team, addPokemon, initialized]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'ArrowUp') movePlayer('up');
      if (e.key === 's' || e.key === 'ArrowDown') movePlayer('down');
      if (e.key === 'a' || e.key === 'ArrowLeft') movePlayer('left');
      if (e.key === 'd' || e.key === 'ArrowRight') movePlayer('right');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer]);

  // Check encounters after movement
  useEffect(() => {
    const { x, y } = playerPosition;
    const currentCell = grid[y]?.[x];
    if (currentCell?.type === 'camp_floor') {
        refillMana();
    }

    if (checkEncounter()) {
      const cell = grid[y]?.[x]; 
      if (!cell) {
          clearEncounter(x, y);
          return;
      }
      
      if (cell.enemyGroup && cell.enemyGroup.length > 0) {
          const encounterEnemies = cell.enemyGroup.map(base => generatePokemon(base));
          startBattle(team, encounterEnemies);
      } else {
          // Fallback if no group pre-generated
          const count = cell.enemyCount || 1;
          const enemies = Array(count).fill(0).map(() => {
              const pool = INITIAL_PLATEAU_POOL; // Default pool
              const base = pool[Math.floor(Math.random() * pool.length)];
              return generatePokemon(base); 
          });
          startBattle(team, enemies);
      }
      
      useGameFlowStore.getState().setEncounterLocation(x, y);
      setScene('battle');
    }
  }, [playerPosition, checkEncounter, startBattle, setScene, team, grid, clearEncounter]);

  const handleCellClick = (cell: GridCell) => {
      // 1. Building Interaction
      if (cell.hasBuilding && cell.buildingType) {
          handleBuildingClick(cell.buildingType, cell.x, cell.y);
          return;
      }

      // Check distance (must be adjacent or on top)
      const dist = Math.abs(playerPosition.x - cell.x) + Math.abs(playerPosition.y - cell.y);
      if (dist > 1) return;

      // 2. Chest Interaction
      if (cell.hasChest && cell.chestLoot) {
          const lootSummary: string[] = [];
          cell.chestLoot.forEach(loot => {
              if (loot.name === '木头') addResources({ wood: loot.amount });
              else if (loot.name === '矿石') addResources({ ore: loot.amount });
              else if (loot.name === '魔水') addResources({ mana: loot.amount });
              else {
                  addItem({ id: loot.name, name: loot.name, count: loot.amount, type: loot.type as any });
              }
              lootSummary.push(`${loot.name} x${loot.amount}`);
          });
          collectLoot(cell.x, cell.y);
          alert(`打开宝箱获得了: ${lootSummary.join(', ')}`);
          return;
      }
      
      // 3. Item Interaction
      if (cell.hasItem && cell.itemLoot) {
          const loot = cell.itemLoot;
          if (loot.name === '木头') addResources({ wood: loot.amount });
          else if (loot.name === '矿石') addResources({ ore: loot.amount });
          else if (loot.name === '魔水') addResources({ mana: loot.amount });
          else {
              addItem({ id: loot.name, name: loot.name, count: loot.amount, type: loot.type as any });
          }
          collectLoot(cell.x, cell.y);
          // Small toast or sound would be better, but alert for now
          console.log(`捡到了: ${loot.name} x${loot.amount}`);
      }
  };

  const handleBuildingClick = (buildingType: BuildingType, buildingX: number, buildingY: number) => {
      const dx = Math.abs(playerPosition.x - buildingX);
      const dy = Math.abs(playerPosition.y - buildingY);
      
      if (dx <= 1 && dy <= 1) {
          useGameFlowStore.getState().setBuildingInteraction(buildingType);
      } else {
          console.log("太远了，无法交互");
      }
  };

  if (!province || !grid || !grid.length) return <div className="text-white">加载地图中...</div>;

  // Calculate viewport
  const startX = playerPosition.x - Math.floor(VIEWPORT_W / 2);
  const startY = playerPosition.y - Math.floor(VIEWPORT_H / 2);

  const visibleRows = Array.from({ length: VIEWPORT_H }, (_, dy) => {
    const y = startY + dy;
    return Array.from({ length: VIEWPORT_W }, (_, dx) => {
      const x = startX + dx;
      if (y >= 0 && y < grid.length && grid[y] && x >= 0 && x < grid[y].length) {
        return grid[y][x];
      }
      return null;
    });
  });

  return (
    <div className={cn(
        "flex flex-col items-center justify-center h-full w-full overflow-hidden relative transition-colors duration-1000",
        getBiomeBackground(currentBlock?.type || 'plains')
    )}>
      {/* HUD: Resources & Level */}
      <div className="absolute top-0 left-0 right-0 z-50 p-2 flex flex-col gap-2 pointer-events-none">
          <div className="flex justify-between items-start gap-2">
              <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-700 backdrop-blur-sm flex flex-col gap-1 min-w-[120px]">
                  <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border border-yellow-500">
                          <span className="font-bold text-yellow-400">{level}</span>
                      </div>
                      <div className="flex-1">
                          <div className="text-xs text-white font-bold">训练师</div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden border border-black">
                              <div className="h-full bg-blue-500 transition-all" style={{ width: `${(exp / maxExp) * 100}%` }} />
                          </div>
                      </div>
                  </div>
              </div>

              <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-700 backdrop-blur-sm flex gap-3 text-xs font-bold shadow-lg">
                  <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 text-amber-600"><Axe className="w-3 h-3" /> {wood}</div>
                  </div>
                  <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 text-stone-400"><Shovel className="w-3 h-3" /> {ore}</div>
                  </div>
                  <div className="flex flex-col items-center">
                      <div className="flex items-center gap-1 text-blue-400"><Droplet className="w-3 h-3" /> {mana}/{maxMana}</div>
                  </div>
                  <div className="flex flex-col items-center border-l border-slate-700 pl-3">
                      <div className="flex items-center gap-1 text-yellow-400"><Coins className="w-3 h-3" /> {gold}</div>
                  </div>
              </div>
          </div>
      </div>

      {/* Zone HUD */}
      <div className="absolute bottom-4 left-4 z-40 bg-black/60 px-4 py-2 rounded-lg border border-white/20 backdrop-blur-sm flex flex-col gap-1">
          <h2 className="text-xl font-bold text-yellow-400 font-mono tracking-widest uppercase">
              {currentZoneName}
          </h2>
          <div className="text-xs text-gray-400">
              Lv.{currentBlock?.level} | 坐标: {playerPosition.x}, {playerPosition.y}
          </div>
      </div>

      {/* Minimap (Top Right) */}
      <div className="absolute top-16 right-4 z-40">
          <Minimap />
      </div>

      {/* UI Overlay (Buttons) */}
      <div className="absolute bottom-24 right-4 z-50 flex flex-col gap-2 pointer-events-auto">
        <button 
          onClick={() => setScene('team')}
          className="p-3 bg-green-600 rounded-full text-white shadow-lg hover:bg-green-500 transition-transform active:scale-95"
          title="Team"
        >
          <Users className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setScene('menu')}
          className="p-3 bg-blue-600 rounded-full text-white shadow-lg hover:bg-blue-500 transition-transform active:scale-95"
          title="Pokedex"
        >
          <BookOpen className="w-6 h-6" />
        </button>
      </div>

      {/* Grid Container */}
      <div 
        className="grid gap-0 bg-black/50 p-2 rounded-lg shadow-2xl border-4 border-slate-800 mt-12 backdrop-blur-sm"
        style={{
          gridTemplateColumns: `repeat(${VIEWPORT_W}, minmax(0, 1fr))`,
          width: 'fit-content',
        }}
      >
        {visibleRows.map((row, localY) => (
          <React.Fragment key={localY}>
            {row.map((cell, localX) => {
                if (!cell) {
                return (
                    <div 
                    key={`void-${localX}-${localY}`}
                    className="w-10 h-10 sm:w-12 sm:h-12 bg-black opacity-50"
                    />
                );
                }

                const { x, y } = cell;
                const isPlayerHere = playerPosition.x === x && playerPosition.y === y;
                
                return (
                  <div key={`${x}-${y}`} className="w-10 h-10 sm:w-12 sm:h-12" style={{ '--tile-size': '3rem' } as React.CSSProperties}>
                    <TerrainTile 
                        type={cell.type} 
                        isWalkable={cell.isWalkable}
                        onClick={() => handleCellClick(cell)}
                        className={cell.portalTarget ? "animate-pulse ring-2 ring-purple-500/50 z-10" : ""}
                        x={cell.x}
                        y={cell.y}
                    >
                        <CellIcon type={cell.type} portalTarget={cell.portalTarget} />
                        
                        {/* Buildings */}
                        {cell.hasBuilding && cell.buildingType && (
                            <div className="absolute inset-0 flex items-center justify-center z-20 animate-bounce-slow">
                                <BuildingIcon type={cell.buildingType} />
                                {getAssignedWorker(cell.buildingType) && (
                                    <div className="absolute -top-3 -right-3 w-6 h-6 z-30 animate-pulse bg-slate-900/80 rounded-full border border-yellow-500 shadow-sm flex items-center justify-center">
                                        <img 
                                            src={getAssignedWorker(cell.buildingType)!.sprite} 
                                            alt="worker" 
                                            className="w-5 h-5 object-contain pixelated"
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {/* Chests */}
                        {cell.hasChest && (
                            <div className="absolute inset-0 flex items-center justify-center z-20 animate-bounce cursor-pointer hover:scale-110 transition-transform">
                                <Package className="w-6 h-6 text-amber-500 drop-shadow-md fill-amber-700" />
                            </div>
                        )}

                        {/* Items */}
                        {cell.hasItem && (
                            <div className="absolute inset-0 flex items-center justify-center z-20 animate-pulse cursor-pointer hover:scale-110 transition-transform">
                                <Sparkles className="w-5 h-5 text-yellow-300 drop-shadow-md" />
                            </div>
                        )}

                        {/* Enemies */}
                        {cell.hasEnemy && !isPlayerHere && !cell.portalTarget && (
                        <div className={cn(
                            "absolute flex items-center justify-center animate-pulse z-20", 
                            cell.enemyCount && cell.enemyCount >= 9 ? "w-[300%] h-[300%] -top-[100%] -left-[100%]" :
                            cell.enemyCount && cell.enemyCount >= 4 ? "w-[200%] h-[200%] -top-[50%] -left-[50%]" :
                            "inset-0"
                        )}>
                            {cell.enemyGroup && cell.enemyGroup.length > 0 ? (
                                <img 
                                    src={cell.enemyGroup[0].sprite} 
                                    alt="enemy" 
                                    className={cn(
                                        "object-contain pixelated drop-shadow-md transition-all",
                                        cell.enemyCount && cell.enemyCount >= 9 ? "w-24 h-24" :
                                        cell.enemyCount && cell.enemyCount >= 4 ? "w-16 h-16" :
                                        "w-10 h-10"
                                    )}
                                />
                            ) : (
                                <Skull className="w-8 h-8 text-red-900 drop-shadow-md" />
                            )}
                            <span className="absolute bottom-0 right-0 bg-red-600 text-white text-[10px] px-1 rounded-full font-bold">
                                {cell.enemyCount}
                            </span>
                        </div>
                        )}

                        {/* Player */}
                        {isPlayerHere && (
                        <div className="absolute inset-0 flex items-center justify-center z-30">
                            <img 
                                src="https://img.pokemondb.net/sprites/black-white/anim/normal/pikachu.gif" 
                                srcSet="https://play.pokemonshowdown.com/sprites/trainers/ash.png"
                                alt="Ash"
                                className="w-full h-full object-contain pixelated drop-shadow-lg scale-125"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.parentElement?.classList.add('fallback-icon');
                                }}
                            />
                            <User className="hidden fallback-icon:block w-8 h-8 text-white drop-shadow-lg fill-white" />
                        </div>
                        )}
                    </TerrainTile>
                  </div>
                );
            })}
          </React.Fragment>
        ))}
      </div>
      
      <div className="mt-4 text-white text-sm opacity-50">
        使用 WASD 或方向键移动。踩到传送门可切换区域。
      </div>
    </div>
  );
};
