import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, Swords, User, Shield, Castle, Snowflake } from 'lucide-react';
import ResourceHeader from './ResourceHeader';
import NotificationContainer from './NotificationContainer';

const Layout: React.FC = () => {
  const navigate = useNavigate();
  const [snowflakes, setSnowflakes] = useState<number[]>([]);

  // Initialize snowflakes
  useEffect(() => {
    const flakes = Array.from({ length: 30 }).map((_, i) => i);
    setSnowflakes(flakes);
  }, []);

  return (
    <div className="flex flex-col h-full bg-slate-900 relative overflow-hidden">
      {/* Dynamic Background with Blue Winter Tint */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] opacity-100 z-0"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-900/20 to-slate-900/80 pointer-events-none z-0"></div>

      {/* Global CSS for Snowfall */}
      <style>{`
        @keyframes snowfall {
          0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(105vh) translateX(20px) rotate(360deg); opacity: 0.3; }
        }
        .snowflake {
          position: fixed;
          top: -10px;
          color: rgba(255, 255, 255, 0.4);
          pointer-events: none;
          z-index: 5;
          animation-name: snowfall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
      `}</style>

      {/* Snowflakes Layer */}
      {snowflakes.map((i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 5;
        const duration = 5 + Math.random() * 10;
        const size = 8 + Math.random() * 12;
        return (
            <div 
                key={i} 
                className="snowflake"
                style={{
                    left: `${left}%`,
                    animationDelay: `${delay}s`,
                    animationDuration: `${duration}s`,
                    fontSize: `${size}px`
                }}
            >
                ❄
            </div>
        );
      })}

      <ResourceHeader />
      <NotificationContainer />
      
      <main className="flex-1 overflow-y-auto pb-24 p-4 relative z-10">
        <Outlet />
      </main>

      {/* Navigation with Icy Border */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-cyan-900/50 pb-safe z-50 shadow-[0_-5px_15px_rgba(8,145,178,0.1)]">
        {/* Decorative Snow on Nav */}
        <div className="absolute -top-1 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-200/50 to-transparent opacity-50"></div>
        
        <div className="flex justify-around items-center p-2">
          <NavLink to="/" className={({ isActive }) => `flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-cyan-400 bg-cyan-900/20' : 'text-slate-400 hover:text-cyan-200'}`}>
            <Home size={22} />
            <span className="text-[10px] mt-1 font-bold">Деревня</span>
          </NavLink>
          <NavLink to="/city" className={({ isActive }) => `flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-cyan-400 bg-cyan-900/20' : 'text-slate-400 hover:text-cyan-200'}`}>
            <Castle size={22} />
            <span className="text-[10px] mt-1 font-bold">Город</span>
          </NavLink>
          <NavLink to="/battle" className={({ isActive }) => `flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-red-400 bg-red-900/20' : 'text-slate-400 hover:text-red-200'}`}>
            <Swords size={22} />
            <span className="text-[10px] mt-1 font-bold">Битва</span>
          </NavLink>
          <NavLink to="/hero" className={({ isActive }) => `flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-emerald-400 bg-emerald-900/20' : 'text-slate-400 hover:text-emerald-200'}`}>
            <User size={22} />
            <span className="text-[10px] mt-1 font-bold">Герой</span>
          </NavLink>
          <NavLink to="/clan" className={({ isActive }) => `flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-purple-400 bg-purple-900/20' : 'text-slate-400 hover:text-purple-200'}`}>
            <Shield size={22} />
            <span className="text-[10px] mt-1 font-bold">Клан</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export default Layout;