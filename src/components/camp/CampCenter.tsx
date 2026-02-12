
import React from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { ArrowUp, Gem, Hammer } from 'lucide-react';

export const CampCenter: React.FC = () => {
    const { buildings, upgradeBuilding, wood, ore, spendResources } = usePlayerStore();
    const building = buildings.camp_center;
    
    // Cost Formula: Base * Level^1.5
    // Camp Center Cost: Wood 100, Ore 0
    const woodCost = Math.floor(100 * Math.pow(building.level, 1.5));
    const oreCost = 0;
    
    const canAfford = wood >= woodCost && ore >= oreCost;

    const handleUpgrade = () => {
        if (spendResources({ wood: woodCost, ore: oreCost })) {
            upgradeBuilding('camp_center');
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                <h3 className="text-lg font-bold text-yellow-400 mb-2">指挥中心</h3>
                <p className="text-sm text-gray-400 mb-4">
                    营地的核心。升级它可以解锁其他建筑的更高等级。
                </p>
                
                <div className="flex flex-col gap-2">
                    <div className="text-sm font-bold text-white">当前加成:</div>
                    <ul className="list-disc list-inside text-xs text-gray-300">
                        <li>最大建筑等级: {building.level}</li>
                        <li>全局生产速度: +{(building.level - 1) * 5}%</li>
                    </ul>
                </div>
            </div>

            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                <h3 className="text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">升级</h3>
                
                <div className="flex gap-4 mb-4">
                    <div className={`flex flex-col items-center p-2 bg-slate-900 rounded border ${wood >= woodCost ? 'border-slate-600' : 'border-red-900'}`}>
                        <span className="text-xs text-gray-400">木材</span>
                        <span className={`font-bold ${wood >= woodCost ? 'text-white' : 'text-red-500'}`}>{woodCost}</span>
                    </div>
                </div>

                <button 
                    onClick={handleUpgrade}
                    disabled={!canAfford}
                    className="w-full py-3 bg-yellow-600 hover:bg-yellow-500 disabled:bg-slate-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    <ArrowUp className="w-5 h-5" />
                    升级到等级 {building.level + 1}
                </button>
            </div>
        </div>
    );
};
