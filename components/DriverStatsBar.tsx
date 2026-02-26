
import React from 'react';

interface DriverStatsBarProps {
  earnings: number;
  tripCount: number;
}

const DriverStatsBar: React.FC<DriverStatsBarProps> = ({ earnings, tripCount }) => {
  return (
    <div className="absolute bottom-10 left-0 right-0 z-30 px-6 flex justify-center animate-in slide-in-from-bottom duration-700">
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-100 dark:border-slate-800 shadow-2xl rounded-[32px] px-8 py-5 flex items-center gap-8 max-w-sm transition-all">
        
        <div className="flex flex-col items-center min-w-[80px]">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Ganhos</p>
          <div className="flex items-baseline gap-1">
            <span className="text-[10px] font-bold text-blue-500">R$</span>
            <p className="text-xl font-bold text-slate-800 dark:text-white">
              {earnings.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="w-px h-8 bg-slate-100 dark:bg-slate-800"></div>

        <div className="flex flex-col items-center min-w-[60px]">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Viagens</p>
          <p className="text-xl font-bold text-slate-800 dark:text-white">{tripCount}</p>
        </div>
      </div>
    </div>
  );
};

export default DriverStatsBar;
