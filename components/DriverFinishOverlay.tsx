
import React from 'react';

interface DriverFinishOverlayProps {
  price: number;
  passengerName: string;
  onClose: () => void;
}

const DriverFinishOverlay: React.FC<DriverFinishOverlayProps> = ({ price, passengerName, onClose }) => {
  return (
    <div className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[48px] p-10 shadow-[0_40px_100px_rgba(0,0,0,0.5)] flex flex-col items-center animate-in zoom-in duration-500">
        
        <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-[32px] flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-8 animate-bounce-short">
          <i className="fas fa-check-circle text-5xl"></i>
        </div>

        <h2 className="text-3xl font-black text-slate-900 dark:text-white text-center mb-2 leading-tight">Corrida Finalizada!</h2>
        <p className="text-slate-500 dark:text-slate-400 text-center font-medium mb-8">Viagem com {passengerName} concluída com sucesso.</p>

        <div className="bg-slate-50 dark:bg-slate-800/50 w-full p-8 rounded-[32px] mb-10 border border-slate-100 dark:border-slate-800/50 flex flex-col items-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-2">Total Recebido</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-black text-emerald-500">R$</span>
            <span className="text-5xl font-black text-slate-900 dark:text-white">
              {price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white py-5 rounded-[28px] font-black text-lg shadow-xl shadow-slate-900/20 active:scale-95 transition-all uppercase tracking-widest"
        >
          Concluir
        </button>

        <div className="mt-8 flex items-center gap-2 opacity-30 grayscale pointer-events-none">
          <i className="fas fa-shield-check text-xs"></i>
          <span className="text-[9px] font-black uppercase tracking-widest">Sistemas OnCar Protegidos</span>
        </div>
      </div>

      <style>{`
        @keyframes bounce-short {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-short {
          animation: bounce-short 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default DriverFinishOverlay;
