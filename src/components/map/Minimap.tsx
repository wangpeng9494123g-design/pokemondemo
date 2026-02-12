
import React from 'react';
import { useMapStore } from '@/store/useMapStore';
import { cn } from '@/lib/utils';
import { BiomeType } from '@/types';

const getBiomeColor = (type: BiomeType) => {
    switch (type) {
        case 'camp': return 'bg-yellow-500';
        case 'plains': return 'bg-green-400';
        case 'forest': return 'bg-green-800';
        case 'mountain': return 'bg-stone-500';
        case 'lake': return 'bg-blue-400';
        case 'volcano': return 'bg-red-600';
        case 'ruins': return 'bg-purple-500';
        default: return 'bg-gray-500';
    }
};

export const Minimap: React.FC = () => {
    const { province, currentBlockId } = useMapStore();

    if (!province) return null;

    // Calculate bounds to center the map
    const blocks = Object.values(province.blocks);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    blocks.forEach(b => {
        if (b.layoutX < minX) minX = b.layoutX;
        if (b.layoutX > maxX) maxX = b.layoutX;
        if (b.layoutY < minY) minY = b.layoutY;
        if (b.layoutY > maxY) maxY = b.layoutY;
    });

    // Add padding
    const padding = 1;
    const width = maxX - minX + 1 + padding * 2;
    const height = maxY - minY + 1 + padding * 2;

    const cellSize = 12;
    const gap = 8;

    return (
        <div className="bg-black/80 border border-slate-700 rounded-lg p-2 overflow-hidden shadow-2xl relative w-48 h-48">
            <div className="absolute top-1 left-2 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                Provincial Map
            </div>
            
            <div 
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                style={{
                    width: width * (cellSize + gap),
                    height: height * (cellSize + gap),
                    position: 'relative'
                }}
            >
                {/* Connections (Lines) */}
                {blocks.map(block => 
                    block.connections.map(targetId => {
                        const target = province.blocks[targetId];
                        if (!target || targetId < block.id) return null; // Draw once

                        const x1 = (block.layoutX - minX + padding) * (cellSize + gap) + cellSize / 2;
                        const y1 = (block.layoutY - minY + padding) * (cellSize + gap) + cellSize / 2;
                        const x2 = (target.layoutX - minX + padding) * (cellSize + gap) + cellSize / 2;
                        const y2 = (target.layoutY - minY + padding) * (cellSize + gap) + cellSize / 2;

                        // Calculate length and angle
                        const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
                        const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;

                        return (
                            <div 
                                key={`${block.id}-${target.id}`}
                                className="absolute h-0.5 bg-slate-600 origin-center-left z-0"
                                style={{
                                    left: x1,
                                    top: y1,
                                    width: length,
                                    transform: `rotate(${angle}deg)`,
                                    transformOrigin: '0 50%'
                                }}
                            />
                        );
                    })
                )}

                {/* Nodes */}
                {blocks.map(block => (
                    <div
                        key={block.id}
                        className={cn(
                            "absolute rounded-sm z-10 transition-all duration-300",
                            cellSize + "px",
                            getBiomeColor(block.type),
                            currentBlockId === block.id ? "scale-150 ring-2 ring-white z-20 shadow-[0_0_10px_white]" : "opacity-60"
                        )}
                        style={{
                            width: cellSize,
                            height: cellSize,
                            left: (block.layoutX - minX + padding) * (cellSize + gap),
                            top: (block.layoutY - minY + padding) * (cellSize + gap),
                        }}
                        title={block.name}
                    />
                ))}
            </div>
        </div>
    );
};
