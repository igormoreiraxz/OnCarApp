
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Trip } from '../types';

interface AdminDashboardProps {
  onBack: () => void;
  isMainView?: boolean;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBack, isMainView = false }) => {
  const [stats, setStats] = useState({
    totalTrips: 0,
    revenue: 0,
    activeDrivers: 0,
    openTickets: 0,
    completedTrips: 0
  });
  const [allTrips, setAllTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'overview' | 'trips'>('overview');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Busca todas as viagens para métricas reais
      const { data: trips, error } = await supabase
        .from('trips')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      if (trips) {
        setAllTrips(trips);
        const revenue = trips.reduce((acc, curr) => acc + (curr.price || 0), 0);
        const completed = trips.filter(t => t.status === 'completed').length;
        const pending = trips.filter(t => t.status === 'pending').length;

        setStats({
          totalTrips: trips.length,
          revenue,
          activeDrivers: 12, // Simulado
          openTickets: pending,
          completedTrips: completed
        });
      }
    } catch (e) {
      console.error("Erro ao carregar dados admin:", e);
    } finally {
      setLoading(false);
    }
  };

  const cancelTrip = async (id: string) => {
    if (!confirm("Deseja realmente cancelar esta viagem administrativamente?")) return;
    try {
      await supabase.from('trips').update({ status: 'cancelled' }).eq('id', id);
      fetchAdminData();
    } catch (e) { alert("Erro ao cancelar viagem."); }
  };

  return (
    <div className={`flex flex-col h-full animate-in fade-in duration-500 pb-20 ${isMainView ? 'max-w-4xl mx-auto' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 sticky top-0 bg-white dark:bg-slate-900 pt-2 pb-4 z-10 rounded-b-2xl">
        <div className="flex items-center gap-4">
          {!isMainView && (
            <button onClick={onBack} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <i className="fas fa-arrow-left"></i>
            </button>
          )}
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Admin Hub</h2>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Acesso Total • OnCar</p>
          </div>
        </div>
        <button 
          onClick={fetchAdminData} 
          disabled={loading}
          className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center shadow-sm active:scale-90 transition-all"
        >
          <i className={`fas fa-sync-alt ${loading ? 'animate-spin' : ''}`}></i>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl mb-8 border border-slate-200 dark:border-slate-700">
        <button 
          onClick={() => setView('overview')}
          className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${view === 'overview' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-md' : 'text-slate-400'}`}
        >
          Visão Geral
        </button>
        <button 
          onClick={() => setView('trips')}
          className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${view === 'trips' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-md' : 'text-slate-400'}`}
        >
          Todas Viagens
        </button>
      </div>

      {view === 'overview' ? (
        <div className="space-y-8">
          {/* Main Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-6 rounded-[32px] text-white shadow-xl shadow-blue-500/20">
              <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1">Faturamento Bruto</p>
              <h3 className="text-2xl font-black">R$ {stats.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold bg-white/10 w-fit px-2 py-1 rounded-lg">
                <i className="fas fa-arrow-trend-up"></i> +12.4%
              </div>
            </div>
            <div className="bg-slate-900 dark:bg-white p-6 rounded-[32px] text-white dark:text-slate-900 shadow-xl">
              <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1">Volume de Viagens</p>
              <h3 className="text-2xl font-black">{stats.totalTrips}</h3>
              <p className="text-[10px] opacity-60 mt-1 font-bold">Últimos 30 dias</p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
             <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 text-center shadow-sm">
                <p className="text-xl font-black text-blue-600">{stats.activeDrivers}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Frota Online</p>
             </div>
             <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 text-center shadow-sm">
                <p className="text-xl font-black text-emerald-500">{stats.completedTrips}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Concluídas</p>
             </div>
             <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 text-center shadow-sm">
                <p className="text-xl font-black text-orange-500">{stats.openTickets}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Pendentes</p>
             </div>
          </div>

          {/* AI Insights */}
          <div className="bg-blue-600/5 dark:bg-blue-400/5 p-8 rounded-[40px] border border-blue-100 dark:border-blue-900/30 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-700">
               <i className="fas fa-microchip text-8xl"></i>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xs">
                <i className="fas fa-wand-magic-sparkles"></i>
              </div>
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Resumo OnCar AI</p>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              O ecossistema está estável. <span className="text-blue-600 dark:text-blue-400 font-bold">Pico de demanda detectado</span> na Zona Sul. 
              Sugerimos incentivos para motoristas na região nos próximos 45 minutos. 
              Nenhum ticket de suporte escalado nas últimas 3 horas.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4 animate-in slide-in-from-right-4 duration-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Log Global de Operações</p>
          {allTrips.length > 0 ? (
            <div className="space-y-3">
              {allTrips.map(trip => (
                <div key={trip.id} className="bg-white dark:bg-slate-800 p-5 rounded-[28px] border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-blue-600">
                        <i className="fas fa-hashtag text-xs"></i>
                      </div>
                      <div>
                        {/* Fix: Access passenger_name which exists on flat Trip objects from Supabase */}
                        <p className="text-xs font-black dark:text-white uppercase truncate max-w-[140px]">{trip.passenger_name || trip.passengerName || 'Usuário'}</p>
                        <p className="text-[9px] text-slate-400 font-bold">{new Date(trip.created_at!).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-lg ${
                        trip.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 
                        trip.status === 'cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                      }`}>
                        {trip.status}
                      </span>
                      <p className="text-sm font-black mt-1 dark:text-white">R$ {trip.price?.toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 border-t border-slate-50 dark:border-slate-700 pt-4 mb-4">
                    <div className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                       {/* Fix: Access origin_address which exists on flat Trip objects from Supabase */}
                       <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">{trip.origin_address || trip.origin?.address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                       {/* Fix: Access dest_address which exists on flat Trip objects from Supabase */}
                       <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">{trip.dest_address || trip.destination?.address}</p>
                    </div>
                  </div>

                  {trip.status !== 'completed' && trip.status !== 'cancelled' && (
                    <button 
                      onClick={() => cancelTrip(trip.id!)}
                      className="w-full py-2.5 rounded-xl border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                    >
                      Forçar Cancelamento
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center opacity-30">
               <i className="fas fa-database text-5xl mb-4"></i>
               <p className="font-bold">Nenhum dado encontrado no servidor.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;