import React from 'react';
import { PlayerStats, Enemy } from '../types';
import { Heart, Trophy, Flame, Shield } from 'lucide-react';

interface Props {
  player: PlayerStats;
  enemy: Enemy;
}

export const GameHUD: React.FC<Props> = ({ player, enemy }) => {
  const playerHealthPercent = Math.max(0, (player.hp / player.maxHp) * 100);
  const enemyHealthPercent = Math.max(0, (enemy.hp / enemy.maxHp) * 100);

  return (
    <div className="w-full max-w-2xl mx-auto mb-4 space-y-3 pt-2">
      {/* Top Bar: Score & Combo */}
      <div className="flex justify-between items-end px-4">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Rank</span>
          <div className="text-yellow-500 font-bold text-sm flex items-center gap-1">
             <Shield size={14} />
             {player.rankTitle}
          </div>
        </div>

        <div className="flex flex-col items-center">
             <div className="flex items-center gap-1 text-yellow-400">
              <Trophy size={16} />
              <span className="font-mono text-xl font-black">{player.score.toLocaleString()}</span>
            </div>
        </div>
        
        <div className={`flex flex-col items-end transition-all duration-200 ${player.combo > 2 ? 'scale-110' : ''}`}>
           <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Combo</span>
           <div className={`flex items-center gap-1 ${player.combo > 5 ? 'text-orange-500 animate-pulse' : 'text-slate-400'}`}>
             <span className="font-black text-2xl italic">x{player.combo}</span>
             <Flame size={18} className={player.combo > 5 ? 'fill-orange-500' : ''} />
           </div>
        </div>
      </div>

      {/* Battle Bars */}
      <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center px-2">
        
        {/* Player Side */}
        <div className="relative group">
           <div className="flex justify-between text-xs text-slate-400 mb-1 px-1">
             <span className="font-bold text-white">YOU</span>
             <span>{Math.ceil(player.hp)}/{player.maxHp}</span>
           </div>
           <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div 
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300 ease-out"
                style={{ width: `${playerHealthPercent}%` }}
            />
           </div>
        </div>

        {/* VS Badge */}
        <div className="font-black text-slate-700 italic text-sm bg-slate-900 rounded-full p-1 border border-slate-800">VS</div>

        {/* Enemy Side */}
        <div className="relative">
           <div className="flex justify-between text-xs text-slate-400 mb-1 px-1">
             <span>{Math.ceil(enemy.hp)}/{enemy.maxHp}</span>
             <span className="font-bold text-red-400 truncate max-w-[80px]">{enemy.name}</span>
           </div>
           <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div 
                className="h-full bg-gradient-to-l from-red-600 to-pink-500 transition-all duration-300 ease-out"
                style={{ width: `${enemyHealthPercent}%` }}
            />
           </div>
        </div>
      </div>
    </div>
  );
};
