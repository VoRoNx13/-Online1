import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Users, Coins, Swords, Shield, Skull, Hourglass } from 'lucide-react';
import { ResourceType } from '../types';

const Clan: React.FC = () => {
  const { clan, donateToClan, resources, startClanWar, resolveClanWar, player } = useGame();
  const [activeTab, setActiveTab] = useState<'Overview' | 'War'>('Overview');
  const [donateAmount, setDonateAmount] = useState<string>('100');
  const [warTimer, setWarTimer] = useState<number>(0);

  // Check level requirement
  if (player.level < 5) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6 space-y-4">
            <div className="bg-slate-800 p-6 rounded-full">
                <Users size={64} className="text-slate-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-300">Зал Клана</h2>
            <div className="bg-yellow-900/30 text-yellow-500 px-4 py-2 rounded-lg border border-yellow-700/50 flex items-center gap-2">
                <Shield size={16} />
                <span>Открывается на 5 уровне</span>
            </div>
        </div>
      );
  }

  // War Timer Logic
  useEffect(() => {
      if (clan.inWar && clan.warEndsAt) {
          const interval = setInterval(() => {
              const left = Math.max(0, Math.floor((clan.warEndsAt! - Date.now()) / 1000));
              setWarTimer(left);
              if (left === 0) {
                  // End war
                  const totalPower = clan.power + player.power;
                  const victory = Math.random() < 0.7; // 70% chance for now
                  resolveClanWar(victory);
              }
          }, 1000);
          return () => clearInterval(interval);
      }
  }, [clan.inWar, clan.warEndsAt, resolveClanWar, clan.power, player.power]);

  const handleDonate = (res: ResourceType) => {
      const amt = parseInt(donateAmount);
      if (!isNaN(amt) && amt > 0) {
          donateToClan(res, amt);
      }
  };

  return (
    <div className="space-y-4">
      <div className="text-center py-2">
        <h2 className="text-2xl font-bold text-slate-200 font-serif border-b border-slate-700 pb-2 inline-block">{clan.name}</h2>
      </div>

      <div className="flex p-1 bg-slate-800 rounded-xl">
        <button
          onClick={() => setActiveTab('Overview')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'Overview' ? 'bg-purple-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Обзор & Казна
        </button>
        <button
          onClick={() => setActiveTab('War')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'War' ? 'bg-red-800 text-white' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Война
        </button>
      </div>

      {activeTab === 'Overview' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
              <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <div className="bg-purple-900/50 p-3 rounded-full">
                          <Users className="text-purple-400" />
                      </div>
                      <div>
                          <p className="text-slate-400 text-xs">Участников</p>
                          <p className="text-xl font-bold">{clan.members} / 20</p>
                      </div>
                  </div>
                  <div className="text-right">
                       <p className="text-slate-400 text-xs">Сила Клана</p>
                       <p className="text-xl font-bold text-viking-gold">{clan.power + player.power}</p>
                  </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4">
                  <h3 className="font-bold text-slate-300 mb-4 flex items-center gap-2">
                      <Coins size={18} className="text-yellow-500" /> Казна Клана
                  </h3>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                      {Object.entries(clan.bank).map(([key, val]) => {
                          if (key === 'Population') return null;
                          return (
                              <div key={key} className="bg-slate-900 p-2 rounded border border-slate-700 flex justify-between">
                                  <span className="text-xs text-slate-400">{key}</span>
                                  <span className="font-mono text-white">{val}</span>
                              </div>
                          )
                      })}
                  </div>
                  
                  <div className="border-t border-slate-700 pt-4">
                      <label className="text-xs text-slate-400 block mb-2">Пожертвовать ресурсы</label>
                      <div className="flex gap-2">
                          <input 
                            type="number" 
                            value={donateAmount}
                            onChange={(e) => setDonateAmount(e.target.value)}
                            className="bg-slate-900 border border-slate-600 rounded px-3 py-2 w-24 text-white text-sm"
                          />
                          <div className="flex gap-1 flex-1 overflow-x-auto">
                              <button onClick={() => handleDonate(ResourceType.Gold)} className="bg-yellow-600 px-3 py-2 rounded text-xs font-bold hover:bg-yellow-500">Gold</button>
                              <button onClick={() => handleDonate(ResourceType.Wood)} className="bg-amber-800 px-3 py-2 rounded text-xs font-bold hover:bg-amber-700">Wood</button>
                              <button onClick={() => handleDonate(ResourceType.Food)} className="bg-green-800 px-3 py-2 rounded text-xs font-bold hover:bg-green-700">Food</button>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {activeTab === 'War' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
              {!clan.inWar ? (
                  <div className="bg-slate-900/80 border border-red-900 rounded-xl p-6 text-center space-y-4">
                      <Swords size={64} className="mx-auto text-red-500" />
                      <h3 className="text-xl font-bold text-white">Объявить Войну</h3>
                      <p className="text-slate-400 text-sm">
                          Сразитесь с соперничающим кланом за территории и ресурсы.
                          Победа принесет золото в казну клана.
                      </p>
                      <button 
                        onClick={startClanWar}
                        className="w-full bg-red-800 hover:bg-red-700 text-white font-bold py-3 rounded-lg shadow-lg border-b-4 border-red-900 active:scale-95 transition-all"
                      >
                          Начать Войну
                      </button>
                  </div>
              ) : (
                  <div className="bg-red-900/20 border border-red-600 rounded-xl p-6 text-center space-y-4 relative overflow-hidden">
                      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] opacity-20"></div>
                      
                      <div className="flex justify-between items-center text-red-200 font-bold text-lg border-b border-red-800 pb-2">
                          <span>{clan.name}</span>
                          <span className="text-sm opacity-70">VS</span>
                          <span>{clan.warOpponent}</span>
                      </div>

                      <div className="py-6 flex flex-col items-center gap-2">
                          <Hourglass size={48} className="text-red-500 animate-pulse" />
                          <p className="text-2xl font-mono font-bold text-white">{warTimer}s</p>
                          <p className="text-xs text-red-300 uppercase tracking-widest">Битва идет...</p>
                      </div>

                      <div className="text-xs text-slate-400">
                          Результат зависит от общей силы клана.
                      </div>
                  </div>
              )}
          </div>
      )}
    </div>
  );
};

export default Clan;
