
import React, { useState } from 'react';
import { AppState, RideCategory, Trip, PaymentMethod } from '../types';
import { RIDE_OPTIONS } from '../constants';

interface BottomSheetProps {
  appState: AppState;
  selectedRide: RideCategory;
  onRideSelect: (type: RideCategory) => void;
  paymentMethods: PaymentMethod[];
  selectedPayment: PaymentMethod;
  onPaymentSelect: (payment: PaymentMethod) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onFinishTrip?: () => void;
  onRatingSubmit?: (rating: number, comment: string) => void;
  onApplyCoupon?: (code: string) => boolean;
  appliedCoupon: { code: string; discount: number } | null;
  insights: string;
  groundingLinks?: any[];
  currentTrip: Trip | null;
  onOpenChat?: () => void;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ 
  appState, 
  selectedRide, 
  onRideSelect, 
  paymentMethods,
  selectedPayment,
  onPaymentSelect,
  onConfirm, 
  onCancel,
  onFinishTrip,
  onRatingSubmit,
  onApplyCoupon,
  appliedCoupon,
  currentTrip,
  onOpenChat,
}) => {
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [rating, setRating] = useState(0);
  const [couponText, setCouponText] = useState('');
  const [couponError, setCouponError] = useState(false);

  if (appState === AppState.IDLE) return null;

  const handleApply = () => {
    const success = onApplyCoupon?.(couponText);
    if (!success) setCouponError(true);
    else {
      setCouponError(false);
      setCouponText('');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-t-[40px] shadow-[0_-15px_60px_rgba(0,0,0,0.1)] p-8 pb-12 max-w-lg mx-auto animate-in slide-in-from-bottom duration-500 border-t border-slate-100 dark:border-slate-800 relative z-40">
      <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto mb-8"></div>

      {appState === AppState.SELECTING_RIDE && !showPaymentPicker && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black dark:text-white tracking-tight">Escolha sua corrida</h2>
            <button onClick={onCancel} className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="space-y-3">
            {RIDE_OPTIONS.map((option) => (
              <button
                key={option.type}
                onClick={() => onRideSelect(option.type)}
                className={`w-full flex items-center justify-between p-4 rounded-[24px] border-2 transition-all ${
                  selectedRide === option.type 
                    ? 'border-blue-900 bg-blue-50/50 dark:bg-blue-900/10' 
                    : 'border-slate-50 dark:border-slate-800 hover:border-slate-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${
                    selectedRide === option.type ? 'bg-blue-900 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}>
                    <i className={`fas ${option.icon}`}></i>
                  </div>
                  <div className="text-left">
                    <p className="font-black text-base dark:text-white leading-tight">{option.type}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{option.eta} min • {option.capacity} lugs</p>
                  </div>
                </div>
                <div className="text-right">
                    <p className="font-black text-lg dark:text-white">R$ {option.price.toFixed(2)}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button onClick={() => setShowPaymentPicker(true)} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 px-5 py-3 rounded-2xl border border-slate-100 dark:border-slate-700">
              <i className={`fas ${selectedPayment.icon} text-blue-800`}></i>
              <span className="font-bold text-sm dark:text-slate-200">{selectedPayment.label}</span>
              <i className="fas fa-chevron-up text-[10px] text-slate-300"></i>
            </button>
            <button onClick={onConfirm} className="bg-slate-950 dark:bg-blue-800 text-white px-8 py-4 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                Confirmar
            </button>
          </div>
        </div>
      )}

      {appState === AppState.FINDING_DRIVER && (
        <div className="py-12 text-center animate-in zoom-in">
          <div className="relative w-28 h-28 mx-auto mb-10">
            <div className="absolute inset-0 border-[6px] border-blue-100 dark:border-slate-800 rounded-full"></div>
            <div className="absolute inset-0 border-[6px] border-t-blue-900 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-4xl text-blue-900"><i className="fas fa-car animate-pulse"></i></div>
          </div>
          <h2 className="text-3xl font-black mb-2 dark:text-white">Buscando...</h2>
        </div>
      )}

      {(appState === AppState.DRIVER_ASSIGNED || appState === AppState.ON_TRIP) && currentTrip && (
        <div className="space-y-8">
           <div className="flex justify-between items-center">
              <div>
                <p className="text-[10px] font-black text-blue-800 dark:text-blue-400 uppercase tracking-widest mb-1">A caminho</p>
                <h2 className="text-3xl font-black dark:text-white">Chega em 4 min</h2>
              </div>
           </div>
           <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-[32px] flex items-center justify-between border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-4">
                <img src={currentTrip.driver?.photo} className="w-16 h-16 rounded-[24px] object-cover shadow-lg border-2 border-white dark:border-slate-700" alt="D" />
                <div>
                  <h3 className="text-xl font-black dark:text-white leading-tight">{currentTrip.driver?.name}</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{currentTrip.driver?.plate}</p>
                </div>
              </div>
              <button onClick={onOpenChat} className="w-14 h-14 bg-white dark:bg-slate-700 rounded-2xl shadow-sm flex items-center justify-center text-blue-900 border border-slate-100 dark:border-slate-600 active:scale-90 transition-all">
                <i className="fas fa-comment-dots text-2xl"></i>
              </button>
           </div>
           <div className="flex gap-4">
              <button onClick={onCancel} className="flex-1 bg-slate-50 dark:bg-slate-800 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest text-slate-400">Cancelar</button>
              <button onClick={onFinishTrip} className="flex-1 bg-blue-800 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-900/20">Finalizar</button>
           </div>
        </div>
      )}

      {appState === AppState.RATING && (
        <div className="text-center py-6 animate-in zoom-in">
          <h2 className="text-3xl font-black mb-2 dark:text-white leading-tight">Como foi sua viagem?</h2>
          <button onClick={() => onRatingSubmit?.(rating, '')} className="w-full bg-slate-950 dark:bg-blue-800 text-white py-5 rounded-[28px] font-black text-lg shadow-xl active:scale-95 transition-all mt-10">Enviar Avaliação</button>
        </div>
      )}
    </div>
  );
};

export default BottomSheet;
