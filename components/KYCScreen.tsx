
import React, { useState, useRef, useEffect } from 'react';
import { verifyIdentity } from '../geminiService';
// Fix: Import UserRole to use in props
import { UserRole } from '../types';

interface KYCScreenProps {
  onComplete: (data: { name: string }) => void;
  // Fix: Use UserRole to ensure compatibility with App.tsx state
  userRole: UserRole;
}

const KYCScreen: React.FC<KYCScreenProps> = ({ onComplete, userRole }) => {
  const [step, setStep] = useState<'intro' | 'doc_front' | 'doc_back' | 'selfie' | 'analyzing' | 'result'>('intro');
  const [images, setImages] = useState({ front: '', back: '', selfie: '' });
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: step === 'selfie' ? 'user' : 'environment' },
        audio: false 
      });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (err) {
      console.error("Erro ao acessar câmera:", err);
      alert("Acesso à câmera é necessário para verificação.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context?.drawImage(videoRef.current, 0, 0);
      const base64 = canvasRef.current.toDataURL('image/jpeg', 0.8).split(',')[1];
      
      if (step === 'doc_front') {
        setImages(prev => ({ ...prev, front: base64 }));
        setStep('doc_back');
      } else if (step === 'doc_back') {
        setImages(prev => ({ ...prev, back: base64 }));
        setStep('selfie');
      } else if (step === 'selfie') {
        setImages(prev => ({ ...prev, selfie: base64 }));
        setStep('analyzing');
        processVerification(images.front, images.back, base64);
      }
    }
  };

  const processVerification = async (front: string, back: string, selfie: string) => {
    stopCamera();
    setLoading(true);
    const result = await verifyIdentity(front, back, selfie);
    setAnalysisResult(result);
    setStep('result');
    setLoading(false);
  };

  useEffect(() => {
    if (['doc_front', 'doc_back', 'selfie'].includes(step)) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [step]);

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950 flex flex-col p-6 overflow-y-auto">
      <div className="w-full max-w-md mx-auto flex-grow flex flex-col">
        
        {step === 'intro' && (
          <div className="flex-grow flex flex-col justify-center text-center animate-in fade-in slide-in-from-bottom-8">
            <div className="w-20 h-20 bg-blue-800/20 rounded-[28px] flex items-center justify-center mx-auto mb-8 border border-blue-800/30">
              <i className="fas fa-shield-check text-4xl text-blue-500"></i>
            </div>
            <h1 className="text-3xl font-black text-white mb-4 tracking-tight">Segurança OnCar</h1>
            <p className="text-slate-400 font-medium mb-12">Para garantir uma comunidade segura, precisamos verificar sua identidade antes de prosseguir.</p>
            
            <div className="space-y-4 mb-12">
              <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-left">
                <i className="fas fa-id-card text-blue-500 text-xl w-8 text-center"></i>
                <div>
                  <p className="text-white font-bold text-sm">Documento com Foto</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">RG ou CNH Original</p>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-left">
                <i className="fas fa-camera text-blue-500 text-xl w-8 text-center"></i>
                <div>
                  <p className="text-white font-bold text-sm">Selfie para Prova de Vida</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Foto do seu rosto agora</p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setStep('doc_front')}
              className="w-full bg-blue-800 text-white h-16 rounded-2xl font-black text-lg shadow-xl shadow-blue-900/20 active:scale-95 transition-all"
            >
              Começar Verificação
            </button>
          </div>
        )}

        {['doc_front', 'doc_back', 'selfie'].includes(step) && (
          <div className="flex-grow flex flex-col pt-8 animate-in fade-in">
            <h2 className="text-2xl font-black text-white mb-2 text-center">
              {step === 'doc_front' && 'Frente do Documento'}
              {step === 'doc_back' && 'Verso do Documento'}
              {step === 'selfie' && 'Agora uma Selfie'}
            </h2>
            <p className="text-slate-500 text-sm text-center mb-8">
              {step === 'selfie' ? 'Olhe para a câmera e certifique-se de estar em um local iluminado.' : 'Posicione o documento dentro da moldura abaixo.'}
            </p>

            <div className="relative aspect-[3/4] sm:aspect-square bg-slate-900 rounded-[40px] overflow-hidden border-2 border-slate-800">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-[40px] border-slate-950/60 pointer-events-none">
                <div className={`w-full h-full border-2 ${step === 'selfie' ? 'rounded-full' : 'rounded-3xl'} border-blue-500/50 border-dashed animate-pulse`}></div>
              </div>
              <canvas ref={canvasRef} className="hidden" />
              
              {/* Scanline Effect */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500/50 blur-sm animate-scan"></div>
            </div>

            <div className="mt-12 flex justify-center">
              <button 
                onClick={captureImage}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-all border-8 border-slate-800"
              >
                <div className="w-10 h-10 bg-blue-800 rounded-full"></div>
              </button>
            </div>
          </div>
        )}

        {step === 'analyzing' && (
          <div className="flex-grow flex flex-col items-center justify-center text-center animate-in zoom-in">
            <div className="relative w-32 h-32 mb-10">
              <div className="absolute inset-0 border-4 border-blue-900/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
              <i className="fas fa-brain text-4xl text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse"></i>
            </div>
            <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Analisando Biometria</h2>
            <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.3em] animate-pulse">Sincronizando com OnCar AI...</p>
          </div>
        )}

        {step === 'result' && analysisResult && (
          <div className="flex-grow flex flex-col justify-center text-center animate-in fade-in">
            {analysisResult.approved ? (
              <>
                <div className="w-24 h-24 bg-emerald-500/20 rounded-[32px] flex items-center justify-center mx-auto mb-8 border border-emerald-500/30">
                  <i className="fas fa-check-circle text-5xl text-emerald-500"></i>
                </div>
                <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Verificação Concluída</h2>
                <p className="text-slate-400 font-medium mb-12">Seja bem-vindo(a), {analysisResult.extractedName || 'Usuário'}! Sua identidade foi validada com sucesso.</p>
                <button 
                  onClick={() => onComplete({ name: analysisResult.extractedName })}
                  className="w-full bg-emerald-600 text-white h-16 rounded-2xl font-black text-lg shadow-xl shadow-emerald-900/20 active:scale-95 transition-all"
                >
                  Ir para o Início
                </button>
              </>
            ) : (
              <>
                <div className="w-24 h-24 bg-red-500/20 rounded-[32px] flex items-center justify-center mx-auto mb-8 border border-red-500/30">
                  <i className="fas fa-triangle-exclamation text-5xl text-red-500"></i>
                </div>
                <h2 className="text-3xl font-black text-white mb-2 tracking-tight">Ops! Algo deu errado</h2>
                <p className="text-slate-400 font-medium mb-4">{analysisResult.reason || "Não foi possível validar seu documento."}</p>
                <p className="text-slate-500 text-xs mb-12 leading-relaxed">Certifique-se de que as fotos estão nítidas e o ambiente bem iluminado.</p>
                <button 
                  onClick={() => setStep('intro')}
                  className="w-full bg-blue-800 text-white h-16 rounded-2xl font-black text-lg active:scale-95 transition-all"
                >
                  Tentar Novamente
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          50% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 3s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default KYCScreen;