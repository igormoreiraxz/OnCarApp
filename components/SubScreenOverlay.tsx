
import React, { useEffect, useState } from 'react';
import { SubScreenType } from '../types';
import { getSafetyTips } from '../geminiService';
import { supabase } from '../supabaseClient';
import SupportCenter from './SupportCenter';
import TermsOfUse from './TermsOfUse';
import AdminDashboard from './AdminDashboard';

interface SubScreenOverlayProps {
  type: SubScreenType;
  onClose: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  userRole: 'passenger' | 'driver' | 'admin' | null;
}

const SubScreenOverlay: React.FC<SubScreenOverlayProps> = ({ type, onClose, isDarkMode, onToggleDarkMode, userRole }) => {
  const [safetyTips, setSafetyTips] = useState<string>('');
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [showSupportCenter, setShowSupportCenter] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    if (!type) {
      setShowSupportCenter(false);
      setShowTerms(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        if (type === 'seguranca') {
          const tips = await getSafetyTips();
          setSafetyTips(tips || '');
        }

        if (type === 'viagens') {
          const { data, error } = await supabase
            .from('trips')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(10);
          
          if (error) throw error;
          if (data) setTrips(data);
        }
      } catch (err) {
        console.warn("SubScreen data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [type]);

  if (!type) return null;

  const renderContent = () => {
    if (type === 'admin_panel') return <AdminDashboard onBack={onClose} />;
    if (showSupportCenter) return <SupportCenter onBack={() => setShowSupportCenter(false)} userRole={userRole as any} />;
    if (showTerms) return <TermsOfUse onBack={() => setShowTerms(false)} />;

    const headingClass = "text-3xl font-black mb-8 text-slate-900 dark:text-white";
    
    switch (type) {
      case 'ajuda':
        const faqs = [
          { q: "Como cancelar uma viagem?", a: "Você pode cancelar uma viagem clicando no botão 'Cancelar' no rodapé da tela enquanto o motorista está a caminho. Note que após 5 minutos pode ser aplicada uma taxa de cancelamento." },
          { q: "Esqueci um objeto no carro, o que fazer?", a: "Acesse o 'Centro de Suporte' abaixo, selecione a viagem e relate o objeto esquecido. Nossa IA e equipe de suporte agirão imediatamente." },
          { q: "Como alterar a forma de pagamento?", a: "Durante a escolha da viagem, clique no método de pagamento atual para abrir a lista de cartões, PIX ou dinheiro disponíveis." }
        ];

        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className={headingClass}>Ajuda & FAQ</h2>
            
            <button 
              onClick={() => setShowSupportCenter(true)}
              className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-6 rounded-[32px] flex items-center justify-between shadow-xl active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 dark:bg-slate-200 rounded-2xl flex items-center justify-center text-xl">
                  <i className="fas fa-headset"></i>
                </div>
                <div className="text-left">
                  <p className="font-black text-lg">Suporte e Disputas</p>
                  <p className="text-xs opacity-60">Falar com IA e Mediadores</p>
                </div>
              </div>
              <i className="fas fa-chevron-right opacity-50"></i>
            </button>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: 'fa-user-gear', label: 'Conta' },
                { icon: 'fa-shield-check', label: 'Segurança' },
                { icon: 'fa-money-check-dollar', label: 'Preços' }
              ].map(cat => (
                <button key={cat.label} className="bg-slate-50 dark:bg-slate-800 p-4 rounded-3xl flex flex-col items-center gap-2 border border-slate-100 dark:border-slate-700 hover:border-blue-500 transition-all">
                  <i className={`fas ${cat.icon} text-blue-600 dark:text-blue-400 text-xl`}></i>
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{cat.label}</span>
                </button>
              ))}
            </div>

            <p className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Dúvidas Frequentes</p>
            
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-800 rounded-[24px] border border-slate-100 dark:border-slate-700 overflow-hidden">
                  <button 
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full p-5 flex items-center justify-between text-left group"
                  >
                    <span className="font-bold text-slate-800 dark:text-slate-200 pr-4">{faq.q}</span>
                    <i className={`fas fa-chevron-down text-slate-300 transition-transform duration-300 ${activeFaq === idx ? 'rotate-180 text-blue-500' : ''}`}></i>
                  </button>
                  {activeFaq === idx && (
                    <div className="p-5 pt-0 text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium animate-in slide-in-from-top-2">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      case 'pagamentos':
        return (
          <div className="space-y-6">
            <h2 className={headingClass}>Pagamentos</h2>
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[32px] text-white shadow-xl shadow-blue-500/20 mb-8 relative overflow-hidden">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-2">Saldo OnCar</p>
              <h3 className="text-4xl font-black">R$ 124,50</h3>
              <div className="mt-6 flex gap-3">
                <button className="bg-white text-blue-600 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider">Recarregar</button>
                <button className="bg-white/20 text-white px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider">Extrato</button>
              </div>
            </div>
            <p className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-1">Métodos Salvos</p>
            <div className="space-y-3">
              {[{ label: 'Cartão Master • 4242', icon: 'fa-credit-card' }, { label: 'PIX Favorito', icon: 'fa-qrcode' }].map((item) => (
                <div key={item.label} className="w-full bg-slate-50 dark:bg-slate-800 p-5 rounded-[24px] flex justify-between items-center border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-2xl flex items-center justify-center text-xl text-slate-500">
                      <i className={`fas ${item.icon}`}></i>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-100">{item.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'viagens':
        return (
          <div className="space-y-6">
            <h2 className={headingClass}>Minhas Viagens</h2>
            {loading ? <div className="py-20 text-center text-slate-400">Sincronizando...</div> : (
              <div className="space-y-4">
                {trips.map((trip) => (
                  <div key={trip.id} className="bg-slate-50 dark:bg-slate-800 p-5 rounded-[24px] flex justify-between items-center border border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600">
                        <i className="fas fa-car-side"></i>
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100 truncate max-w-[160px]">{trip.dest_address}</p>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase">
                          {new Date(trip.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right"><p className="font-black text-blue-600">R$ {trip.price.toFixed(2)}</p></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'seguranca':
        return (
          <div className="space-y-8">
            <h2 className={headingClass}>Segurança</h2>
            <div className="bg-gradient-to-br from-red-500 to-rose-700 text-white p-8 rounded-[32px] shadow-xl">
              <i className="fas fa-shield-heart text-5xl mb-6"></i>
              <h3 className="text-2xl font-bold mb-3">Sua vida em primeiro lugar</h3>
              <p className="text-red-100 font-medium">Central de emergência 24h disponível em todas as corridas.</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-8 rounded-[32px]">
                <h3 className="font-black text-xs flex items-center gap-3 mb-6 text-slate-900 dark:text-slate-100 uppercase tracking-[0.2em]">
                    <i className="fas fa-wand-magic-sparkles text-blue-500"></i> IA de Prevenção
                </h3>
                <div className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium whitespace-pre-line text-sm">{safetyTips}</div>
            </div>
          </div>
        );
      case 'configuracoes':
        return (
          <div className="space-y-8">
            <h2 className={headingClass}>Ajustes</h2>
            
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-[28px] flex items-center justify-between border border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${isDarkMode ? 'bg-indigo-900/30 text-indigo-400' : 'bg-orange-50 text-orange-500'}`}>
                    <i className={`fas ${isDarkMode ? 'fa-moon' : 'fa-sun'}`}></i>
                  </div>
                  <div><span className="font-bold text-lg text-slate-800 dark:text-slate-100 block">Modo Escuro</span></div>
                </div>
                <button onClick={onToggleDarkMode} className={`w-16 h-9 rounded-full relative transition-all duration-300 ${isDarkMode ? 'bg-blue-600' : 'bg-slate-300'}`}>
                  <div className={`absolute top-1.5 w-6 h-6 bg-white rounded-full shadow-lg transition-all ${isDarkMode ? 'left-8.5' : 'left-1.5'}`}></div>
                </button>
              </div>

              <button 
                onClick={() => setShowTerms(true)}
                className="w-full bg-slate-50 dark:bg-slate-800 p-6 rounded-[28px] flex items-center justify-between border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
              >
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-2xl flex items-center justify-center text-xl text-slate-500">
                    <i className="fas fa-file-contract"></i>
                  </div>
                  <div className="text-left">
                    <span className="font-bold text-lg text-slate-800 dark:text-slate-100 block">Termos e LGPD</span>
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Contratos e Privacidade</span>
                  </div>
                </div>
                <i className="fas fa-chevron-right text-slate-300"></i>
              </button>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className={`fixed inset-0 z-[80] flex items-end justify-center pointer-events-none sm:items-stretch sm:justify-end`}>
      <div className="absolute inset-0 bg-slate-950/70 pointer-events-auto sm:hidden animate-in fade-in duration-500" onClick={onClose} />
      <div className={`relative w-full max-w-lg h-[92vh] bg-white dark:bg-slate-900 rounded-t-[48px] shadow-[0_-25px_60px_rgba(0,0,0,0.4)] pointer-events-auto p-8 pt-5 overflow-y-auto sm:h-full sm:rounded-none border-l border-slate-100 dark:border-slate-800 transition-transform duration-500 ease-out animate-in slide-in-from-bottom sm:slide-in-from-right`}>
        <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto mb-10 sm:hidden"></div>
        <div className="flex justify-between items-center mb-10 sticky top-0 bg-white dark:bg-slate-900 z-10 pb-4">
          <button onClick={onClose} className="w-14 h-14 rounded-[22px] bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white shadow-sm">
            <i className="fas fa-xmark text-xl"></i>
          </button>
        </div>
        <div className="relative pb-24">{renderContent()}</div>
      </div>
    </div>
  );
};

export default SubScreenOverlay;
