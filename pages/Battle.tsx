import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { generateBattleNarrative } from '../services/geminiService';
import { Sword, Skull, Trophy, Shield, Zap, RefreshCw, ScrollText, Flame, User, Ghost, Axe } from 'lucide-react';
import { ResourceType, BattleLog, CombatTurn, EnemyType } from '../types';

const BOSS_NAMES = ["Щенок Фенрира", "Ледяной Гигант", "Король Драугров", "Тролль-Людоед", "Проклятый Ярл"];

interface FighterStats {
  hp: number;
  maxHp: number;
  dmg: number;
  def: number;
  critChance: number;
  dodgeChance: number;
}

type AnimationState = 'idle' | 'attack-right' | 'attack-left' | 'hit' | 'magic' | 'dodge';

const Battle: React.FC = () => {
  const { player, addResources, addXp, playSfx, unlockAchievement } = useGame();
  const [battleLog, setBattleLog] = useState<BattleLog | null>(null);
  const [isFighting, setIsFighting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Visual State
  const [heroHp, setHeroHp] = useState(0);
  const [maxHeroHp, setMaxHeroHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(0);
  const [maxEnemyHp, setMaxEnemyHp] = useState(100);
  const [heroAnim, setHeroAnim] = useState<AnimationState>('idle');
  const [enemyAnim, setEnemyAnim] = useState<AnimationState>('idle');
  const [currentEnemyType, setCurrentEnemyType] = useState<EnemyType | null>(null);

  // Auto-scroll log
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [battleLog?.rounds]);

  const calculateHeroStats = (): FighterStats => {
    const hp = (player.stats.strength * 10) + (player.level * 20) + 100;
    const dmg = Math.floor(player.stats.strength * 1.5) + Math.floor(player.power / 10);
    const def = Math.floor(player.stats.strength * 0.5) + Math.floor(player.stats.agility * 0.2);
    const crit = Math.min(player.stats.agility * 0.02, 0.5); 
    const dodge = Math.min(player.stats.agility * 0.015, 0.4); 
    return { hp, maxHp: hp, dmg, def, critChance: crit, dodgeChance: dodge };
  };

  const getHeroAbility = (): { name: string, description: string } => {
    const { strength, agility, intelligence } = player.stats;
    if (strength >= agility && strength >= intelligence) return { name: "Мощный Удар", description: "Наносит 150% урона и игнорирует часть защиты." };
    if (agility >= strength && agility >= intelligence) return { name: "Град Ударов", description: "Два быстрых удара по 70% урона." };
    return { name: "Огненный Шар", description: "Магический урон (Интеллект x 3), игнорирует броню." };
  };

  const generateEnemy = (type: 'PVP' | 'BOSS', level: number): { name: string, type: EnemyType, stats: FighterStats } => {
    const isBoss = type === 'BOSS';
    const name = isBoss 
        ? BOSS_NAMES[Math.floor(Math.random() * BOSS_NAMES.length)]
        : `Викинг-Изгнанник`;
    
    const enemyTypes = [EnemyType.Berserker, EnemyType.Guardian, EnemyType.Trickster];
    const enemyType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

    let baseHp = level * 80 + (isBoss ? 500 : 100);
    let baseDmg = level * 8 + (isBoss ? 20 : 10);
    let baseDef = level * 2;
    let crit = 0.05;
    let dodge = 0.05;

    switch (enemyType) {
        case EnemyType.Berserker:
            baseDmg *= 1.5;
            baseHp *= 0.8;
            crit = 0.2;
            break;
        case EnemyType.Guardian:
            baseHp *= 1.4;
            baseDef += level * 3;
            baseDmg *= 0.7;
            break;
        case EnemyType.Trickster:
            dodge = 0.25;
            crit = 0.15;
            baseHp *= 0.9;
            break;
    }

    return {
        name,
        type: enemyType,
        stats: {
            hp: Math.floor(baseHp),
            maxHp: Math.floor(baseHp),
            dmg: Math.floor(baseDmg),
            def: Math.floor(baseDef),
            critChance: crit,
            dodgeChance: dodge
        }
    };
  };

  const startBattle = async (mode: 'PVP' | 'BOSS') => {
    if (isFighting) return;
    setIsFighting(true);
    playSfx('click');
    setBattleLog(null);

    const hero = calculateHeroStats();
    const heroAbility = getHeroAbility();
    const enemy = generateEnemy(mode, player.level);
    
    // Init Visual State
    setHeroHp(hero.hp);
    setMaxHeroHp(hero.hp);
    setEnemyHp(enemy.stats.hp);
    setMaxEnemyHp(enemy.stats.hp);
    setCurrentEnemyType(enemy.type);

    const log: BattleLog = {
      enemyName: enemy.name,
      enemyType: enemy.type,
      result: 'DEFEAT',
      narrative: '',
      rounds: [],
      timestamp: Date.now()
    };

    let round = 1;
    let currentHeroHp = hero.hp;
    let currentEnemyHp = enemy.stats.hp;
    const rounds: CombatTurn[] = [];

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    setBattleLog({ ...log, rounds: [] });
    
    // Battle Loop
    while (currentHeroHp > 0 && currentEnemyHp > 0 && round <= 20) {
        await delay(500); 

        // --- PLAYER TURN ---
        let playerAction = "Атака";
        let playerDmg = 0;
        let isCrit = false;
        let isAbility = false;
        let details = "";

        const useAbility = Math.random() < 0.3;
        
        // --- Animation: Player Attack Start ---
        if (useAbility && heroAbility.name === "Огненный Шар") {
            setHeroAnim('magic');
        } else {
            setHeroAnim('attack-right');
        }
        await delay(300);

        if (useAbility) {
            isAbility = true;
            playerAction = heroAbility.name;
            
            if (heroAbility.name === "Мощный Удар") {
                playerDmg = hero.dmg * 1.5;
                const effectiveDef = Math.max(0, enemy.stats.def * 0.5);
                playerDmg = Math.max(1, playerDmg - effectiveDef);
            } else if (heroAbility.name === "Град Ударов") {
                playerDmg = (hero.dmg * 0.7) * 2;
                playerDmg = Math.max(1, playerDmg - enemy.stats.def);
            } else { 
                playerDmg = player.stats.intelligence * 3;
                details = "Игнорирование брони!";
            }
        } else {
            isCrit = Math.random() < hero.critChance;
            let rawDmg = isCrit ? hero.dmg * 2 : hero.dmg;
            playerDmg = Math.max(1, rawDmg - enemy.stats.def);
        }

        if (Math.random() < enemy.stats.dodgeChance) {
            playerDmg = 0;
            details = "Уклонение!";
            setEnemyAnim('dodge');
        } else {
            currentEnemyHp -= Math.floor(playerDmg);
            setEnemyAnim('hit'); // Enemy gets hit
            playSfx('battle_hit');
        }

        // --- Update UI State ---
        setHeroAnim('idle');
        setEnemyHp(Math.max(0, currentEnemyHp));
        await delay(400); // Wait for hit animation
        setEnemyAnim('idle');

        rounds.push({
            round,
            attacker: player.name,
            action: playerAction,
            damage: Math.floor(playerDmg),
            isCrit,
            isAbility,
            details
        });
        
        setBattleLog(prev => prev ? { ...prev, rounds: [...rounds] } : null);

        if (currentEnemyHp <= 0) break;

        await delay(300);

        // --- ENEMY TURN ---
        let enemyAction = "Атака";
        let enemyDmg = 0;
        let enemyCrit = false;
        let enemyDetails = "";

        // Animation: Enemy Attack
        setEnemyAnim('attack-left');
        await delay(300);

        if (enemy.type === EnemyType.Guardian && Math.random() < 0.3) {
            enemyAction = "Глухая Оборона";
            enemyDmg = 0;
            enemyDetails = "Восстановление сил";
            currentEnemyHp += Math.floor(enemy.stats.maxHp * 0.05);
            setEnemyHp(Math.min(enemy.stats.maxHp, currentEnemyHp));
            setEnemyAnim('magic'); // Heal effect
        } else if (enemy.type === EnemyType.Berserker && Math.random() < 0.3) {
            enemyAction = "Ярость Берсерка";
            enemyDmg = enemy.stats.dmg * 1.8;
            enemyDetails = "Урон себе";
            currentEnemyHp -= Math.floor(enemy.stats.dmg * 0.5);
            setEnemyHp(Math.max(0, currentEnemyHp));
        } else {
             enemyCrit = Math.random() < enemy.stats.critChance;
             let rawEnemyDmg = enemyCrit ? enemy.stats.dmg * 2 : enemy.stats.dmg;
             enemyDmg = Math.max(1, rawEnemyDmg - hero.def);
        }

        if (Math.random() < hero.dodgeChance && enemyDmg > 0) {
            enemyDmg = 0;
            enemyDetails = "Герой уклонился!";
            setHeroAnim('dodge');
        } else if (enemyAction !== "Глухая Оборона") {
            currentHeroHp -= Math.floor(enemyDmg);
            setHeroAnim('hit');
            playSfx('battle_hit');
        }

        setEnemyAnim('idle');
        setHeroHp(Math.max(0, currentHeroHp));
        await delay(400);
        setHeroAnim('idle');

        rounds.push({
            round,
            attacker: enemy.name,
            action: enemyAction,
            damage: Math.floor(enemyDmg),
            isCrit: enemyCrit,
            isAbility: enemyAction !== "Атака",
            details: enemyDetails
        });

        setBattleLog(prev => prev ? { ...prev, rounds: [...rounds] } : null);
        round++;
    }

    const isVictory = currentHeroHp > 0;
    playSfx(isVictory ? 'battle_win' : 'battle_lose');
    const finalNarrative = await generateBattleNarrative(player, enemy.name, isVictory);

    const finalLog: BattleLog = {
        enemyName: enemy.name,
        enemyType: enemy.type,
        result: isVictory ? 'VICTORY' : 'DEFEAT',
        narrative: finalNarrative,
        rounds: rounds,
        timestamp: Date.now()
    };

    if (isVictory) {
        unlockAchievement('first_victory');
        const lootAmount = mode === 'BOSS' ? 500 : Math.floor(Math.random() * 100) + 50;
        const loot = {
            [ResourceType.Gold]: lootAmount,
            [ResourceType.Wood]: Math.floor(lootAmount / 2),
            [ResourceType.Iron]: mode === 'BOSS' ? 50 : 0
        };
        finalLog.loot = loot;
        addResources(loot);
        addXp(mode === 'BOSS' ? 200 : 50);
    }

    setBattleLog(finalLog);
    setIsFighting(false);
  };

  const getEnemyIcon = (type: EnemyType | null) => {
    switch (type) {
        case EnemyType.Berserker: return <Axe size={48} className="text-red-500" />;
        case EnemyType.Guardian: return <Shield size={48} className="text-blue-400" />;
        case EnemyType.Trickster: return <Ghost size={48} className="text-purple-400" />;
        default: return <Skull size={48} className="text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Styles for Animations */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        @keyframes attackRight {
          0% { transform: translateX(0); }
          50% { transform: translateX(60px) scale(1.1); }
          100% { transform: translateX(0); }
        }
        @keyframes attackLeft {
          0% { transform: translateX(0); }
          50% { transform: translateX(-60px) scale(1.1); }
          100% { transform: translateX(0); }
        }
        @keyframes magicPulse {
          0% { filter: brightness(1); scale: 1; }
          50% { filter: brightness(2) drop-shadow(0 0 10px gold); scale: 1.1; }
          100% { filter: brightness(1); scale: 1; }
        }
        @keyframes dodgeFade {
            0% { opacity: 1; transform: translateX(0); }
            50% { opacity: 0.3; transform: translateX(-20px); }
            100% { opacity: 1; transform: translateX(0); }
        }
        .anim-shake { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; color: #ef4444; }
        .anim-attack-right { animation: attackRight 0.3s ease-in-out; }
        .anim-attack-left { animation: attackLeft 0.3s ease-in-out; }
        .anim-magic { animation: magicPulse 0.6s ease-in-out; }
        .anim-dodge { animation: dodgeFade 0.5s ease-in-out; }
      `}</style>

      <div className="text-center py-4">
        <h2 className="text-2xl font-bold text-slate-200 font-serif border-b border-slate-700 pb-2 inline-block">Арена Битв</h2>
      </div>

      {/* Visual Battle Arena */}
      <div className="bg-slate-900/80 rounded-xl border border-slate-700 p-4 min-h-[180px] relative overflow-hidden flex justify-between items-center shadow-inner">
         {/* Background Texture Overlay */}
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] opacity-30 pointer-events-none"></div>

         {!isFighting && !battleLog && (
             <div className="absolute inset-0 flex items-center justify-center z-50 transition-all duration-300 pointer-events-none">
                  <span className="text-viking-gold font-serif text-xl font-bold tracking-widest uppercase drop-shadow-md border-y-2 border-viking-gold/50 py-2 px-6 bg-slate-900/90 shadow-2xl backdrop-blur-md">
                     Выберите противника
                 </span>
             </div>
         )}

         {/* Hero Side */}
         <div className={`flex flex-col items-center gap-2 relative z-10 transition-all duration-300 w-1/3 
             ${heroAnim === 'attack-right' ? 'anim-attack-right' : ''} 
             ${heroAnim === 'hit' ? 'anim-shake' : ''}
             ${heroAnim === 'magic' ? 'anim-magic' : ''}
             ${heroAnim === 'dodge' ? 'anim-dodge' : ''}
             ${!isFighting && !battleLog ? 'opacity-30 grayscale' : 'opacity-100'}
         `}>
             <div className="relative">
                 <div className="w-20 h-20 rounded-full border-4 border-viking-gold overflow-hidden bg-slate-800 shadow-xl relative z-10">
                     {player.avatarUrl ? (
                        <img src={player.avatarUrl} alt="Hero" className="w-full h-full object-cover" />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-800">
                             <User size={40} className="text-viking-gold" />
                        </div>
                     )}
                 </div>
                 {heroAnim === 'magic' && <Zap className="absolute -top-4 -right-4 text-yellow-400 animate-bounce z-20" size={32} />}
             </div>
             <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-600">
                 <div 
                    className="bg-green-600 h-full transition-all duration-300"
                    style={{ width: `${(heroHp / maxHeroHp) * 100}%` }}
                 ></div>
             </div>
             <span className="text-xs font-bold text-white shadow-black drop-shadow-md">{heroHp} / {maxHeroHp}</span>
         </div>

         {/* VS Indicator */}
         {isFighting && (
             <div className="text-slate-600 font-bold text-2xl animate-pulse z-10">VS</div>
         )}

         {/* Enemy Side */}
         <div className={`flex flex-col items-center gap-2 relative z-10 transition-all duration-300 w-1/3
             ${enemyAnim === 'attack-left' ? 'anim-attack-left' : ''} 
             ${enemyAnim === 'hit' ? 'anim-shake' : ''}
             ${enemyAnim === 'magic' ? 'anim-magic' : ''}
             ${enemyAnim === 'dodge' ? 'anim-dodge' : ''}
             ${!isFighting && !battleLog ? 'opacity-30 grayscale' : 'opacity-100'}
         `}>
             <div className="relative">
                 <div className="w-20 h-20 rounded-full border-4 border-red-900 overflow-hidden bg-slate-800 shadow-xl flex items-center justify-center relative z-10">
                    {isFighting || battleLog ? getEnemyIcon(currentEnemyType) : <Skull size={40} className="text-slate-600" />}
                 </div>
                 {enemyAnim === 'magic' && <Shield className="absolute -top-4 -right-4 text-blue-400 animate-pulse z-20" size={32} />}
             </div>
             {(isFighting || battleLog) && (
                 <>
                    <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-600">
                        <div 
                            className="bg-red-600 h-full transition-all duration-300"
                            style={{ width: `${(enemyHp / maxEnemyHp) * 100}%` }}
                        ></div>
                    </div>
                    <span className="text-xs font-bold text-white shadow-black drop-shadow-md">{enemyHp} / {maxEnemyHp}</span>
                 </>
             )}
         </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-4">
        <div 
            onClick={() => !isFighting && startBattle('PVP')}
            className={`cursor-pointer bg-gradient-to-br from-red-900 to-slate-900 border-2 border-red-800 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-red-500 transition-all active:scale-95 ${isFighting ? 'opacity-50 pointer-events-none' : ''}`}
        >
            <Sword size={32} className="text-red-500" />
            <div className="text-center">
                <span className="font-bold text-md block">Набег</span>
                <span className="text-[10px] text-slate-400 uppercase">PvP Битва</span>
            </div>
        </div>
        <div 
            onClick={() => !isFighting && startBattle('BOSS')}
            className={`cursor-pointer bg-gradient-to-br from-purple-900 to-slate-900 border-2 border-purple-800 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-purple-500 transition-all active:scale-95 ${isFighting ? 'opacity-50 pointer-events-none' : ''}`}
        >
            <Skull size={32} className="text-purple-500" />
            <div className="text-center">
                <span className="font-bold text-md block">Босс</span>
                <span className="text-[10px] text-slate-400 uppercase">Высокий риск</span>
            </div>
        </div>
      </div>

      {battleLog && (
        <div className={`rounded-xl overflow-hidden border-2 ${battleLog.result === 'VICTORY' ? 'bg-slate-900/80 border-green-600' : 'bg-slate-900/80 border-red-600'} animate-in fade-in duration-500`}>
          {/* Header */}
          <div className={`p-4 ${battleLog.result === 'VICTORY' ? 'bg-green-900/50' : 'bg-red-900/50'} flex justify-between items-center`}>
              <div className="flex items-center gap-3">
                 {battleLog.result === 'VICTORY' ? <Trophy className="text-yellow-400" size={24} /> : <Skull className="text-slate-300" size={24} />}
                 <div className="flex flex-col">
                    <span className="font-bold text-lg leading-tight">{battleLog.enemyName}</span>
                    <span className="text-xs opacity-75 uppercase tracking-wide">{battleLog.enemyType}</span>
                 </div>
              </div>
              <div className={`px-3 py-1 rounded font-bold text-sm ${battleLog.result === 'VICTORY' ? 'bg-green-500 text-slate-900' : 'bg-red-500 text-white'}`}>
                 {isFighting && battleLog.rounds.length > 0 ? 'БОЙ...' : (battleLog.result === 'VICTORY' ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ')}
              </div>
          </div>

          {/* Combat Log */}
          <div ref={scrollRef} className="h-64 overflow-y-auto p-4 space-y-3 bg-slate-900/50 text-sm">
             {battleLog.rounds.map((turn, idx) => {
                 const isPlayer = turn.attacker === player.name;
                 return (
                     <div key={idx} className={`flex ${isPlayer ? 'justify-end' : 'justify-start'}`}>
                         <div className={`max-w-[85%] rounded-lg p-2 ${isPlayer ? 'bg-slate-700 text-slate-100' : 'bg-red-900/40 text-red-100'} border ${isPlayer ? 'border-slate-600' : 'border-red-800/50'}`}>
                             <div className="flex items-center gap-2 text-xs font-bold mb-1 opacity-75">
                                 <span>{turn.attacker}</span>
                                 <span>• Раунд {turn.round}</span>
                             </div>
                             <div className="flex items-center gap-2">
                                 {turn.isAbility && <Zap size={14} className="text-yellow-400" />}
                                 {turn.isCrit && <Flame size={14} className="text-orange-500" />}
                                 <span>Использует: <span className="text-viking-gold">{turn.action}</span></span>
                             </div>
                             {turn.damage > 0 ? (
                                 <div className="text-lg font-bold mt-1">
                                    {turn.isCrit && "КРИТ! "} -{turn.damage} HP
                                 </div>
                             ) : (
                                 <div className="text-slate-400 italic mt-1">Промах / Блок</div>
                             )}
                             {turn.details && <div className="text-xs text-slate-400 mt-1">({turn.details})</div>}
                         </div>
                     </div>
                 );
             })}
             {isFighting && (
                 <div className="flex justify-center py-2">
                     <RefreshCw className="animate-spin text-slate-500" size={20} />
                 </div>
             )}
          </div>

          {/* Result Footer */}
          {!isFighting && battleLog.narrative && (
              <div className="p-4 border-t border-slate-700 bg-slate-800/50">
                  <div className="flex items-start gap-3 mb-3">
                      <ScrollText className="text-viking-gold shrink-0" size={20} />
                      <p className="italic text-slate-300 text-sm">"{battleLog.narrative}"</p>
                  </div>
                  {battleLog.loot && (
                    <div className="flex gap-2 flex-wrap bg-slate-900/50 p-2 rounded-lg">
                        <span className="text-xs text-slate-400 uppercase font-bold mr-1 flex items-center">Добыча:</span>
                        {Object.entries(battleLog.loot).map(([res, amt]) => {
                            const resMap: Record<string, string> = { 'Gold': 'Зол', 'Wood': 'Дер', 'Food': 'Еда', 'Iron': 'Жел' };
                            return (
                                <span key={res} className="text-sm text-yellow-500 font-mono font-bold bg-yellow-500/10 px-2 rounded border border-yellow-500/20">+{amt} {resMap[res] || res}</span>
                            );
                        })}
                    </div>
                  )}
              </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Battle;