
import React, { useEffect, useState } from 'react';
import { Trip } from '../types';

interface DriverRideRequestProps {
  trip: Trip;
  onAccept: () => void;
  onDecline: () => void;
}

const DriverRideRequest: React.FC<DriverRideRequestProps> = ({ trip, onAccept, onDecline }) => {
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onDecline();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onDecline]);

  return (
    <div className="fixed inset-0 z-[150] bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-slate-900 text-white rounded-[40px] p-8 shadow-[0_30px_100px_rgba(0,0,0,0.5)] max-w-sm w-full relative overflow-hidden border border-slate-800">
        {/* Progress bar circular ou linear de tempo */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-slate-800">
          <div 
            className="h-full bg-blue-500 transition-all duration-1000 ease-linear shadow-[0_0_15px_rgba(59,130,246,0.5)]"
            style={{ width: `${(timeLeft / 15) * 100}%` }}
          ></div>
        </div>

        <div className="flex justify-between items-start mb-8 mt-2">
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.25em] mb-2">Nova Chamada</p>
            <h2 className="text-4xl font-black tracking-tight">R$ {trip.price.toFixed(2)}</h2>
          </div>
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-blue-500/30">
            <i className="fas fa-car"></i>
          </div>
        </div>

        <div className="space-y-6 mb-10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
              <i className="fas fa-user"></i>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Passageiro</p>
              <p className="font-bold text-lg">{trip.passengerName || 'Passageiro OnCar'}</p>
            </div>
          </div>

          <div className="relative pl-6 space-y-4">
            <div className="absolute left-1 top-1 bottom-1 w-0.5 bg-gradient-to-b from-blue-500 to-red-500 rounded-full"></div>
            <div>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Ponto de Partida</p>
              <p className="text-sm font-bold line-clamp-1">{trip.origin.address}</p>
            </div>
            <div>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Destino</p>
              <p className="text-sm font-bold line-clamp-1 text-slate-300">{trip.destination.address}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={onDecline}
            className="h-16 bg-slate-800 rounded-2xl font-black text-slate-400 hover:bg-slate-700 transition-all active:scale-95 text-xs uppercase tracking-widest"
          >
            Recusar
          </button>
          <button 
            onClick={onAccept}
            className="h-16 bg-blue-600 rounded-2xl font-black text-white shadow-xl shadow-blue-500/20 hover:bg-blue-500 transition-all active:scale-95 flex items-center justify-center gap-3 text-xs uppercase tracking-widest"
          >
            <i className="fas fa-check text-lg"></i>
            Aceitar
          </button>
        </div>
        
        <p className="text-center mt-6 text-[9px] text-slate-600 font-black uppercase tracking-[0.2em]">Expira em {timeLeft} segundos</p>
      </div>
    </div>
  );
};

export default DriverRideRequest;
