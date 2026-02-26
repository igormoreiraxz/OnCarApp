
import { createClient } from '@supabase/supabase-js';

// NOTA: Estas chaves parecem ser placeholders ou chaves de outro serviço.
// Supabase Anon Keys geralmente são strings JWT longas começando com 'eyJ'.
const supabaseUrl = 'https://doocijnxlvsuaibihsie.supabase.co';
const supabaseAnonKey = 'sb_publishable_BgnQ2Bwlt-sSwx_Qqzp-hQ_1Zmu4uoH';

const createSafeClient = () => {
  try {
    return createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: typeof window !== 'undefined' ? window.localStorage : undefined,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      },
      global: {
        headers: { 'x-application-name': 'oncar-urban-mobility' }
      }
    });
  } catch (error) {
    console.error("Erro crítico na inicialização do Supabase:", error);
    // Retorna um objeto proxy para evitar erros de 'undefined' no resto do código
    return {} as any;
  }
};

export const supabase = createSafeClient();
