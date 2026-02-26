
# OnCar - Urban Mobility App 🚗⚡

Este é um aplicativo de mobilidade urbana premium (estilo Uber) desenvolvido com **React**, **Supabase** e **Google Gemini API**.

## ✨ Funcionalidades
- **Real-time Map**: Integração com Leaflet para visualização de motoristas e rotas.
- **Smart Insights**: IA que analisa o trânsito e sugere endereços reais usando o Grounding do Google Maps.
- **Fluxo Completo**: Login, Busca, Seleção de Veículo, Pagamento (Simulado) e Avaliação.
- **Dark Mode**: Interface otimizada para conforto visual.

## 🚀 Como rodar localmente

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/oncar-app.git
   cd oncar-app
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure sua API Key:**
   Crie um arquivo `.env` na raiz do projeto e adicione sua chave do Google Gemini:
   ```env
   API_KEY=sua_chave_aqui
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

## 🛠️ Tecnologias
- React 19
- Tailwind CSS
- Google Gemini AI (@google/genai)
- Supabase (Auth & Realtime DB)
- Leaflet (Maps)
- Vite

---
Desenvolvido com ❤️ por OnCar Team.
