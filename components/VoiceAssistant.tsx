
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { voiceTools, encode, decode, decodeAudioData } from '../geminiService';
// Fix: Import UserRole to use in props
import { UserRole } from '../types';

interface VoiceAssistantProps {
  onAction: (action: string, args?: any) => void;
  // Fix: Use the standard UserRole type to ensure compatibility
  userRole: UserRole;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onAction, userRole }) => {
  const [isActive, setIsActive] = useState(false);
  const sessionRef = useRef<any>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  const stopAssistant = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsActive(false);
    nextStartTimeRef.current = 0;
  };

  const toggleAssistant = async () => {
    if (isActive) {
      stopAssistant();
      return;
    }

    try {
      setIsActive(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            console.log("OnCar Assistant: Session Opened");
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              const input = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(input.length);
              for (let i = 0; i < input.length; i++) {
                int16[i] = input[i] * 32768;
              }
              
              sessionPromise.then(session => {
                if (session && sessionRef.current) {
                  session.sendRealtimeInput({
                    media: { 
                      data: encode(new Uint8Array(int16.buffer)), 
                      mimeType: 'audio/pcm;rate=16000' 
                    }
                  });
                }
              }).catch(() => {});
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg) => {
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputAudioCtxRef.current) {
              const data = decode(audioData);
              const buffer = await decodeAudioData(data, outputAudioCtxRef.current, 24000, 1);
              const source = outputAudioCtxRef.current.createBufferSource();
              source.buffer = buffer;
              source.connect(outputAudioCtxRef.current.destination);
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioCtxRef.current.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
            }

            if (msg.toolCall) {
              msg.toolCall.functionCalls.forEach(fc => {
                onAction(fc.name, fc.args);
                sessionPromise.then(session => {
                  session.sendToolResponse({
                    functionResponses: { id: fc.id, name: fc.name, response: { result: "ok" } }
                  });
                });
              });
            }
          },
          onclose: () => stopAssistant(),
          onerror: (e) => {
            console.error("OnCar Assistant Error:", e);
            stopAssistant();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{ functionDeclarations: voiceTools }],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: `Você é o assistente de voz oficial do OnCar. 
          Ajude o ${userRole === 'driver' ? 'motorista' : 'passageiro'} a usar o app. 
          Você pode solicitar corridas, cancelar viagens ou enviar mensagens. 
          Seja extremamente educado, rápido e direto nas respostas. 
          Se o usuário pedir algo fora do contexto de mobilidade, lembre-o gentilmente que você está aqui para ajudar com a viagem.`
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Failed to start OnCar Assistant:", err);
      stopAssistant();
    }
  };

  useEffect(() => {
    return () => stopAssistant();
  }, []);

  return (
    <>
      <button 
        onClick={toggleAssistant}
        aria-label="Ativar Assistente de Voz"
        className={`fixed bottom-40 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl z-[100] transition-all duration-500 active:scale-90 ${isActive ? 'bg-red-600 scale-110' : 'bg-blue-900 hover:bg-blue-800'}`}
      >
        <i className={`fas ${isActive ? 'fa-stop' : 'fa-microphone'} text-white text-xl`}></i>
        {isActive && <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping"></div>}
      </button>

      {isActive && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-[90] flex flex-col items-center justify-center animate-in fade-in duration-500">
          <div className="flex items-center gap-6 mb-16">
            {[...Array(7)].map((_, i) => (
              <div 
                key={i} 
                className="w-2 bg-blue-500 rounded-full animate-wave shadow-[0_0_20px_rgba(59,130,246,0.5)]"
                style={{ 
                  animationDelay: `${i * 0.1}s`,
                  height: '2rem' 
                }}
              ></div>
            ))}
          </div>
          <div className="text-center">
            <h3 className="text-white text-2xl font-black uppercase tracking-[0.3em] mb-4">OnCar Assistant</h3>
            <p className="text-blue-400 font-bold text-xs uppercase animate-pulse tracking-widest">Sincronizado & Ouvindo</p>
          </div>
          <button 
            onClick={toggleAssistant} 
            className="mt-24 text-white/40 hover:text-white transition-colors uppercase text-[10px] font-black tracking-[0.4em] border border-white/10 px-6 py-3 rounded-full"
          >
            Encerrar Sessão
          </button>
        </div>
      )}

      <style>{`
        @keyframes wave {
          0%, 100% { height: 2rem; transform: scaleY(1); opacity: 0.5; }
          50% { height: 5rem; transform: scaleY(1.2); opacity: 1; }
        }
        .animate-wave { animation: wave 1.2s ease-in-out infinite; }
      `}</style>
    </>
  );
};

export default VoiceAssistant;