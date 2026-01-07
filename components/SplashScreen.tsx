
import React, { useEffect, useState } from 'react';
import { Shield, Axe, Hammer, Sword, Snowflake } from 'lucide-react';
import { useGame } from '../context/GameContext';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const { playMusic } = useGame();

  useEffect(() => {
    // Simulate loading process
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        // Random increment for realistic feel
        return prev + (Math.random() * 8); 
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      // Fade out effect before unmounting
      const timer = setTimeout(() => {
        setOpacity(0);
        setTimeout(() => {
            // Try to play music when splash finishes, though browsers might block it until a click event happens later
            playMusic(); 
            onFinish();
        }, 700); 
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [progress, onFinish, playMusic]);

  return (
    <div 
      className="fixed inset-0 z-[999] bg-viking-dark flex flex-col items-center justify-center transition-opacity duration-700 ease-out overflow-hidden"
      style={{ opacity }}
    >
      {/* Background Texture */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] opacity-60"></div>
      
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-900/20 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Decorative Background Elements */}
      <Snowflake className="absolute top-10 left-10 text-slate-700/30 animate-pulse delay-100" size={64} />
      <Snowflake className="absolute bottom-20 right-10 text-slate-700/30 animate-pulse delay-700" size={48} />
      <Axe className="absolute top-1/4 right-[-40px] text-slate-800/40 rotate-[-45deg]" size={240} />
      <Sword className="absolute bottom-1/4 left-[-40px] text-slate-800/40 rotate-[45deg]" size={240} />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center animate-in zoom-in duration-1000">
        
        {/* Logo Icon Composition */}
        <div className="relative mb-8 scale-125">
            <div className="absolute inset-0 bg-viking-gold/20 blur-xl rounded-full animate-pulse"></div>
            <div className="relative grid place-items-center">
                 {/* Crossed Weapons Background */}
                 <div className="absolute opacity-60">
                    <Hammer size={100} className="text-slate-600 rotate-45 translate-x-6 translate-y-2" />
                 </div>
                 <div className="absolute opacity-60">
                    <Axe size={100} className="text-slate-600 -rotate-45 -translate-x-6 translate-y-2" style={{ transform: "scaleX(-1) rotate(45deg)" }} />
                 </div>
                 
                 {/* Center Shield */}
                 <div className="relative z-10 bg-slate-900 rounded-full p-2 border-4 border-viking-gold/50 shadow-2xl">
                     <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-full p-5 border border-slate-600">
                         <Shield size={56} className="text-viking-gold drop-shadow-[0_0_15px_rgba(245,158,11,0.6)]" fill="currentColor" fillOpacity={0.15} />
                     </div>
                 </div>
            </div>
        </div>

        {/* Text */}
        <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 uppercase tracking-wider drop-shadow-sm leading-tight">
                Боги<br/>Вальхаллы:<br/>Online
            </h1>
            <div className="flex items-center justify-center gap-3 mt-4 opacity-90">
                <div className="h-[2px] w-8 bg-gradient-to-r from-transparent to-amber-700"></div>
                <span className="text-[10px] md:text-xs text-amber-500 tracking-[0.4em] uppercase font-bold shadow-black drop-shadow-md">Восстание Вальхаллы</span>
                <div className="h-[2px] w-8 bg-gradient-to-l from-transparent to-amber-700"></div>
            </div>
        </div>

        {/* Loading Bar */}
        <div className="w-56 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50 relative shadow-inner">
            <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-600 to-viking-gold shadow-[0_0_10px_rgba(245,158,11,0.8)] transition-all duration-300 ease-out"
                style={{ width: `${Math.min(100, progress)}%` }}
            ></div>
        </div>
        
        {/* Loading Text */}
        <div className="mt-3 h-5 flex items-center justify-center">
             <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                {progress < 30 && "Ковка оружия..."}
                {progress >= 30 && progress < 70 && "Сбор дружины..."}
                {progress >= 70 && progress < 100 && "Подготовка драккаров..."}
                {progress >= 100 && "Вперёд в Вальхаллу!"}
            </p>
        </div>

      </div>
      
      <div className="absolute bottom-6 text-[9px] text-slate-700 font-bold tracking-widest opacity-50">
        FOBOSSIS © 2025
      </div>
    </div>
  );
};

export default SplashScreen;
