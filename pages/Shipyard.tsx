import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { Anchor, Ship, ArrowLeft, Clock, Map, Compass, AlertTriangle, CheckCircle, Skull, Fish, Users, Wheat, Utensils, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SHIP_COST, EXPEDITION_DURATION_MS, EXPEDITION_COST, GLOBAL_FISH_MAX } from '../constants';

const Shipyard: React.FC = () => {
  const { fleet, buildShip, startExpedition, claimExpedition, goFishing, cookFish, resources, buildings, globalFishCount } = useGame();
  const navigate = useNavigate();
  const [globalTravelers, setGlobalTravelers] = useState(1243);
  
  // Fishing Mini-Game State
  const [fishingState, setFishingState] = useState<'idle' | 'minigame' | 'caught' | 'cooldown'>('idle');
  const [fishPosition, setFishPosition] = useState(50); 
  const [hookPosition, setHookPosition] = useState(50);
  const [hookVelocity, setHookVelocity] = useState(0); // For physics-based movement
  const [cooldown, setCooldown] = useState(0);
  const requestRef = useRef<number>(0);

  // Expedition State
  const [shipsToSend, setShipsToSend] = useState(1);
  const availableShips = fleet.totalShips - fleet.activeExpeditions.length;

  // Simulate global counter
  useEffect(() => {
    setGlobalTravelers(Math.floor(Math.random() * 500) + 1200); 
    const interval = setInterval(() => {
        setGlobalTravelers(prev => prev + (Math.random() > 0.5 ? 1 : -1));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
        const timer = setInterval(() => {
            setCooldown(prev => {
                if (prev <= 1) {
                    setFishingState('idle');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }
  }, [cooldown]);

  // CHAOTIC Mini-game Loop
  const animate = () => {
      if (fishingState === 'minigame') {
          setHookPosition(prev => {
              // Chaotic movement logic:
              // 1. Random impulse
              const impulse = (Math.random() - 0.5) * 1.2; 
              // 2. Update Velocity
              let newVel = hookVelocity + impulse;
              // 3. Damping (friction)
              newVel *= 0.95; 
              // 4. Update Position
              let next = prev + newVel;
              
              // 5. Boundary bounce
              if (next >= 100) {
                  next = 100;
                  newVel *= -1;
              } else if (next <= 0) {
                  next = 0;
                  newVel *= -1;
              }
              
              setHookVelocity(newVel);
              return next;
          });
          requestRef.current = requestAnimationFrame(animate);
      }
  };

  useEffect(() => {
      if (fishingState === 'minigame') {
          requestRef.current = requestAnimationFrame(animate);
      } else {
          cancelAnimationFrame(requestRef.current);
      }
      return () => cancelAnimationFrame(requestRef.current);
  }, [fishingState, hookVelocity]); // hookVelocity dependency is crucial for the closure update in useEffect? actually ref handles it better usually but this works for simple hooks.

  const startFishing = () => {
      if (fishingState !== 'idle') return;
      if (globalFishCount <= 0) return; // Can't fish if empty
      
      setFishPosition(Math.floor(Math.random() * 60) + 20);
      setHookPosition(50);
      setHookVelocity(2.0); // Initial push
      setFishingState('minigame');
  };

  const catchFish = () => {
      if (fishingState !== 'minigame') return;
      
      const distance = Math.abs(hookPosition - fishPosition);
      const hitZoneRadius = 7.5; // Green zone is 15% wide, so radius is 7.5% from center

      let accuracy = 0;
      
      // Strict condition: Hook must be within the green zone radius
      if (distance <= hitZoneRadius) {
          // Calculate precision: 1.0 (Center) -> 0.0 (Edge)
          const precision = 1 - (distance / hitZoneRadius);
          
          // Map to game accuracy (ensure successful catch is >= 0.2)
          // Best hit = 1.0, Edge hit = 0.3
          accuracy = 0.3 + (precision * 0.7); 
      } else {
          // Completely missed the green zone
          accuracy = 0.0; 
      }

      setFishingState('caught');
      
      goFishing(accuracy);

      // Brief pause then cooldown
      setTimeout(() => {
          setCooldown(3);
          setFishingState('cooldown');
      }, 500);
  };

  const handleSendExpedition = () => {
      if (shipsToSend > 0) {
          startExpedition(shipsToSend);
          setShipsToSend(1); 
      }
  };

  const shipyardLevel = buildings.Shipyard.level;
  const maxShips = shipyardLevel * 2;
  const canSend = availableShips > 0 && 
                  resources.Food >= EXPEDITION_COST.Food * shipsToSend && 
                  resources.Population >= EXPEDITION_COST.Population * shipsToSend;

  const totalFoodCost = EXPEDITION_COST.Food * shipsToSend;
  const totalPopCost = EXPEDITION_COST.Population * shipsToSend;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-2 py-4 border-b border-cyan-900/50">
        <button onClick={() => navigate(-1)} className="text-cyan-400 hover:text-white">
            <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-cyan-100 font-serif">Верфь</h2>
      </div>

      {/* Lore / Header */}
      <div className="bg-gradient-to-br from-blue-900/50 to-slate-900/80 rounded-xl p-4 border border-cyan-800 text-center relative overflow-hidden">
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
         <Anchor size={48} className="mx-auto text-cyan-600 mb-2" />
         <div className="mt-4 flex justify-center gap-4 text-xs font-mono">
             <div className="bg-slate-900/50 px-3 py-1 rounded border border-cyan-900 text-cyan-400">
                Путешествуют в мире: <span className="font-bold text-white">{globalTravelers}</span>
             </div>
         </div>
      </div>

      {/* Stats Card */}
      <div className="grid grid-cols-3 gap-2">
          <StatCard label="Драккаров" value={fleet.totalShips} sub={`Макс: ${maxShips}`} icon={<Ship size={18} className="text-white" />} />
          <StatCard label="Готовы" value={availableShips} sub="К отправке" icon={<CheckCircle size={18} className="text-green-400" />} />
          <StatCard label="В пути" value={fleet.activeExpeditions.length} sub="Ожидание" icon={<Compass size={18} className="text-blue-400" />} />
      </div>

      {/* FISHING MINI-GAME SECTION */}
      <div className="bg-slate-800/80 rounded-xl p-4 border border-blue-600 shadow-lg relative overflow-hidden">
         <div className="absolute inset-0 bg-blue-900/20 pointer-events-none"></div>
         
         <div className="flex justify-between items-start mb-4 relative z-10">
             <div>
                 <h3 className="text-lg font-bold text-blue-200 flex items-center gap-2">
                     <Fish size={20} /> Рыбалка
                 </h3>
                 <p className="text-xs text-slate-400">Попади в зеленую зону!</p>
             </div>
             {/* Global Pool Counter */}
             <div className="text-right">
                 <div className="text-[10px] text-slate-400 uppercase">Осталось в озере</div>
                 <div className={`text-xl font-bold font-mono ${globalFishCount === 0 ? 'text-red-500 animate-pulse' : 'text-cyan-300'}`}>
                     {globalFishCount} / {GLOBAL_FISH_MAX}
                 </div>
                 {globalFishCount < 10 && globalFishCount > 0 && (
                     <div className="text-[10px] text-viking-gold animate-bounce font-bold">Джекпот близок!</div>
                 )}
             </div>
         </div>

         {/* Inventory & Convert */}
         <div className="flex items-center justify-between bg-slate-900/50 p-2 rounded-lg mb-4 border border-slate-700/50 relative z-10">
             <div className="flex items-center gap-2">
                 <Fish size={16} className="text-cyan-400" />
                 <span className="text-sm text-slate-200">Улов: <span className="font-bold text-white">{resources.Fish || 0}</span></span>
             </div>
             <button 
                onClick={cookFish}
                disabled={(resources.Fish || 0) <= 0}
                className={`flex items-center gap-1 px-3 py-1 rounded text-xs font-bold transition-colors
                    ${(resources.Fish || 0) > 0 ? 'bg-orange-700 hover:bg-orange-600 text-white' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
             >
                 <Utensils size={12} /> Приготовить
             </button>
         </div>

         {/* Mini-game Area */}
         <div className="relative h-12 bg-slate-900 rounded-full border-2 border-slate-600 mb-4 overflow-hidden shadow-inner">
             {/* The Fish Target Zone */}
             {fishingState === 'minigame' && (
                 <div 
                    className="absolute top-0 bottom-0 bg-green-500/30 border-l border-r border-green-500 w-[15%] transition-all"
                    style={{ left: `${fishPosition - 7.5}%` }}
                 >
                     <Fish size={16} className="text-green-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                 </div>
             )}

             {/* The Moving Hook Indicator */}
             <div 
                className={`absolute top-0 bottom-0 w-2 bg-viking-gold shadow-[0_0_10px_gold] transition-none`}
                style={{ left: `${hookPosition}%` }}
             ></div>
         </div>

         {/* Action Button */}
         {fishingState === 'idle' && (
             <button 
                onClick={startFishing}
                disabled={globalFishCount <= 0}
                className={`w-full py-3 font-bold rounded-lg shadow-lg flex items-center justify-center gap-2
                    ${globalFishCount > 0 ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
             >
                 {globalFishCount > 0 ? <><Anchor size={18} /> Закинуть удочку</> : 'Озеро пусто...'}
             </button>
         )}

         {fishingState === 'minigame' && (
             <button 
                onClick={catchFish}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg shadow-lg animate-pulse"
             >
                 ТЯНИ!
             </button>
         )}

         {(fishingState === 'caught' || fishingState === 'cooldown') && (
             <button 
                disabled
                className="w-full py-3 bg-slate-700 text-slate-400 font-bold rounded-lg cursor-not-allowed"
             >
                 {cooldown > 0 ? `Отдых... ${cooldown}с` : 'Проверка улова...'}
             </button>
         )}
      </div>

      {/* EXPEDITION PLANNING */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Map size={20} className="text-viking-gold" /> Отправить Драккары
          </h3>

          <div className="bg-slate-900 p-3 rounded-lg border border-slate-700 mb-4">
              <p className="text-xs text-slate-400 mb-3">
                  Для подготовки к путешествию снарядите команду из 10 викингов и 9000 еды на каждый корабль.
              </p>
              
              {availableShips > 0 ? (
                <div className="space-y-4">
                     {/* Range Slider */}
                     <div className="flex items-center gap-4">
                         <span className="text-xs text-slate-400">Кол-во:</span>
                         <input 
                            type="range" 
                            min="1" 
                            max={Math.max(1, availableShips)} 
                            value={shipsToSend}
                            onChange={(e) => setShipsToSend(parseInt(e.target.value))}
                            className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                         />
                         <span className="font-bold text-cyan-400 text-lg w-6 text-center">{shipsToSend}</span>
                     </div>
                     
                     {/* Cost Check */}
                     <div className="grid grid-cols-2 gap-2 text-xs font-bold bg-slate-800 p-2 rounded">
                        <div className={`flex items-center gap-1 ${resources.Food >= totalFoodCost ? 'text-green-400' : 'text-red-400'}`}>
                            <Wheat size={14} /> {totalFoodCost} Еды
                        </div>
                        <div className={`flex items-center gap-1 ${resources.Population >= totalPopCost ? 'text-green-400' : 'text-red-400'}`}>
                            <Users size={14} /> {totalPopCost} Викингов
                        </div>
                     </div>

                     <button 
                        onClick={handleSendExpedition}
                        disabled={!canSend}
                        className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all
                            ${!canSend 
                                ? 'bg-red-900/50 border border-red-900 text-red-300 cursor-not-allowed' 
                                : 'bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 text-white shadow-lg'}`}
                     >
                         {canSend ? 'Отправить Флот' : 'Не хватает ресурсов'}
                     </button>
                </div>
              ) : (
                  <div className="text-center text-sm text-yellow-500 py-2 border border-dashed border-yellow-700 rounded bg-yellow-900/10">
                      <AlertTriangle size={16} className="mx-auto mb-1" />
                      Нет доступных драккаров. Постройте их ниже.
                  </div>
              )}
          </div>
          
          {/* Active Expeditions List */}
          <div className="space-y-3">
              <h4 className="text-xs uppercase font-bold text-slate-500">Активные походы</h4>
              {fleet.activeExpeditions.length === 0 && (
                  <p className="text-center text-sm text-slate-600 py-2 italic">Флот в гавани</p>
              )}
              {fleet.activeExpeditions.map(exp => (
                  <ExpeditionCard key={exp.id} expedition={exp} onClaim={() => claimExpedition(exp.id)} />
              ))}
          </div>
      </div>

      {/* Build Section (Moved to bottom) */}
      <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 opacity-80 hover:opacity-100 transition-opacity">
          <h3 className="text-sm font-bold text-slate-400 mb-2 flex items-center gap-2 uppercase">
              <HammerIcon /> Верфь (Строительство)
          </h3>
          <div className="flex items-center justify-between mb-3 bg-slate-900 p-2 rounded border border-slate-700">
             <div className="flex gap-2 text-[10px]">
                 <span className={resources.Wood >= SHIP_COST.Wood ? 'text-green-400' : 'text-red-400'}>{SHIP_COST.Wood} Дер</span>
                 <span className={resources.Iron >= SHIP_COST.Iron ? 'text-green-400' : 'text-red-400'}>{SHIP_COST.Iron} Жел</span>
                 <span className={resources.Gold >= SHIP_COST.Gold ? 'text-green-400' : 'text-red-400'}>{SHIP_COST.Gold} Зол</span>
             </div>
          </div>
          <button 
             onClick={buildShip}
             disabled={fleet.totalShips >= maxShips}
             className={`w-full py-2 text-sm rounded-lg font-bold flex items-center justify-center gap-2 transition-all
                ${fleet.totalShips >= maxShips 
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                    : 'bg-blue-900 hover:bg-blue-800 text-blue-100 border border-blue-700'}`}
          >
              {fleet.totalShips >= maxShips ? 'Достигнут лимит' : 'Построить Драккар'}
          </button>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string, value: number, sub: string, icon: React.ReactNode }> = ({ label, value, sub, icon }) => (
    <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col items-center justify-center text-center">
        <div className="mb-1">{icon}</div>
        <div className="text-xl font-bold text-white leading-none">{value}</div>
        <div className="text-[10px] uppercase font-bold text-slate-400 mt-1">{label}</div>
        <div className="text-[9px] text-slate-600">{sub}</div>
    </div>
);

const HammerIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25V7.86c0-.55-.45-1-1-1H16.4c-.84 0-1.65-.33-2.25-.93L12.9 4.68"/></svg>;

const ExpeditionCard: React.FC<{ expedition: any, onClaim: () => void }> = ({ expedition, onClaim }) => {
    const [timeLeft, setTimeLeft] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            const end = expedition.startTime + expedition.duration;
            const left = Math.max(0, Math.floor((end - Date.now()) / 1000));
            setTimeLeft(left);
        }, 1000);
        return () => clearInterval(interval);
    }, [expedition]);

    const progress = Math.min(100, ((Date.now() - expedition.startTime) / expedition.duration) * 100);
    const isDone = timeLeft === 0;

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 relative overflow-hidden">
            <div className="absolute bottom-0 left-0 h-1 bg-slate-800 w-full">
                <div className={`h-full transition-all duration-1000 ${isDone ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${progress}%` }}></div>
            </div>

            <div className="flex justify-between items-center relative z-10">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${isDone ? 'bg-green-900/50 text-green-400' : 'bg-blue-900/50 text-blue-400 animate-pulse'}`}>
                        {isDone ? <CheckCircle size={18} /> : <Ship size={18} />}
                    </div>
                    <div>
                        <div className="font-bold text-sm text-slate-200">Экспедиция #{expedition.id.substr(0,4)}</div>
                        <div className="text-xs text-slate-500">
                            {isDone ? 'Флот вернулся' : `В пути: ${timeLeft}с`}
                        </div>
                    </div>
                </div>

                {isDone ? (
                    <button onClick={onClaim} className="bg-green-600 hover:bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded animate-bounce">
                        Забрать
                    </button>
                ) : (
                    <Clock size={16} className="text-slate-600" />
                )}
            </div>
        </div>
    )
}

export default Shipyard;