
import React from 'react';
import { useGame } from '../context/GameContext';
import { Settings as SettingsIcon, Volume2, VolumeX, Music, Languages, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Settings: React.FC = () => {
  const { settings, updateSettings, playSfx } = useGame();
  const navigate = useNavigate();

  const handleMusicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ musicVolume: parseFloat(e.target.value) });
  };

  const handleSfxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ sfxVolume: parseFloat(e.target.value) });
    if (parseFloat(e.target.value) > 0) {
        // Debounce simple sound check if needed, or just play on mouseUp.
        // For simplicity, we assume continuous updates.
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 py-4 border-b border-slate-700">
        <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white">
            <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-slate-200 font-serif">Настройки</h2>
      </div>

      <div className="bg-slate-900/80 p-6 rounded-xl border border-slate-700 space-y-8">
        
        {/* Music Settings */}
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Music className="text-viking-gold" size={24} />
                    <span className="font-bold text-lg">Музыка</span>
                </div>
                <button 
                    onClick={() => updateSettings({ isMusicMuted: !settings.isMusicMuted })}
                    className={`p-2 rounded-full border ${settings.isMusicMuted ? 'bg-slate-800 border-slate-600 text-slate-500' : 'bg-viking-gold border-amber-500 text-slate-900'}`}
                >
                    {settings.isMusicMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-xs text-slate-500 w-8">0%</span>
                <input 
                    type="range" 
                    min="0" max="1" step="0.05"
                    value={settings.musicVolume}
                    onChange={handleMusicChange}
                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-viking-gold"
                    disabled={settings.isMusicMuted}
                />
                <span className="text-xs text-slate-500 w-8">100%</span>
            </div>
        </div>

        {/* SFX Settings */}
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <SettingsIcon className="text-emerald-400" size={24} />
                    <span className="font-bold text-lg">Звуки (SFX)</span>
                </div>
                <button 
                    onClick={() => updateSettings({ isSfxMuted: !settings.isSfxMuted })}
                    className={`p-2 rounded-full border ${settings.isSfxMuted ? 'bg-slate-800 border-slate-600 text-slate-500' : 'bg-emerald-600 border-emerald-500 text-white'}`}
                >
                    {settings.isSfxMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-xs text-slate-500 w-8">0%</span>
                <input 
                    type="range" 
                    min="0" max="1" step="0.05"
                    value={settings.sfxVolume}
                    onChange={handleSfxChange}
                    onMouseUp={() => playSfx('click')}
                    onTouchEnd={() => playSfx('click')}
                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    disabled={settings.isSfxMuted}
                />
                <span className="text-xs text-slate-500 w-8">100%</span>
            </div>
        </div>

        {/* Language */}
        <div className="pt-4 border-t border-slate-700">
            <div className="flex items-center gap-3 mb-4">
                <Languages className="text-purple-400" size={24} />
                <span className="font-bold text-lg">Язык</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => { updateSettings({ language: 'ru' }); playSfx('click'); }}
                    className={`py-3 rounded-lg border font-bold transition-all ${settings.language === 'ru' ? 'bg-purple-600 border-purple-400 text-white shadow-lg' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}
                >
                    Русский 🇷🇺
                </button>
                <button 
                    onClick={() => { updateSettings({ language: 'en' }); playSfx('click'); }}
                    className={`py-3 rounded-lg border font-bold transition-all ${settings.language === 'en' ? 'bg-purple-600 border-purple-400 text-white shadow-lg' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}
                >
                    English 🇬🇧
                </button>
            </div>
            <p className="text-xs text-slate-500 mt-2 text-center italic">
                *Перевод интерфейса будет применен после перезагрузки
            </p>
        </div>

      </div>
    </div>
  );
};

export default Settings;
