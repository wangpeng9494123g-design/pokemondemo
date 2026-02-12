
import { Pokemon, GridCell } from './index';

export type BiomeType = 'plains' | 'forest' | 'mountain' | 'lake' | 'volcano' | 'ruins' | 'camp';

export interface MapBlock {
    id: string; // e.g., "1-1"
    name: string;
    type: BiomeType;
    level: number; // Difficulty level
    isMainLine: boolean;
    connections: string[]; // IDs of connected blocks
    grid?: GridCell[][]; // The actual grid, generated on demand or pre-generated
    width: number;
    height: number;
    // Layout position for minimap (logical coordinates)
    layoutX: number;
    layoutY: number;
}

export interface Province {
    id: string;
    name: string;
    blocks: Record<string, MapBlock>;
    startBlockId: string;
}

export interface PortalInfo {
    targetBlockId: string;
    direction: 'north' | 'south' | 'east' | 'west';
}
