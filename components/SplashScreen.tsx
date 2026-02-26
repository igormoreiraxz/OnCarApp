
import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [isExiting, setIsExiting] = useState(false);
  const [showLogo, setShowLogo] = useState(false);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    const logoTimer = setTimeout(() => setShowLogo(true), 500);
    const textTimer = setTimeout(() => setShowText(true), 1500);
    
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onFinish, 1100);
    }, 4500);

    return () => {
      clearTimeout(logoTimer);
      clearTimeout(textTimer);
      clearTimeout(exitTimer);
    };
  }, [onFinish]);

  return (
    <div className={`fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-slate-950 transition-all duration-1000 ease-in-out ${isExiting ? 'opacity-0 scale-125 pointer-events-none' : 'opacity-100'}`}>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-900/5 blur-[160px] rounded-full animate-pulse-extra-slow"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-900/10 blur-[130px] rounded-full animate-pulse-slow"></div>
      
      <div className="relative flex flex-col items-center">
        <div className={`relative inline-flex items-center justify-center w-36 h-36 bg-gradient-to-tr from-blue-950 to-blue-800 rounded-[44px] shadow-[0_0_120px_rgba(30,58,138,0.35)] mb-12 transition-all duration-[1200ms] cubic-bezier(0.16, 1, 0.3, 1) transform ${showLogo ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-45 opacity-0'}`}>
          <div className="absolute inset-0 bg-white/5 rounded-[44px] backdrop-blur-md border border-white/10"></div>
          <i className="fas fa-bolt text-7xl text-white z-10 animate-logo-float"></i>
          <div className="absolute -bottom-8 w-20 h-4 bg-blue-900/20 blur-xl rounded-full"></div>
        </div>

        <div className="relative">
          <div className="overflow-hidden h-20 flex items-center">
            <h1 className={`text-6xl font-black text-white transition-all duration-[1500ms] cubic-bezier(0.23, 1, 0.32, 1) transform ${showText ? 'translate-y-0 opacity-100 tracking-[0.3em]' : 'translate-y-full opacity-0 tracking-[0.1em]'}`}>
              ONCAR
            </h1>
          </div>
        </div>
        
        <div className={`mt-14 flex flex-col items-center transition-opacity duration-1000 ${showText ? 'opacity-100' : 'opacity-0'}`}>
          <div className="w-56 h-1.5 bg-slate-900/50 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-gradient-to-r from-blue-900 via-indigo-800 to-blue-700 rounded-full animate-progress-glow"></div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-extra-slow {
          0%, 100% { opacity: 0.05; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.15; transform: translate(-50%, -50%) scale(1.2); }
        }
        @keyframes progress-glow {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-progress-glow {
          width: 60%;
          animation: progress-glow 2s infinite;
        }
        .animate-logo-float { animation: logo-float 4s infinite; }
        @keyframes logo-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
