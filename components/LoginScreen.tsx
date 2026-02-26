
import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { supabase } from '../supabaseClient';
import TermsOfUse from './TermsOfUse';

const ADMIN_EMAIL = 'igormoreira1906@gmail.com';
const ADMIN_PASS = '81192522';

interface LoginScreenProps {
  onLogin: (role: UserRole) => void;
  onDemoLogin?: (role: UserRole) => void;
  isOffline?: boolean;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onDemoLogin, isOffline = false }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('passenger');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  // Estado para o acesso secreto
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);

  // Auto-desbloqueia admin se o e-mail for o mestre
  useEffect(() => {
    if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setAdminUnlocked(true);
      setSelectedRole('admin');
    }
  }, [email]);

  const handleLogoClick = () => {
    const newCount = logoTaps + 1;
    setLogoTaps(newCount);
    if (newCount >= 5) {
      setAdminUnlocked(true);
    }
    setTimeout(() => setLogoTaps(0), 3000);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const isMaster = email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

    try {
      if (!supabase.auth) throw new Error("Servidor de autenticação offline. Tente o Modo Demo.");

      if (isRegistering) {
        if (!name.trim() && !isMaster) throw new Error("Por favor, informe seu nome completo.");
        if (!acceptedTerms && !isMaster) throw new Error("Você precisa aceitar os Termos de Uso e Política de Privacidade.");
        
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: isMaster ? 'Igor Moreira (Master Admin)' : name,
              role: isMaster ? 'admin' : selectedRole,
              needs_kyc: selectedRole === 'driver' && !isMaster,
              is_verified: isMaster || selectedRole === 'passenger'
            }
          }
        });
        if (signUpError) throw signUpError;
        alert("Cadastro realizado com sucesso!");
        setIsRegistering(false);
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (signInError) {
          if (isMaster && password === ADMIN_PASS && signInError.message.includes("Invalid login credentials")) {
             const { error: provisionError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                  data: {
                    full_name: 'Igor Moreira (Master Admin)',
                    role: 'admin',
                    needs_kyc: false,
                    is_verified: true
                  }
                }
             });
             if (provisionError) throw provisionError;
             const { error: retryError } = await supabase.auth.signInWithPassword({ email, password });
             if (retryError) throw retryError;
          } else {
            throw signInError;
          }
        } else if (data.user) {
          if (data.user.user_metadata.role === 'driver') {
             await supabase.auth.updateUser({ data: { needs_kyc: false } });
          }
        }
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      if (err.message === 'Failed to fetch') {
        setError("Não foi possível conectar ao servidor. Verifique sua internet ou use o Modo Demo.");
      } else {
        setError(err.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : err.message || "Ocorreu um erro inesperado.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (showTerms) {
    return <TermsOfUse standalone onBack={() => { setShowTerms(false); setAcceptedTerms(true); }} />;
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950 overflow-y-auto">
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-900/20 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="relative z-10 flex-grow flex flex-col items-center justify-center p-6 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <button 
              type="button"
              onClick={handleLogoClick}
              className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-tr from-blue-900 to-indigo-900 rounded-[24px] shadow-2xl mb-4 rotate-3 active:scale-95 transition-transform"
            >
              <i className="fas fa-bolt text-4xl text-white"></i>
            </button>
            <h1 className="text-4xl font-black text-white tracking-tight">OnCar</h1>
            <p className="text-slate-500 font-medium mt-2">Mobilidade urbana inteligente</p>
          </div>

          <div className="flex bg-slate-900/50 backdrop-blur-md p-1.5 rounded-2xl mb-8 border border-slate-800">
            <button 
              type="button"
              onClick={() => setSelectedRole('passenger')} 
              className={`flex-1 py-3 rounded-xl font-bold transition-all ${selectedRole === 'passenger' ? 'bg-blue-800 text-white shadow-lg' : 'text-slate-500'}`}
            >
              Passageiro
            </button>
            <button 
              type="button"
              onClick={() => setSelectedRole('driver')} 
              className={`flex-1 py-3 rounded-xl font-bold transition-all ${selectedRole === 'driver' ? 'bg-blue-800 text-white shadow-lg' : 'text-slate-500'}`}
            >
              Motorista
            </button>
            
            {adminUnlocked && (
              <button 
                type="button"
                onClick={() => setSelectedRole('admin')} 
                className={`flex-1 py-3 rounded-xl font-bold transition-all animate-in zoom-in duration-300 ${selectedRole === 'admin' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}
              >
                Staff
              </button>
            )}
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex flex-col gap-3 animate-in fade-in zoom-in">
              <div className="flex items-center gap-3">
                <i className="fas fa-circle-exclamation text-red-500"></i>
                <p className="text-red-500 text-xs font-bold leading-tight">{error}</p>
              </div>
              {(error.includes("conectar") || isOffline) && (
                <button 
                  onClick={() => onDemoLogin?.(selectedRole)}
                  className="bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase py-2 rounded-lg transition-all"
                >
                  Acessar em Modo Demo
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {isRegistering && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <input 
                  type="text" 
                  required 
                  placeholder="Nome Completo" 
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl h-14 px-5 text-white focus:ring-2 focus:ring-blue-800 outline-none placeholder:text-slate-600" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                />
              </div>
            )}
            <input 
              type="email" 
              required 
              placeholder="Email" 
              className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl h-14 px-5 text-white focus:ring-2 focus:ring-blue-800 outline-none placeholder:text-slate-600" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
            />
            <input 
              type="password" 
              required 
              placeholder="Senha" 
              className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl h-14 px-5 text-white focus:ring-2 focus:ring-blue-800 outline-none placeholder:text-slate-600" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />

            {isRegistering && (
              <div className="flex items-start gap-3 py-2 animate-in fade-in">
                <button 
                  type="button"
                  onClick={() => setAcceptedTerms(!acceptedTerms)}
                  className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${acceptedTerms ? 'bg-blue-600 border-blue-600' : 'bg-slate-900 border-slate-700'}`}
                >
                  {acceptedTerms && <i className="fas fa-check text-[10px] text-white"></i>}
                </button>
                <p className="text-[11px] text-slate-500 leading-tight">
                  Eu aceito os <button type="button" onClick={() => setShowTerms(true)} className="text-blue-500 font-bold hover:underline">Termos de Uso</button> e a <button type="button" onClick={() => setShowTerms(true)} className="text-blue-500 font-bold hover:underline">Política de Privacidade</button>.
                </p>
              </div>
            )}
            
            <button 
              type="submit" 
              disabled={loading}
              className={`w-full h-16 rounded-2xl font-black text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl flex items-center justify-center ${
                selectedRole === 'admin' ? 'bg-indigo-600 text-white shadow-indigo-900/20' : 'bg-blue-800 text-white shadow-blue-900/20'
              }`}
            >
              {loading ? (
                <i className="fas fa-circle-notch animate-spin text-2xl"></i>
              ) : (
                isRegistering ? 'Criar Conta' : 'Entrar'
              )}
            </button>
          </form>

          <div className="mt-8 text-center flex flex-col gap-4">
            <button 
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError(null);
              }} 
              className="text-slate-400 font-medium hover:text-blue-400 transition-colors"
            >
              {isRegistering ? "Já possui uma conta? Entrar" : "Novo por aqui? Cadastre-se"}
            </button>
            
            {!loading && (
              <button 
                type="button"
                onClick={() => onDemoLogin?.(selectedRole)}
                className="text-blue-500/60 font-black text-[10px] uppercase tracking-widest hover:text-blue-500 transition-colors"
              >
                Acessar modo de demonstração
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
