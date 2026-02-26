
import React, { useState, useEffect } from 'react';
import { AppState, Trip } from '../types';

interface DriverBottomSheetProps {
  appState: AppState;
  trip: Trip;
  onArrived: () => void;
  onStartTrip: () => void;
  onFinish: () => void;
  onOpenChat: () => void;
}

const DriverBottomSheet: React.FC<DriverBottomSheetProps> = ({ 
  appState, 
  trip, 
  onArrived, 
  onStartTrip, 
  onFinish,
  onOpenChat 
}) => {
  const [seconds, setSeconds] = useState(0);

  // Reinicia o cronômetro quando a viagem começa ou muda de estado
  useEffect(() => {
    let interval: number | null = null;
    
    if (appState === AppState.ON_TRIP) {
      interval = window.setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else {
      setSeconds(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [appState]);

  if (appState === AppState.IDLE) return null;

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderAction = () => {
    switch (appState) {
      case AppState.DRIVER_ASSIGNED:
        return (
          <button 
            onClick={onArrived}
            className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-lg shadow-xl shadow-blue-900/20 active:scale-95 transition-all uppercase tracking-widest"
          >
            Cheguei no Local
          </button>
        );
      case AppState.DRIVER_WAITING:
        return (
          <button 
            onClick={onStartTrip}
            className="w-full bg-emerald-600 text-white py-5 rounded-[24px] font-black text-lg shadow-xl shadow-emerald-900/20 active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-3"
          >
            <i className="fas fa-play"></i>
            Iniciar Viagem
          </button>
        );
      case AppState.ON_TRIP:
        return (
          <button 
            onClick={onFinish}
            className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white py-5 rounded-[24px] font-black text-lg shadow-xl active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center gap-3"
          >
            <i className="fas fa-flag-checkered"></i>
            Finalizar Corrida
          </button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-t-[40px] shadow-[0_-20px_60px_rgba(0,0,0,0.2)] p-8 pb-12 max-w-lg mx-auto border-t border-slate-100 dark:border-slate-800 animate-in slide-in-from-bottom duration-500">
      <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto mb-8"></div>
      
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img 
              src={`https://ui-avatars.com/api/?name=${trip.passengerName || 'P'}&background=1e293b&color=fff&bold=true`} 
              className="w-16 h-16 rounded-[24px] object-cover shadow-md" 
              alt="Passenger" 
            />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-600 border-[3px] border-white dark:border-slate-900 rounded-full flex items-center justify-center text-[10px] text-white">
              <i className="fas fa-user"></i>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                {appState === AppState.ON_TRIP ? 'Viagem em Curso' : 'Passageiro'}
              </p>
              {appState === AppState.ON_TRIP && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 text-[10px] font-black rounded-full animate-pulse">
                  <i className="fas fa-clock text-[8px]"></i>
                  {formatTime(seconds)}
                </span>
              )}
            </div>
            <h3 className="text-xl font-black dark:text-white leading-tight">{trip.passengerName || 'Passageiro'}</h3>
            <p className="text-xs text-slate-400 font-bold mt-1">
              <i className="fas fa-star text-yellow-400 mr-1"></i> 4.9 • {trip.rideType}
            </p>
          </div>
        </div>
        
        <button 
          onClick={onOpenChat}
          className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-[22px] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors shadow-sm"
        >
          <i className="fas fa-comment-dots text-2xl"></i>
        </button>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[28px] mb-8 space-y-4 border border-slate-100 dark:border-slate-800/50">
        <div className="flex items-start gap-4">
          <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0"></div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Origem</p>
            <p className="text-sm font-bold dark:text-slate-200 leading-tight">{trip.origin.address}</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0"></div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Destino</p>
            <p className="text-sm font-bold dark:text-slate-200 leading-tight">{trip.destination.address}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {renderAction()}
        <div className="flex justify-between items-center px-2">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pagamento via App</span>
              {appState === AppState.ON_TRIP && (
                <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Cronômetro Ativo</span>
              )}
            </div>
            <span className="text-lg font-black text-slate-900 dark:text-white">R$ {trip.price.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default DriverBottomSheet;
