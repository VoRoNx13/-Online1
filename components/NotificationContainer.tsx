import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { X, CheckCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';

const NotificationContainer: React.FC = () => {
  const { notifications, removeNotification } = useGame();

  useEffect(() => {
    // Auto remove old notifications
    const interval = setInterval(() => {
      const now = Date.now();
      notifications.forEach(n => {
        if (now - n.timestamp > 4000) {
          removeNotification(n.id);
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [notifications, removeNotification]);

  return (
    <div className="fixed top-16 right-4 z-[100] flex flex-col gap-2 w-72 pointer-events-none">
      {notifications.map(n => (
        <div 
          key={n.id}
          className={`pointer-events-auto p-3 rounded-lg shadow-lg border flex items-start gap-3 animate-in slide-in-from-right fade-in duration-300
            ${n.type === 'success' ? 'bg-slate-900/90 border-green-500 text-green-100' : ''}
            ${n.type === 'warning' ? 'bg-slate-900/90 border-yellow-500 text-yellow-100' : ''}
            ${n.type === 'danger' ? 'bg-slate-900/90 border-red-500 text-red-100' : ''}
            ${n.type === 'info' ? 'bg-slate-900/90 border-blue-500 text-blue-100' : ''}
          `}
        >
          <div className="shrink-0 pt-0.5">
            {n.type === 'success' && <CheckCircle size={18} className="text-green-500" />}
            {n.type === 'warning' && <AlertTriangle size={18} className="text-yellow-500" />}
            {n.type === 'danger' && <AlertOctagon size={18} className="text-red-500" />}
            {n.type === 'info' && <Info size={18} className="text-blue-500" />}
          </div>
          <p className="text-sm font-medium leading-tight flex-1">{n.message}</p>
          <button onClick={() => removeNotification(n.id)} className="opacity-50 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationContainer;
