
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

const cache = new Map<string, any>();

// Inicializa a IA usando a API_KEY do ambiente
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analisa uma disputa ou reclamação e sugere uma resolução imediata.
 */
export const analyzeSupportDispute = async (subject: string, description: string, tripDetails?: any) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Atue como um mediador sênior de suporte OnCar.
      Assunto: ${subject}
      Descrição do Usuário: ${description}
      Detalhes da Viagem: ${JSON.stringify(tripDetails || {})}

      Analise a situação e forneça uma resposta empática, decidindo se o usuário deve receber um reembolso imediato (créditos OnWallet) ou se o caso precisa de revisão humana.
      
      Retorne em JSON:
      {
        "sentiment": "frustrated" | "neutral" | "angry",
        "resolution": "string com a resposta para o usuário",
        "action": "refund" | "escalate" | "info_needed",
        "confidence": number
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Support analysis error:", error);
    return { 
      sentiment: "neutral", 
      resolution: "Recebemos sua solicitação e nossa equipe analisará o ocorrido em até 24h.",
      action: "escalate",
      confidence: 0.5 
    };
  }
};

/**
 * Verifica a autenticidade do documento e correspondência facial.
 */
export const verifyIdentity = async (docFrontBase64: string, docBackBase64: string, selfieBase64: string) => {
  try {
    const ai = getAI();
    // Fix: Structured contents as a single Content object with parts according to guidelines
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: docFrontBase64 } },
          { inlineData: { mimeType: "image/jpeg", data: docBackBase64 } },
          { inlineData: { mimeType: "image/jpeg", data: selfieBase64 } },
          {
            text: `Aja como um especialista em segurança de KYC. Analise as imagens e verifique se o documento é legítimo e a selfie corresponde.
            Retorne em JSON: { "approved": boolean, "confidence": number, "reason": string, "extractedName": string }`
          }
        ]
      },
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    return { approved: false, confidence: 0, reason: "Erro ao processar as imagens.", extractedName: "" };
  }
};

/**
 * Busca dicas de segurança dinâmicas.
 */
export const getSafetyTips = async () => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Forneça 3 dicas curtas e essenciais de segurança para uma viagem de aplicativo de transporte.',
      config: {
        systemInstruction: "Você é um especialista em segurança pública. Retorne apenas as dicas em formato de lista Markdown, de forma profissional e direta."
      }
    });
    return response.text;
  } catch {
    return "1. Verifique a placa e o modelo do veículo.\n2. Compartilhe sua rota.\n3. Mantenha as janelas fechadas.";
  }
};

/**
 * Converte coordenadas em um endereço legível usando IA.
 */
export const reverseGeocodeWithAI = async (lat: number, lng: number) => {
  const cacheKey = `geo-${lat.toFixed(4)}-${lng.toFixed(4)}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: `Atue como um GPS. Converta estas coordenadas em um endereço curto e amigável: ${lat}, ${lng}.`,
      config: { temperature: 0.1 }
    });
    const text = response.text?.trim();
    if (text) cache.set(cacheKey, text);
    return text || `Localização (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  } catch {
    return `Localização (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  }
};

/**
 * Sugestões de endereços baseadas em busca textual.
 */
export const getAddressSuggestions = async (query: string, lat: number, lng: number) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Sugira 5 endereços reais para a busca "${query}" próximos às coordenadas ${lat}, ${lng}.`,
      config: { tools: [{ googleMaps: {} }], toolConfig: { retrievalConfig: { latLng: { latitude: lat, longitude: lng } } } }
    });
    const lines = (response.text || "").split('\n').filter(s => s.length > 3);
    return { suggestions: lines, links: [] };
  } catch {
    return { suggestions: [], links: [] };
  }
};

/**
 * Fornece insights inteligentes sobre a rota selecionada.
 * Adicionado para resolver o erro de exportação ausente reportado no App.tsx.
 */
export const getSmartRouteInsights = async (origin: string, destination: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Você é um assistente de rotas inteligente da OnCar. Analise o trajeto de "${origin}" para "${destination}".
      Forneça insights rápidos sobre segurança, tráfego provável e pontos de interesse relevantes.
      Retorne em JSON: { "text": "sua análise aqui", "links": [] }`,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || '{"text": "", "links": []}');
  } catch (error) {
    console.error("Route insights error:", error);
    return { text: "Insights de rota indisponíveis.", links: [] };
  }
};

export function encode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number = 24000, numChannels: number = 1): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

export const voiceTools: FunctionDeclaration[] = [
  {
    name: 'solicitar_corrida',
    parameters: {
      type: Type.OBJECT,
      description: 'Solicita uma nova corrida para um destino informado.',
      properties: { destino: { type: Type.STRING, description: 'O endereço ou nome do local de destino.' } },
      required: ['destino'],
    },
  },
  {
    name: 'cancelar_corrida',
    parameters: { type: Type.OBJECT, description: 'Cancela a corrida que está em andamento.', properties: {} },
  },
];
