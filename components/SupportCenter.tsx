
import React, { useState, useEffect } from 'react';
// Fix: Import UserRole to use in props
import { Trip, SupportTicket, UserRole } from '../types';
import { analyzeSupportDispute } from '../geminiService';
import { supabase } from '../supabaseClient';

interface SupportCenterProps {
  onBack: () => void;
  // Fix: Use UserRole to maintain consistency with other components
  userRole: UserRole;
}

const SupportCenter: React.FC<SupportCenterProps> = ({ onBack, userRole }) => {
  const [step, setStep] = useState<'list' | 'select_trip' | 'form' | 'processing' | 'result'>('list');
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    fetchTrips();
    // Simulando carregamento de tickets do "DB"
    setTickets([
      { id: '1', subject: 'Objeto Esquecido', description: 'Esqueci um guarda-chuva no banco de trás.', status: 'resolved', createdAt: new Date(Date.now() - 86400000), aiResolution: 'O motorista confirmou o item e ele está disponível na central do bairro.' }
    ]);
  }, []);

  const fetchTrips = async () => {
    try {
      const { data } = await supabase.from('trips').select('*').order('created_at', { ascending: false }).limit(5);
      if (data) setTrips(data);
    } catch (e) { console.error(e); }
  };

  const handleSubmitDispute = async () => {
    setStep('processing');
    const result = await analyzeSupportDispute(subject, description, selectedTrip);
    setAnalysisResult(result);
    
    // Adicionar aos tickets locais (simulando persistência)
    const newTicket: SupportTicket = {
      id: Math.random().toString(36).substr(2, 9),
      tripId: selectedTrip?.id,
      subject,
      description,
      status: result.action === 'refund' ? 'resolved' : 'pending',
      createdAt: new Date(),
      aiResolution: result.resolution
    };
    setTickets([newTicket, ...tickets]);
    
    setStep('result');
  };

  const disputeReasons = [
    "Objeto esquecido no veículo",
    "Cobrança indevida ou duplicada",
    "Comportamento do motorista/passageiro",
    "Acidente ou incidente de segurança",
    "O veículo não era o mesmo do app",
    "Outro motivo"
  ];

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      {step === 'list' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={onBack} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <i className="fas fa-arrow-left"></i>
            </button>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Centro de Suporte</h2>
          </div>

          <button 
            onClick={() => setStep('select_trip')}
            className="w-full bg-blue-600 p-6 rounded-[32px] text-white flex items-center justify-between shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-xl">
                <i className="fas fa-plus"></i>
              </div>
              <div className="text-left">
                <p className="font-black text-lg">Nova Solicitação</p>
                <p className="text-xs text-blue-100 opacity-80">Relatar problema em viagem</p>
              </div>
            </div>
            <i className="fas fa-chevron-right opacity-50"></i>
          </button>

          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Suas Disputas Recentes</p>
            {tickets.length > 0 ? tickets.map(ticket => (
              <div key={ticket.id} className="bg-white dark:bg-slate-800 p-5 rounded-[24px] border border-slate-100 dark:border-slate-700 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100">{ticket.subject}</h4>
                  <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-full ${
                    ticket.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-500'
                  }`}>
                    {ticket.status === 'resolved' ? 'Resolvido' : 'Em Análise'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{ticket.description}</p>
                <div className="text-[9px] text-slate-400 font-medium">Ticket: #{ticket.id.toUpperCase()} • {ticket.createdAt.toLocaleDateString()}</div>
              </div>
            )) : (
              <div className="py-12 text-center opacity-30">
                <i className="fas fa-inbox text-4xl mb-4"></i>
                <p className="font-bold">Nenhum chamado aberto</p>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 'select_trip' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => setStep('list')} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <i className="fas fa-arrow-left"></i>
            </button>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Selecione a Viagem</h2>
          </div>
          <div className="space-y-3">
            {trips.map(trip => (
              <button 
                key={trip.id} 
                onClick={() => { setSelectedTrip(trip); setStep('form'); }}
                className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-3xl flex items-center justify-between border border-slate-100 dark:border-slate-700 hover:border-blue-500 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 text-blue-600 rounded-xl flex items-center justify-center">
                    <i className="fas fa-car"></i>
                  </div>
                  <div>
                    {/* Fix: Access dest_address which exists on flat Trip objects from Supabase */}
                    <p className="font-bold text-slate-800 dark:text-slate-200 text-sm line-clamp-1">{trip.dest_address || trip.destination?.address}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(trip.created_at!).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="font-black text-blue-600">R$ {trip.price.toFixed(2)}</div>
              </button>
            ))}
            <button 
              onClick={() => { setSelectedTrip(null); setStep('form'); }}
              className="w-full py-4 text-slate-400 font-bold text-xs uppercase tracking-widest"
            >
              Meu problema não é com uma viagem
            </button>
          </div>
        </div>
      )}

      {step === 'form' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => setStep('select_trip')} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <i className="fas fa-arrow-left"></i>
            </button>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Detalhes do Ocorrido</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 mb-2 block">Assunto</label>
              <select 
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 h-14 rounded-2xl px-5 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecione o motivo...</option>
                {disputeReasons.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 mb-2 block">O que aconteceu?</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva detalhadamente o ocorrido para que nossa IA possa analisar..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 h-40 rounded-3xl p-5 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 resize-none font-medium text-sm"
              />
            </div>

            <button 
              disabled={!subject || !description}
              onClick={handleSubmitDispute}
              className="w-full bg-blue-800 text-white h-16 rounded-[28px] font-black text-lg shadow-xl shadow-blue-900/20 disabled:opacity-50 transition-all active:scale-95"
            >
              Enviar Solicitação
            </button>
          </div>
        </div>
      )}

      {step === 'processing' && (
        <div className="flex-grow flex flex-col items-center justify-center text-center py-20 animate-in zoom-in">
          <div className="relative w-28 h-28 mb-10">
            <div className="absolute inset-0 border-4 border-blue-900/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
            <i className="fas fa-scale-balanced text-4xl text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></i>
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Analisando Disputa</h2>
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.3em] animate-pulse">OnCar AI Meditator está processando...</p>
        </div>
      )}

      {step === 'result' && analysisResult && (
        <div className="flex-grow flex flex-col items-center justify-center text-center animate-in fade-in">
          <div className={`w-20 h-20 rounded-[28px] flex items-center justify-center mb-8 shadow-xl ${
            analysisResult.action === 'refund' ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white'
          }`}>
            <i className={`fas ${analysisResult.action === 'refund' ? 'fa-wallet' : 'fa-headset'} text-3xl`}></i>
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 leading-tight">
            {analysisResult.action === 'refund' ? 'Reembolso Aprovado!' : 'Solicitação Recebida'}
          </h2>
          
          <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-[32px] border border-slate-100 dark:border-slate-700 mb-10 max-w-sm">
            <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{analysisResult.resolution}</p>
          </div>

          <button 
            onClick={() => setStep('list')}
            className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white h-16 rounded-[28px] font-black text-lg shadow-xl active:scale-95 transition-all"
          >
            Entendido
          </button>
        </div>
      )}
    </div>
  );
};

export default SupportCenter;