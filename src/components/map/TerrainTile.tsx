import React from 'react';
import { CellType } from '@/types';
import { cn } from '@/lib/utils';
import { Trees, Mountain, Waves } from 'lucide-react';

// --- Generated Assets (Trae AI) - Darker/Desaturated versions for background readability ---
const IMG_GRASS = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=seamless%20pixel%20art%20grass%20texture%20top%20down%20dark%20muted%20green%20simple%20low%20contrast%20rpg%20background&image_size=square";
const IMG_FOREST = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=seamless%20pixel%20art%20forest%20canopy%20texture%20top%20down%20very%20dark%20green%20low%20contrast%20simple%20rpg%20background&image_size=square";
const IMG_MOUNTAIN = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=seamless%20pixel%20art%20stone%20ground%20texture%20top%20down%20dark%20grey%20low%20contrast%20simple%20rpg%20background&image_size=square";
const IMG_WATER = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=seamless%20pixel%20art%20water%20texture%20top%20down%20dark%20blue%20low%20contrast%20simple%20rpg%20background&image_size=square";
const IMG_CAMP = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=seamless%20pixel%20art%20wood%20floor%20texture%20top%20down%20dark%20brown%20low%20contrast%20simple%20rpg%20background&image_size=square";
const IMG_WALL = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=seamless%20pixel%20art%20dungeon%20wall%20texture%20top%20down%20black%20grey%20low%20contrast%20simple%20rpg%20background&image_size=square";

interface TerrainTileProps {
    type: CellType;
    isWalkable: boolean;
    children?: React.ReactNode;
    className?: string;
    onClick?: () => void;
    x: number;
    y: number;
}

export const TerrainTile: React.FC<TerrainTileProps> = ({ type, isWalkable, children, className, onClick, x, y }) => {
    let bgImage = IMG_GRASS;
    let overlay: React.ReactNode = null;
    let brightness = "brightness-100";

    switch (type) {
        case 'forest':
            bgImage = IMG_FOREST;
            // overlay = <Trees className="absolute text-green-950 opacity-40 w-full h-full p-1" />;
            break;
        case 'mountain':
            bgImage = IMG_MOUNTAIN;
            // overlay = <Mountain className="absolute text-stone-800 opacity-30 w-full h-full p-1" />;
            break;
        case 'water':
            bgImage = IMG_WATER;
            overlay = <div className="absolute inset-0 bg-blue-500/20 animate-pulse" />;
            break;
        case 'camp_floor':
            bgImage = IMG_CAMP;
            break;
        case 'wall':
            bgImage = IMG_WALL;
            break;
        case 'grass':
        default:
            bgImage = IMG_GRASS;
            break;
    }

    if (!isWalkable && type !== 'water') {
        brightness = "brightness-75";
    }

    return (
        <div 
            className={cn(
                "w-full h-full relative overflow-hidden bg-cover shadow-sm",
                brightness,
                "transition-all duration-300",
                className
            )}
            style={{ 
                backgroundImage: `url('${bgImage}')`, 
                imageRendering: 'pixelated',
                // Use CSS variables set by parent for tile size, or fallback to approximate rem conversion
                // But better to use background-position with specific pixel offsets if we know size.
                // Since we rely on Tailwind classes (w-10, w-12), let's use calc with CSS vars if possible.
                // Assuming parent sets --tile-size.
                backgroundSize: '256px 256px', // Large enough to cover multiple tiles
                backgroundPosition: `calc(${x} * -100%) calc(${y} * -100%)` 
                // Wait, percentage in background-position refers to the container's remaining space, not tile index.
                // We need pixel offsets or tile-based offsets.
                // Better approach: background-position: calc(var(--x) * -1 * var(--tile-size)) ...
            }}
            // Pass x/y as CSS vars for the style to use if we move to CSS file, or just inline here.
            // But we don't know tile size in JS easily (it's responsive).
            // HACK: Use 'cover' on a 1x1 tile is what we did before.
            // FIX: To make it seamless, we need fixed pixel size or strict CSS var usage.
            // Let's assume w-10 (40px) and sm:w-12 (48px).
            // We can add a style tag to the head or just use style prop with CSS vars.
        >
            <div 
                className="absolute inset-0 w-full h-full"
                style={{
                    backgroundImage: `url('${bgImage}')`,
                    imageRendering: 'pixelated',
                    backgroundSize: '192px 192px', // 4x4 tiles (at 48px)
                    backgroundPosition: `calc(${x} * -100%) calc(${y} * -100%)` // This is wrong for tiling.
                    // Correct Seamless Logic:
                    // backgroundPosition: `${-x * 48}px ${-y * 48}px`
                }} 
            />
            {/* Let's try a different approach:
                We apply the style to the container div above, but we need to handle the responsive size.
                Actually, we can set --tile-size in the GridMap container and use it here.
            */}
            <div 
                className="absolute inset-0 w-full h-full z-0"
                style={{
                    backgroundImage: `url('${bgImage}')`,
                    imageRendering: 'pixelated',
                    backgroundSize: '192px 192px', // Covers 4x4 area roughly
                    // Use CSS calc to offset. 
                    // Note: 100% in background-position means "align right edge", not "shift by width".
                    // So we MUST use pixels or rems.
                    // Tailwind w-10 = 2.5rem, sm:w-12 = 3rem.
                    // Let's use a CSS variable --tile-size that is defined in GridMap.
                    backgroundPosition: `calc(${x} * -1 * var(--tile-size, 3rem)) calc(${y} * -1 * var(--tile-size, 3rem))`
                }}
            />

            {/* Overlay for extra effects */}
            {overlay && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    {overlay}
                </div>
            )}

            {/* Content (Players, Enemies, Buildings) */}
            <div className="absolute inset-0 z-10">
                {children}
            </div>
            
            {/* Hover Highlight */}
            {onClick && (
                <div className="absolute inset-0 pointer-events-none ring-inset ring-transparent hover:ring-2 hover:ring-white/50 transition-all z-20" />
            )}
        </div>
    );
};
