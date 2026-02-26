
import React, { useState, useEffect } from 'react';
import { PaymentMethod } from '../types';

interface PaymentOverlayProps {
  method: PaymentMethod;
  price: number;
  onSuccess: () => void;
  onCancel: () => void;
}

const PaymentOverlay: React.FC<PaymentOverlayProps> = ({ method, price, onSuccess, onCancel }) => {
  const [status, setStatus] = useState<'processing' | 'pix_code' | 'success'>('processing');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (status === 'processing') {
      const interval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(interval);
            if (method.type === 'pix') setStatus('pix_code');
            else setStatus('success');
            return 100;
          }
          return p + 2;
        });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [status, method.type]);

  useEffect(() => {
    if (status === 'success') {
      const timeout = setTimeout(onSuccess, 1500);
      return () => clearTimeout(timeout);
    }
  }, [status, onSuccess]);

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[40px] p-10 shadow-2xl flex flex-col items-center animate-in zoom-in duration-500">
        
        {status === 'processing' && (
          <div className="text-center w-full">
            <div className="w-20 h-20 border-4 border-blue-100 dark:border-slate-800 border-t-blue-600 rounded-full animate-spin mx-auto mb-8"></div>
            <h2 className="text-2xl font-black mb-2 text-slate-900 dark:text-white uppercase tracking-tight">Processando</h2>
            <p className="text-slate-400 font-medium mb-8">Validando sua forma de pagamento...</p>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}

        {status === 'pix_code' && (
          <div className="text-center w-full animate-in slide-in-from-bottom">
            <div className="bg-slate-100 p-6 rounded-3xl mb-8 flex items-center justify-center shadow-inner">
               <i className="fas fa-qrcode text-7xl text-slate-900"></i>
            </div>
            <h2 className="text-2xl font-black mb-2 text-slate-900 dark:text-white">Pagamento PIX</h2>
            <p className="text-slate-500 text-sm mb-8 font-medium">Copie o código abaixo ou escaneie o QR Code para pagar <span className="text-blue-600 font-bold">R$ {price.toFixed(2)}</span></p>
            
            <button 
              onClick={() => setStatus('success')}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest mb-3"
            >
              Copiar Código PIX
            </button>
            <button 
              onClick={onCancel}
              className="w-full bg-slate-100 dark:bg-slate-800 text-slate-500 py-4 rounded-2xl font-bold text-xs uppercase"
            >
              Cancelar
            </button>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center animate-in zoom-in">
            <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center text-white text-5xl mb-8 mx-auto shadow-lg shadow-emerald-500/20">
              <i className="fas fa-check"></i>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Pago com sucesso!</h2>
            <p className="text-emerald-500 font-bold uppercase text-[10px] tracking-widest">Iniciando busca por motorista</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default PaymentOverlay;
