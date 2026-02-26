
import React from 'react';

interface TermsOfUseProps {
  onBack?: () => void;
  standalone?: boolean;
}

const TermsOfUse: React.FC<TermsOfUseProps> = ({ onBack, standalone = false }) => {
  return (
    <div className={`flex flex-col h-full animate-in fade-in duration-500 ${standalone ? 'bg-slate-950 p-6 pt-12 overflow-y-auto fixed inset-0 z-[1000]' : ''}`}>
      <div className="flex items-center gap-4 mb-8">
        {onBack && (
          <button onClick={onBack} className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 active:scale-90 transition-transform">
            <i className="fas fa-arrow-left"></i>
          </button>
        )}
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Termos e Privacidade</h2>
      </div>

      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 pb-20">
        <section>
          <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 uppercase tracking-wider text-[10px]">1. Introdução e LGPD</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Bem-vindo ao OnCar. Ao utilizar nossos serviços, você concorda com estes Termos de Uso. 
            Nossa política está em total conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018 - LGPD)</strong>, 
            garantindo a transparência no tratamento dos seus dados pessoais.
          </p>
        </section>

        <section className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[32px] border border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Dados que Coletamos</h3>
          <ul className="space-y-3">
            <li className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
              <i className="fas fa-location-dot text-blue-500 mt-1"></i>
              <span><strong>Geolocalização:</strong> Necessária para conectar passageiros e motoristas e garantir a segurança do trajeto em tempo real.</span>
            </li>
            <li className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
              <i className="fas fa-id-card text-blue-500 mt-1"></i>
              <span><strong>Identidade (KYC):</strong> Documentos e biometria facial são processados por nossa IA para prevenção de fraudes.</span>
            </li>
            <li className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
              <i className="fas fa-credit-card text-blue-500 mt-1"></i>
              <span><strong>Financeiros:</strong> Dados de pagamento são tokenizados e processados seguindo padrões rigorosos de segurança.</span>
            </li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">2. Direitos do Titular</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Sob a LGPD, você tem direito a:
          </p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {['Acesso aos dados', 'Correção de erros', 'Exclusão de dados', 'Revogação de consentimento'].map(right => (
              <div key={right} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight text-slate-500 text-center">
                {right}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">3. Uso de IA (Gemini)</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            O OnCar utiliza modelos de inteligência artificial de ponta (Google Gemini) para:
            <br />• Mediação automática de disputas no suporte.
            <br />• Análise preditiva de riscos em rotas.
            <br />• Verificação biométrica instantânea.
          </p>
        </section>

        <section className="pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Última atualização: 24 de Maio de 2024</p>
        </section>
      </div>

      {standalone && (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-slate-950/80 backdrop-blur-md">
           <button 
            onClick={onBack}
            className="w-full bg-blue-600 text-white h-16 rounded-2xl font-black text-lg shadow-xl"
           >
             Entendido e Aceito
           </button>
        </div>
      )}
    </div>
  );
};

export default TermsOfUse;
