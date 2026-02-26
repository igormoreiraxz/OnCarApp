
import React from 'react';
import { SubScreenType, UserRole } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (type: SubScreenType) => void;
  userName?: string;
  userRole?: UserRole;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, onNavigate, userName, userRole }) => {
  const menuItems = [
    { icon: 'fa-history', label: 'Suas viagens', type: 'viagens' as SubScreenType },
    { icon: 'fa-wallet', label: 'Pagamentos', type: 'pagamentos' as SubScreenType },
    { icon: 'fa-gift', label: 'Promoções', type: 'promocoes' as SubScreenType, badge: 'Novo' },
    { icon: 'fa-shield-halved', label: 'Segurança', type: 'seguranca' as SubScreenType },
    { icon: 'fa-cog', label: 'Configurações', type: 'configuracoes' as SubScreenType },
    { icon: 'fa-circle-question', label: 'Ajuda', type: 'ajuda' as SubScreenType }
  ].filter(item => {
    if (userRole === 'driver' && item.type === 'pagamentos') return false;
    return true;
  });

  return (
    <>
      <div 
        className={`fixed inset-0 bg-slate-950/40 z-[70] transition-opacity duration-500 backdrop-blur-[2px] ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div 
        className={`fixed top-0 left-0 h-full w-[300px] bg-white dark:bg-slate-900 z-[80] transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) border-r border-slate-100 dark:border-slate-800 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="p-8 h-full flex flex-col">
          <div className="mb-10 flex items-center gap-4">
            <div className="relative">
              <img 
                src={`https://ui-avatars.com/api/?name=${userName || 'U'}&background=2563eb&color=fff&bold=true&size=128`} 
                alt="User" 
                className="w-14 h-14 rounded-[20px] object-cover ring-4 ring-slate-50 dark:ring-slate-800 shadow-sm"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-green-500 border-[3px] border-white dark:border-slate-900 rounded-full shadow-sm"></div>
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-xl text-slate-900 dark:text-white truncate leading-tight">Olá, {userName?.split(' ')[0] || 'Usuário'}</h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.1em] flex items-center gap-1.5 mt-0.5">
                <i className="fas fa-star text-yellow-400"></i> {userRole === 'admin' ? 'STAFF' : '4.98 • VIP'}
              </p>
            </div>
          </div>

          <nav className="flex-grow space-y-1">
            {userRole === 'admin' && (
              <button 
                onClick={() => onNavigate('admin_panel')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-blue-600 text-white mb-6 shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
              >
                <div className="flex items-center gap-4">
                  <i className="fas fa-chart-pie text-lg"></i>
                  <span className="font-bold text-sm">Painel Admin</span>
                </div>
                <i className="fas fa-chevron-right text-[10px] opacity-50"></i>
              </button>
            )}

            {menuItems.map((item) => (
              <button 
                key={item.label}
                onClick={() => onNavigate(item.type)}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all group active:scale-[0.98]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 flex items-center justify-center text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    <i className={`fas ${item.icon} text-lg`}></i>
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-8">
            <button 
              onClick={() => onNavigate(null)}
              className="w-full flex items-center gap-4 text-slate-400 hover:text-red-500 transition-colors p-3 font-bold text-[10px] uppercase tracking-[0.2em]"
            >
              <i className="fas fa-power-off"></i>
              <span>Sair do OnCar</span>
            </button>
            <p className="text-[9px] text-slate-300 dark:text-slate-700 mt-6 text-center font-bold tracking-[0.3em] uppercase">V2.5.4</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
