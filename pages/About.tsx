import React, { useEffect } from 'react';
import { ScrollText, Github, Heart } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="space-y-6 pb-10">
      <div className="text-center py-4">
        <h2 className="text-2xl font-bold text-slate-200 font-serif border-b border-slate-700 pb-2 inline-block">О Игре</h2>
      </div>

      <div className="bg-slate-900/80 p-6 rounded-xl border border-slate-700 shadow-lg text-center space-y-4">
         <div className="flex justify-center">
            <div className="bg-viking-gold/20 p-4 rounded-full">
                <ScrollText className="text-viking-gold" size={48} />
            </div>
         </div>
         
         <h1 className="text-2xl font-bold text-viking-gold uppercase tracking-widest font-serif">Боги Вальхаллы: Online</h1>
         <p className="text-slate-400 text-sm leading-relaxed">
            Стратегическая игра в жанре RPG, где вы становитесь Ярлом собственной деревни. 
            Стройте, развивайте экономику, тренируйте героев и сражайтесь за славу в Вальхалле!
         </p>

         <div className="pt-4 border-t border-slate-800 grid grid-cols-2 gap-4 text-left">
            <div>
                <h4 className="font-bold text-white text-sm mb-1">Версия</h4>
                <p className="text-xs text-slate-500">Alpha 0.2.1</p>
            </div>
            <div>
                <h4 className="font-bold text-white text-sm mb-1">Разработчик</h4>
                <p className="text-xs text-slate-500">Fobossis</p>
            </div>
         </div>
      </div>

      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
         <h3 className="font-bold text-slate-300 mb-2 flex items-center gap-2">
            <Heart size={16} className="text-red-500" /> Благодарности
         </h3>
         <p className="text-xs text-slate-400">
            Спасибо всем бета-тестерам и сообществу Telegram за поддержку.
         </p>
      </div>
      
      <div className="text-center text-xs text-slate-600 mt-8">
        © 2025 Боги Вальхаллы: Online. All rights reserved.
      </div>
    </div>
  );
};

export default About;