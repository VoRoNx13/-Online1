import React, { useRef, useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Camera, Shield, Zap, Brain, Plus, HelpCircle, Sword, Shirt, Footprints, Gem, Crown, Palette, Upload, Medal, Lock, Hammer, Coins, Hash, Fingerprint } from 'lucide-react';
import { Achievement } from '../types';

const Hero: React.FC = () => {
  const { player, updateAvatar, updateAvatarBg, increaseStat, addNotification, achievements } = useGame();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);
  const [showBgPicker, setShowBgPicker] = useState(false);

  // XP Calculations
  const nextLevelXp = player.level * 100;
  const progressPercent = Math.min((player.xp / nextLevelXp) * 100, 100);

  const bgPresets = [
    { name: 'Dark', value: '#1e293b' },
    { name: 'Wood', value: 'linear-gradient(135deg, #78350f 0%, #451a03 100%)' },
    { name: 'Gold', value: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)' },
    { name: 'Blood', value: 'linear-gradient(135deg, #991b1b 0%, #7f1d1d 100%)' },
    { name: 'Ocean', value: 'linear-gradient(135deg, #0e7490 0%, #164e63 100%)' },
    { name: 'Mystic', value: 'linear-gradient(135deg, #7e22ce 0%, #3b0764 100%)' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          // Wrap data url in css url()
          updateAvatarBg(`url('${reader.result}') center / cover no-repeat`);
          setShowBgPicker(false);
          addNotification("Фон обновлен!", "success");
        };
        reader.readAsDataURL(file);
      }
  };

  const handleSlotClick = (slotName: string) => {
    addNotification(`Слот "${slotName}" скоро будет доступен!`, 'info');
  };

  const getAchievementIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sword': return <Sword size={20} />;
      case 'Hammer': return <Hammer size={20} />;
      case 'Coins': return <Coins size={20} />;
      default: return <Medal size={20} />;
    }
  };

  return (
    <div className="space-y-6">
       {/* CSS for Burst Animation */}
       <style>{`
        @keyframes statBurst {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7); background-color: #f59e0b; }
          50% { transform: scale(1.2); box-shadow: 0 0 0 6px rgba(245, 158, 11, 0); background-color: #fffbeb; }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); background-color: #f59e0b; }
        }
        .anim-stat-burst {
          animation: statBurst 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>

       <div className="text-center py-4">
        <h2 className="text-2xl font-bold text-slate-200 font-serif border-b border-slate-700 pb-2 inline-block">Профиль Ярла</h2>
      </div>

      {/* Avatar Section */}
      <div className="flex flex-col items-center relative z-10">
        <div className="relative w-32 h-32 mb-4 group">
          <div 
            className="w-full h-full rounded-full border-4 border-viking-gold overflow-hidden shadow-xl transition-all duration-300"
            style={{ background: player.avatarBg || '#1e293b' }}
          >
             {player.avatarUrl ? (
                <img src={player.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
             ) : (
                <div className="w-full h-full flex items-center justify-center text-viking-gold text-4xl font-bold bg-transparent">
                    {player.name.charAt(0)}
                </div>
             )}
          </div>
          
          {/* Avatar Image Upload */}
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 bg-slate-700 p-2 rounded-full border border-slate-500 shadow hover:bg-slate-600 transition-colors z-20"
            title="Изменить фото"
          >
             <Camera size={16} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange} 
          />

          {/* Background Picker Button */}
          <button 
            onClick={() => setShowBgPicker(!showBgPicker)}
            className="absolute bottom-0 left-0 bg-slate-700 p-2 rounded-full border border-slate-500 shadow hover:bg-slate-600 transition-colors z-20"
            title="Изменить фон"
          >
             <Palette size={16} />
          </button>
        </div>

        {/* Background Picker Panel */}
        {showBgPicker && (
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 absolute top-[150px] z-50 shadow-2xl animate-in fade-in slide-in-from-top-2 w-64">
                <div className="text-xs font-bold text-slate-400 mb-2 uppercase text-center">Выберите фон</div>
                <div className="grid grid-cols-4 gap-2 mb-3">
                    {bgPresets.map((preset) => (
                        <button
                            key={preset.name}
                            onClick={() => { updateAvatarBg(preset.value); setShowBgPicker(false); }}
                            className="w-full aspect-square rounded-full border border-slate-600 hover:scale-110 transition-transform shadow-inner"
                            style={{ background: preset.value }}
                            title={preset.name}
                        />
                    ))}
                </div>
                <div className="border-t border-slate-700 pt-2">
                    <button 
                        onClick={() => bgFileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 text-xs font-bold bg-slate-800 py-2 rounded hover:bg-slate-700 transition-colors"
                    >
                        <Upload size={12} /> Загрузить свой
                    </button>
                    <input 
                        type="file" 
                        ref={bgFileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleBgFileChange} 
                    />
                </div>
                {/* Close Overlay */}
                <div className="fixed inset-0 -z-10" onClick={() => setShowBgPicker(false)}></div>
            </div>
        )}

        <h3 className="text-xl font-bold text-white">{player.name}</h3>
        <span className="text-viking-gold text-sm font-medium mb-3">Викинг {player.level} уровня</span>

        {/* IDs Card */}
        <div className="flex gap-2 mb-3">
             <div className="bg-slate-800/80 px-3 py-1 rounded border border-slate-700 flex items-center gap-2 text-xs text-slate-400">
                <Hash size={12} />
                <span>Серийный №: <span className="text-white font-mono">{player.serialNumber || '---'}</span></span>
             </div>
             <div className="bg-slate-800/80 px-3 py-1 rounded border border-slate-700 flex items-center gap-2 text-xs text-slate-400">
                <Fingerprint size={12} />
                <span>TG ID: <span className="text-white font-mono">{player.telegramId ? player.telegramId.slice(0, 8) + '...' : '---'}</span></span>
             </div>
        </div>

        {/* XP Progress Bar with Text */}
        <div className="flex items-center gap-3 w-full max-w-[240px] bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
           <div className="flex-1 h-2.5 bg-slate-800 rounded-full border border-slate-600 overflow-hidden shadow-inner">
               <div 
                  className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-500 relative" 
                  style={{ width: `${progressPercent}%` }}
               >
                 <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
               </div>
           </div>
           <div className="text-[10px] font-mono font-bold text-cyan-400 whitespace-nowrap min-w-[70px] text-right">
              {Math.floor(player.xp)} / {nextLevelXp} XP
           </div>
        </div>
      </div>

      {/* Achievements Section */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
         <h4 className="text-sm font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
            <Medal size={16} className="text-viking-gold" />
            Достижения
         </h4>
         <div className="space-y-3">
             {achievements.map((ach) => (
                 <div key={ach.id} className={`flex items-center gap-3 p-3 rounded-lg border ${ach.isUnlocked ? 'bg-slate-700/50 border-viking-gold/30' : 'bg-slate-900/50 border-slate-700/50 opacity-70'}`}>
                     <div className={`p-2 rounded-full ${ach.isUnlocked ? 'bg-viking-gold text-slate-900' : 'bg-slate-800 text-slate-600'}`}>
                         {ach.isUnlocked ? getAchievementIcon(ach.icon) : <Lock size={20} />}
                     </div>
                     <div>
                         <div className={`text-sm font-bold ${ach.isUnlocked ? 'text-white' : 'text-slate-500'}`}>{ach.name}</div>
                         <div className="text-xs text-slate-400 leading-tight">{ach.description}</div>
                     </div>
                 </div>
             ))}
         </div>
      </div>

      {/* Stats */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
         <div className="flex justify-between items-center mb-3">
             <h4 className="text-sm font-bold text-slate-400 uppercase">Характеристики</h4>
             {player.availableStatPoints > 0 && (
                 <span className="text-xs font-bold text-viking-gold bg-viking-gold/20 px-2 py-1 rounded-full animate-pulse">
                     Доступно очков: {player.availableStatPoints}
                 </span>
             )}
         </div>
         <div className="space-y-4">
            <StatRow 
                icon={<Shield size={18} className="text-red-400"/>} 
                label="Сила" 
                value={player.stats.strength} 
                description="Увеличивает Здоровье (+10) и Физический урон."
                canUpgrade={player.availableStatPoints > 0}
                onUpgrade={() => increaseStat('strength')}
            />
            <StatRow 
                icon={<Zap size={18} className="text-yellow-400"/>} 
                label="Ловкость" 
                value={player.stats.agility} 
                description="Увеличивает Шанс Крита и Уклонения."
                canUpgrade={player.availableStatPoints > 0}
                onUpgrade={() => increaseStat('agility')}
            />
            <StatRow 
                icon={<Brain size={18} className="text-blue-400"/>} 
                label="Интеллект" 
                value={player.stats.intelligence} 
                description="Увеличивает Магический урон и Защиту."
                canUpgrade={player.availableStatPoints > 0}
                onUpgrade={() => increaseStat('intelligence')}
            />
         </div>
      </div>

      {/* Equipment Slots */}
      <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700">
         <h4 className="text-sm font-bold text-slate-400 uppercase mb-3">Экипировка</h4>
         <div className="grid grid-cols-3 gap-3">
            <EquipmentSlot icon={<Crown size={24} />} label="Голова" onClick={() => handleSlotClick('Голова')} />
            <EquipmentSlot icon={<Shirt size={24} />} label="Тело" onClick={() => handleSlotClick('Тело')} />
            <EquipmentSlot icon={<Footprints size={24} />} label="Ноги" onClick={() => handleSlotClick('Ноги')} />
            <EquipmentSlot icon={<Sword size={24} />} label="Правая рука" onClick={() => handleSlotClick('Правая рука')} />
            <EquipmentSlot icon={<Shield size={24} />} label="Левая рука" onClick={() => handleSlotClick('Левая рука')} />
            <EquipmentSlot icon={<Gem size={24} />} label="Аксессуар" onClick={() => handleSlotClick('Аксессуар')} />
         </div>
      </div>
    </div>
  );
};

const StatRow: React.FC<{ 
    icon: React.ReactNode, 
    label: string, 
    value: number,
    description: string,
    canUpgrade: boolean,
    onUpgrade: () => void 
}> = ({ icon, label, value, description, canUpgrade, onUpgrade }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    const handleClick = () => {
        if (!canUpgrade) return;
        setIsAnimating(true);
        onUpgrade();
        // Reset animation class after it plays (300ms matches CSS)
        setTimeout(() => setIsAnimating(false), 300);
    };

    return (
        <div className="flex items-center justify-between relative">
            <div className="flex items-center gap-3">
                {icon}
                <span className="text-slate-200">{label}</span>
                <div className="relative">
                    <button 
                        onClick={() => setShowTooltip(!showTooltip)}
                        className="text-slate-500 hover:text-slate-300 transition-colors p-1"
                    >
                        <HelpCircle size={14} />
                    </button>
                    {showTooltip && (
                        <div className="absolute left-0 bottom-full mb-2 w-48 bg-slate-900 border border-slate-600 p-2 rounded shadow-xl text-xs text-slate-300 z-50 pointer-events-none">
                            {description}
                            {/* Little arrow */}
                            <div className="absolute left-2 -bottom-1 w-2 h-2 bg-slate-900 border-b border-r border-slate-600 transform rotate-45"></div>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-4">
                <span className="font-mono font-bold text-white text-lg">{value}</span>
                <button 
                    onClick={handleClick}
                    disabled={!canUpgrade}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all border border-transparent
                        ${isAnimating ? 'anim-stat-burst' : ''}
                        ${canUpgrade 
                            ? 'bg-viking-gold text-slate-900 hover:bg-amber-400 active:scale-95 shadow-lg shadow-amber-500/20' 
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-50'}`}
                >
                    <Plus size={16} strokeWidth={3} />
                </button>
            </div>
            {/* Backdrop for mobile to close tooltip when clicking outside */}
            {showTooltip && (
                <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setShowTooltip(false)}></div>
            )}
        </div>
    );
};

const EquipmentSlot: React.FC<{
    icon: React.ReactNode,
    label: string,
    onClick: () => void
}> = ({ icon, label, onClick }) => (
    <div 
        onClick={onClick}
        className="aspect-square bg-slate-900/50 rounded-lg border border-slate-700 flex flex-col items-center justify-center gap-2 group hover:border-viking-gold hover:bg-slate-800 transition-all cursor-pointer active:scale-95"
    >
        <div className="text-slate-600 group-hover:text-viking-gold transition-colors">
            {icon}
        </div>
        <span className="text-[10px] text-slate-500 font-bold uppercase">{label}</span>
    </div>
);

export default Hero;