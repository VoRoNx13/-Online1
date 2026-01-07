import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Gender } from '../types';
import { Shield, Lock, User, KeyRound } from 'lucide-react';

const Onboarding: React.FC = () => {
  const { register } = useGame();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.Male);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length > 0 && password.trim().length > 0) {
      register(name, gender, password);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-y-auto overflow-x-hidden bg-viking-dark">
      {/* Fixed Background Layers */}
      <div className="fixed inset-0 bg-[url('https://images.unsplash.com/photo-1505566679234-dc481878b66e?auto=format&fit=crop&q=80&w=1000')] bg-cover bg-center z-0"></div>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-0"></div>
      
      {/* Scrollable Content Wrapper */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/95 border border-viking-gold p-6 rounded-xl shadow-2xl animate-in fade-in zoom-in duration-500 my-4">
          
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-viking-gold rounded-full bg-opacity-20 border-2 border-viking-gold relative">
              <Shield size={40} className="text-viking-gold" />
              <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full border border-viking-gold p-1">
                   <KeyRound size={14} className="text-viking-gold" />
              </div>
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-viking-gold mb-1 tracking-wider uppercase font-serif text-center">Регистрация</h1>
          <p className="text-slate-400 mb-5 text-xs text-center">Впиши свое имя в историю Вальхаллы.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-left text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">
                  <div className="flex items-center gap-1">
                      <User size={12} /> Имя (Логин)
                  </div>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white text-sm focus:ring-2 focus:ring-viking-gold focus:outline-none placeholder-slate-500"
                placeholder="Имя твоего героя"
                required
                minLength={3}
              />
            </div>

            <div>
              <label className="block text-left text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">
                  <div className="flex items-center gap-1">
                      <Lock size={12} /> Пароль
                  </div>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg p-2.5 text-white text-sm focus:ring-2 focus:ring-viking-gold focus:outline-none placeholder-slate-500"
                placeholder="Секретный код"
                required
                minLength={4}
              />
            </div>

            <div>
              <label className="block text-left text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wide">Пол Героя</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender(Gender.Male)}
                  className={`p-2.5 rounded-lg border flex items-center justify-center gap-2 transition-all text-sm font-bold ${gender === Gender.Male ? 'bg-viking-gold text-slate-900 border-viking-gold shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}
                >
                  Мужской
                </button>
                <button
                  type="button"
                  onClick={() => setGender(Gender.Female)}
                  className={`p-2.5 rounded-lg border flex items-center justify-center gap-2 transition-all text-sm font-bold ${gender === Gender.Female ? 'bg-viking-gold text-slate-900 border-viking-gold shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}
                >
                  Женский
                </button>
              </div>
            </div>

            <div className="pt-1 text-[10px] text-slate-500 italic text-center">
                *Первые 100 воинов получают особый статус.
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 text-white font-bold py-3 rounded-lg shadow-lg hover:from-amber-500 hover:to-amber-400 transition-all transform hover:scale-[1.02] active:scale-95 border-b-4 border-amber-800 flex items-center justify-center gap-2"
              >
                Начать Приключение
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;