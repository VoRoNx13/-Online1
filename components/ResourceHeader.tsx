import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { Coins, TreePine, Wheat, Hammer, Users, Settings, User, Heart, Snowflake, Sparkles } from 'lucide-react';
import { RESOURCE_CAP } from '../constants';

const ResourceHeader: React.FC = () => {
  const { resources, player, playSfx } = useGame();
  const navigate = useNavigate();

  const handleNav = (path: string) => {
    playSfx('click');
    navigate(path);
  };

  // Calculate Max HP
  const maxHp = (player.stats.strength * 10) + (player.level * 20) + 100;
  const currentHp = maxHp; 

  return (
    <div className="bg-slate-900/95 backdrop-blur border-b border-cyan-900/50 p-3 flex flex-col gap-3 shadow-lg z-10 sticky top-0 relative overflow-hidden rounded-b-xl">
      
      {/* Decorative Ice Shine */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-400/10 blur-3xl rounded-full pointer-events-none"></div>

      {/* --- TOP ROW: Hero, Stats, Currencies --- */}
      <div className="flex items-center gap-3 relative z-10">
         
         {/* Avatar */}
         <div 
            className="relative w-14 h-14 shrink-0 cursor-pointer"
            onClick={() => handleNav('/hero')}
         >
            <div 
                className="w-full h-full rounded-xl border-2 border-cyan-600/50 shadow-[0_0_15px_rgba(8,145,178,0.3)] overflow-hidden bg-slate-800 relative"
                style={{ background: player.avatarBg || '#1e293b' }}
            >
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-900/30 to-transparent pointer-events-none z-10"></div>
                {player.avatarUrl ? (
                    <img src={player.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <User size={28} className="text-cyan-200 opacity-50" />
                    </div>
                )}
            </div>
            
            {/* Santa Hat */}
            <div className="absolute -top-3 -right-3 z-20 transform rotate-12 drop-shadow-md pointer-events-none">
                 <div className="w-3 h-3 bg-white rounded-full absolute -top-1 -right-1"></div>
                 <div className="w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[14px] border-b-red-600"></div>
            </div>
            {/* Level */}
            <div className="absolute -bottom-2 -right-1 bg-slate-900 border border-cyan-500 text-cyan-400 text-[10px] font-bold px-1.5 rounded-full shadow-sm z-20">
                {player.level}
            </div>
         </div>

         {/* Center: Info & Currencies */}
         <div className="flex-1 min-w-0 flex flex-col justify-between h-14 py-0.5">
             
             {/* Name & HP */}
             <div className="flex justify-between items-end leading-none mb-1">
                 <div className="flex flex-col">
                    <span className="font-bold text-sm text-slate-100 truncate flex items-center gap-1">
                        {player.name}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-0.5">
                        <Heart size={8} className="text-red-500 fill-current" />
                        <span>{currentHp}/{maxHp}</span>
                    </div>
                 </div>
                 <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-300">
                    <Snowflake size={10} className="text-cyan-200" />
                    PWR: {player.power}
                 </div>
             </div>

             {/* Main Currencies (Gold & Blessing) */}
             <div className="flex gap-2">
                 <div className="flex-1 bg-slate-950/50 border border-amber-500/30 rounded px-2 py-1 flex items-center gap-2">
                    <Coins size={12} className="text-amber-400" />
                    <span className="text-xs font-bold text-amber-100">{Math.floor(resources.Gold)}</span>
                 </div>
                 <div className="flex-1 bg-purple-950/40 border border-purple-500/30 rounded px-2 py-1 flex items-center gap-2">
                    <Sparkles size={12} className="text-purple-300" />
                    <span className="text-xs font-bold text-purple-100">{Math.floor(resources.Blessing || 0)}</span>
                    <span className="text-[8px] uppercase tracking-wider text-purple-400 ml-auto">Благо</span>
                 </div>
             </div>
         </div>

         {/* Settings Button */}
         <button 
            onClick={() => handleNav('/settings')}
            className="self-start p-1.5 text-slate-500 hover:text-cyan-400 transition-colors"
         >
            <Settings size={18} />
         </button>
      </div>

      {/* --- BOTTOM ROW: Resource Grid --- */}
      <div className="grid grid-cols-2 gap-2 border-t border-cyan-900/30 pt-2">
          {/* Column 1: Wood & Stone (Iron) */}
          <div className="space-y-1.5">
              <ResourceRow 
                icon={<TreePine size={14} className="text-emerald-500" />} 
                label="Дерево" 
                value={resources.Wood} 
                cap={RESOURCE_CAP} 
                barColor="bg-emerald-500"
              />
              <ResourceRow 
                icon={<Hammer size={14} className="text-slate-400" />} 
                label="Камень" 
                value={resources.Iron} 
                cap={RESOURCE_CAP}
                barColor="bg-slate-400"
              />
          </div>

          {/* Column 2: Food & Population */}
          <div className="space-y-1.5">
              <ResourceRow 
                icon={<Wheat size={14} className="text-yellow-300" />} 
                label="Еда" 
                value={resources.Food} 
                cap={RESOURCE_CAP}
                barColor="bg-yellow-500"
              />
              <ResourceRow 
                icon={<Users size={14} className="text-pink-300" />} 
                label="Нас." 
                value={resources.Population} 
                // Population usually doesn't have a specific 'cap' displayed in the same way, but keeping consistent with requested layout
                // We pass null for cap if we don't want to show it, or RESOURCE_CAP if we do. 
                // Based on user request "Show capacity in resources", we show it.
                cap={RESOURCE_CAP} 
                barColor="bg-pink-500"
              />
          </div>
      </div>
    </div>
  );
};

interface ResourceRowProps {
    icon: React.ReactNode;
    label: string;
    value: number;
    cap?: number;
    barColor?: string;
}

const ResourceRow: React.FC<ResourceRowProps> = ({ icon, label, value, cap, barColor = 'bg-cyan-500' }) => {
  const percentage = cap ? Math.min(100, (value / cap) * 100) : 0;
  const isFull = cap && value >= cap;

  return (
      <div className="relative flex items-center justify-between bg-slate-800/60 px-2 py-1 rounded border border-slate-700/50 overflow-hidden">
          {/* Progress Bar Background */}
          {cap && (
              <div 
                className={`absolute bottom-0 left-0 h-[2px] opacity-50 ${barColor}`} 
                style={{ width: `${percentage}%` }}
              ></div>
          )}

          <div className="flex items-center gap-2 relative z-10">
              {icon}
              <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wide">{label}</span>
          </div>
          <div className="flex items-baseline gap-0.5 relative z-10">
            <span className={`text-xs font-mono font-medium ${isFull ? 'text-red-400 animate-pulse' : 'text-slate-200'}`}>
                {Math.floor(value)}
            </span>
            {cap && (
                <span className="text-[9px] text-slate-500 font-mono">
                    /{cap}
                </span>
            )}
          </div>
      </div>
  );
};

export default ResourceHeader;