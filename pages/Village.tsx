import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { BuildingType, Building, ResourceType } from '../types';
import { Hammer, ArrowUpCircle, HandCoins, Info, Clock, Coins, TreePine, Wheat, Users, Snowflake, Anchor } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Helper for icons/colors based on resource
const getResourceConfig = (type?: ResourceType) => {
    switch(type) {
        case ResourceType.Gold: return { icon: <Coins size={16} />, color: 'text-yellow-400' };
        case ResourceType.Wood: return { icon: <TreePine size={16} />, color: 'text-amber-700' };
        case ResourceType.Food: return { icon: <Wheat size={16} />, color: 'text-yellow-200' };
        case ResourceType.Iron: return { icon: <Hammer size={16} />, color: 'text-slate-400' };
        case ResourceType.Population: return { icon: <Users size={16} />, color: 'text-pink-300' };
        default: return { icon: <HandCoins size={16} />, color: 'text-white' };
    }
};

interface FlyingResource {
    id: number;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    icon: React.ReactNode;
    amount: number;
    color: string;
}

const Village: React.FC = () => {
  const { buildings, upgradeBuilding, resources, collectResources, playSfx, lastCollected } = useGame();
  const [collectedFeedback, setCollectedFeedback] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const navigate = useNavigate();
  
  // Animation State
  const [flyingResources, setFlyingResources] = useState<FlyingResource[]>([]);
  const buildingRefs = useRef<Partial<Record<BuildingType, HTMLDivElement | null>>>({});
  const collectButtonRef = useRef<HTMLButtonElement>(null);
  
  // Parallax State
  const [scrollY, setScrollY] = useState(0);

  // Timer logic for resource generation tick (10s in GameContext)
  useEffect(() => {
    const interval = setInterval(() => {
        const nextTick = lastCollected + 10000; // 10s interval from context
        const remaining = Math.max(0, Math.ceil((nextTick - Date.now()) / 1000));
        setTimeLeft(remaining);
    }, 200);
    return () => clearInterval(interval);
  }, [lastCollected]);

  // Parallax Scroll Listener
  useEffect(() => {
    const main = document.querySelector('main');
    if (main) {
        const handleScroll = () => {
            requestAnimationFrame(() => setScrollY(main.scrollTop));
        };
        main.addEventListener('scroll', handleScroll);
        return () => main.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const handleCollectAll = () => {
    const collected = collectResources();
    const parts: string[] = [];
    const resMap: Record<string, string> = { 'Gold': 'Зол', 'Wood': 'Дер', 'Food': 'Еда', 'Iron': 'Жел', 'Population': 'Нас' };
    
    // Animation Logic
    const newFlying: FlyingResource[] = [];
    let btnRect = { left: window.innerWidth / 2, top: 100, width: 0, height: 0 }; // Default fallback
    
    if (collectButtonRef.current) {
        btnRect = collectButtonRef.current.getBoundingClientRect();
    }

    const targetX = btnRect.left + btnRect.width / 2;
    const targetY = btnRect.top + btnRect.height / 2;

    let hasCollected = false;
    
    // Check which resources were collected and spawn animations
    Object.entries(collected).forEach(([key, val]) => {
        const rKey = key as ResourceType;
        if (typeof val === 'number' && val > 0) {
            parts.push(`${val} ${resMap[key] || key}`);
            hasCollected = true;

            // Find buildings that produce this resource
            Object.values(buildings).forEach((buildingVal) => {
                const b = buildingVal as Building;
                if (b.resourceProduced === rKey && buildingRefs.current[b.id]) {
                     const bRect = buildingRefs.current[b.id]?.getBoundingClientRect();
                     if (bRect) {
                         const config = getResourceConfig(rKey);
                         newFlying.push({
                             id: Date.now() + Math.random(),
                             startX: bRect.left + bRect.width / 2,
                             startY: bRect.top + bRect.height / 2,
                             endX: targetX,
                             endY: targetY,
                             icon: config.icon,
                             color: config.color,
                             amount: val 
                         });
                     }
                }
            });
        }
    });

    if (newFlying.length > 0) {
        setFlyingResources(prev => [...prev, ...newFlying]);
    }

    if (parts.length > 0) {
        setCollectedFeedback(`Собрано: ${parts.join(', ')}`);
        playSfx('collect');
        setTimeout(() => setCollectedFeedback(null), 3000);
    } else {
        setCollectedFeedback("Пока нечего собирать...");
        playSfx('click');
        setTimeout(() => setCollectedFeedback(null), 2000);
    }
  };

  const removeFlyingResource = (id: number) => {
      setFlyingResources(prev => prev.filter(item => item.id !== id));
  };

  // Define the display order
  const displayOrder: BuildingType[] = [
      BuildingType.Longhall,
      BuildingType.Farm,
      BuildingType.LumberMill,
      BuildingType.Mine,
      BuildingType.Forge,
      BuildingType.Barracks,
      BuildingType.Wall,
      BuildingType.Shipyard
  ];

  return (
    <div className="space-y-4 relative pb-10 min-h-screen">
      {/* Parallax Background */}
      <div 
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: -1 }}
      >
          <div 
             className="absolute inset-0 w-full h-[120%]"
             style={{
                 backgroundImage: `url('https://images.unsplash.com/photo-1518182170546-07661bf9a69e?q=80&w=2070&auto=format&fit=crop')`,
                 backgroundSize: 'cover',
                 backgroundPosition: 'center',
                 transform: `translateY(-${scrollY * 0.15}px)`, // Moves slower than content
                 opacity: 0.2
             }}
          ></div>
          {/* Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-slate-900/80"></div>
      </div>

      {/* Animation Styles */}
      <style>{`
        @keyframes flyToTarget {
            0% { 
                transform: translate(var(--startX), var(--startY)) scale(0.5); 
                opacity: 0; 
            }
            20% {
                transform: translate(var(--startX), calc(var(--startY) - 20px)) scale(1.2);
                opacity: 1;
            }
            100% { 
                transform: translate(var(--endX), var(--endY)) scale(0.5); 
                opacity: 0; 
            }
        }
        .flying-resource {
            position: fixed;
            top: 0;
            left: 0;
            z-index: 100;
            animation: flyToTarget 0.8s ease-in-out forwards;
            pointer-events: none;
        }
      `}</style>

      {/* Flying Resources Layer */}
      {flyingResources.map(fly => (
          <div 
            key={fly.id} 
            className={`flying-resource flex items-center font-bold ${fly.color}`}
            style={{ 
                '--startX': `${fly.startX}px`, 
                '--startY': `${fly.startY}px`, 
                '--endX': `${fly.endX}px`, 
                '--endY': `${fly.endY}px` 
            } as React.CSSProperties}
            onAnimationEnd={() => removeFlyingResource(fly.id)}
          >
              {fly.icon}
          </div>
      ))}

      {/* Feedback Toast */}
      {collectedFeedback && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-in fade-in zoom-in duration-300 pointer-events-none">
            <div className="bg-cyan-800 text-white font-bold px-4 py-2 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.5)] border-2 border-cyan-400 whitespace-nowrap flex items-center gap-2">
                <HandCoins size={18} />
                {collectedFeedback}
            </div>
        </div>
      )}

      {/* Festive Header */}
      <div className="text-center py-2 relative">
        <div className="inline-block relative">
             {/* Pine Branch Left */}
             <div className="absolute -left-6 top-1 transform -rotate-45 text-emerald-800 opacity-80">
                <TreePine size={24} />
             </div>
             {/* Pine Branch Right */}
             <div className="absolute -right-6 top-1 transform rotate-45 text-emerald-800 opacity-80">
                <TreePine size={24} />
             </div>
             
             <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-cyan-100 to-cyan-400 font-serif border-b border-cyan-800 pb-1 relative z-10">
                Счастливого Йоля!
             </h2>
        </div>
        <p className="text-[9px] text-cyan-300/60 uppercase tracking-widest">Зима пришла в Вальхаллу</p>
      </div>

      {/* Collect All Button & Timer */}
      <div className="mb-2">
        <button 
            ref={collectButtonRef}
            onClick={handleCollectAll}
            className="w-full bg-gradient-to-r from-cyan-800 to-cyan-700 hover:from-cyan-700 hover:to-cyan-600 text-white p-2 rounded-xl border border-cyan-500 shadow-[0_0_15px_rgba(8,145,178,0.3)] flex items-center justify-center gap-3 transition-transform active:scale-95 group mb-2 relative overflow-hidden"
        >
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            <div className="absolute top-0 right-0 p-1 opacity-20">
                <Snowflake size={30} className="animate-spin-slow" />
            </div>

            <div className="bg-cyan-900/50 p-1.5 rounded-full group-hover:bg-cyan-800/50 relative z-10 border border-cyan-400/30">
                <HandCoins size={20} className="text-cyan-200" />
            </div>
            <div className="text-left relative z-10">
                <div className="font-bold text-sm leading-none text-cyan-50">Собрать Ресурсы</div>
                <div className="text-[10px] text-cyan-200 opacity-80">Праздничный урожай</div>
            </div>
        </button>
        
        {/* Resource Timer */}
        <div className="flex items-center justify-center gap-2 text-[10px] font-mono text-cyan-400 bg-slate-900/50 py-0.5 rounded border border-cyan-900/50">
            <Clock size={10} className={timeLeft > 0 ? "animate-pulse text-cyan-400" : "text-slate-600"} />
            <span>След. производство: <span className="text-white font-bold">{timeLeft}с</span></span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {displayOrder.map((bType) => {
          const building = buildings[bType];
          if (!building) return null;
          return (
            <div 
                key={building.id}
                ref={el => { buildingRefs.current[building.id] = el; }}
            >
                <BuildingCard 
                    building={building} 
                    resources={resources}
                    onUpgrade={() => upgradeBuilding(building.id)} 
                    onEnter={building.id === BuildingType.Shipyard && building.level > 0 ? () => navigate('/shipyard') : undefined}
                />
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface BuildingCardProps {
  building: Building;
  resources: { [key in ResourceType]: number };
  onUpgrade: () => void;
  onEnter?: () => void;
}

const BuildingCard: React.FC<BuildingCardProps> = ({ building, resources, onUpgrade, onEnter }) => {
  const multiplier = Math.pow(building.costMultiplier, building.level - 1);
  const isLocked = building.level === 0;
  
  const canAfford = Object.entries(building.baseCost).every(([res, amount]) => {
    return resources[res as ResourceType] >= Math.floor(((amount as number) || 0) * multiplier);
  });

  return (
    <div className={`h-full border rounded-lg p-2.5 shadow-md relative overflow-hidden group transition-all flex flex-col
        ${isLocked 
            ? 'bg-slate-900 border-slate-800 opacity-80' 
            : 'bg-slate-800/80 border-slate-600 hover:border-cyan-500 hover:shadow-[0_0_10px_rgba(34,211,238,0.1)]'
        }`}>
      
      {/* SNOW CAP VISUAL */}
      {!isLocked && (
          <div className="absolute top-0 left-0 right-0 h-2 bg-white/90 z-20" 
               style={{ borderRadius: '50% 50% 60% 40% / 70% 80% 30% 20%', top: '-4px', boxShadow: '0 1px 3px rgba(255,255,255,0.4)' }}>
          </div>
      )}

      <div className="absolute top-0 right-0 p-1 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
        <Hammer size={48} />
      </div>
      
      {/* Header */}
      <div className="flex flex-col mb-1 relative z-10">
          <div className="flex justify-between items-center mb-0.5">
              <h3 className={`text-sm font-bold truncate ${isLocked ? 'text-slate-500' : 'text-cyan-100'}`}>{building.name}</h3>
              <p className="text-[10px] text-cyan-400/70 whitespace-nowrap">Ур. {building.level}</p>
          </div>
          
          <div className="flex gap-1 flex-wrap">
            {building.level > 0 && building.resourceProduced && (
                <div className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-cyan-300 border border-slate-700 flex items-center gap-1 shadow-sm">
                    {getResourceConfig(building.resourceProduced).icon}
                    +{Math.floor(building.productionRate * building.level)}/м
                </div>
            )}
            {building.level > 0 && building.powerBonus && (
                <div className="text-[10px] bg-red-900/30 px-1.5 py-0.5 rounded text-red-300 border border-red-900/50">
                    +{building.powerBonus * building.level} Сил
                </div>
            )}
          </div>
      </div>
      
      {/* Description - truncated */}
      <p className="text-[10px] text-slate-300 mb-2 relative z-10 leading-tight line-clamp-2 min-h-[2.5em]">
        {building.description}
      </p>

      {/* Spacer to push controls down */}
      <div className="flex-1"></div>

      {/* Cost Block */}
      <div className="bg-slate-900/50 rounded p-1.5 mb-2 relative z-10 border border-slate-800/50">
        <div className="flex justify-between items-center mb-0.5">
             <p className="text-[9px] font-bold text-slate-500 uppercase">{isLocked ? 'Стоимость' : 'Улучшение'}</p>
        </div>
        <div className="flex gap-1 flex-wrap">
          {Object.entries(building.baseCost).map(([res, amount]) => {
             const cost = Math.floor(((amount as number) || 0) * multiplier);
             const hasEnough = resources[res as ResourceType] >= cost;
             const resMap: Record<string, string> = { 'Gold': 'Зол', 'Wood': 'Дер', 'Food': 'Еда', 'Iron': 'Жел', 'Population': 'Нас' };
             const resName = resMap[res] || res;

             return (
               <div key={res} className={`text-[10px] px-1 py-0 rounded border leading-none ${hasEnough ? 'bg-slate-800 border-slate-600 text-slate-300' : 'bg-red-900/20 border-red-900 text-red-400'}`}>
                 {resName}: {cost}
               </div>
             )
          })}
        </div>
      </div>

      <div className="flex gap-1">
         {onEnter && (
             <button
                onClick={onEnter}
                className="flex-1 py-1.5 rounded font-bold flex items-center justify-center gap-1 transition-all relative z-10 text-xs bg-blue-700 hover:bg-blue-600 text-white shadow active:translate-y-0.5"
             >
                <Anchor size={14} /> Войти
             </button>
         )}
         <button
            onClick={onUpgrade}
            disabled={!canAfford}
            className={`flex-1 py-1.5 rounded font-bold flex items-center justify-center gap-1 transition-all relative z-10 text-xs
            ${canAfford 
                ? (isLocked ? 'bg-emerald-700 hover:bg-emerald-600 text-white shadow' : 'bg-amber-700 hover:bg-amber-600 text-white shadow active:translate-y-0.5')
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
        >
            <ArrowUpCircle size={14} />
            {isLocked ? 'Построить' : 'Улучш.'}
        </button>
      </div>
    </div>
  );
};

export default Village;