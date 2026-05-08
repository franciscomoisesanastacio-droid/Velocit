
import { GoogleGenAI, Type } from "@google/genai";

const BACKUP_MISSIONS = [
  { id: '1', title: 'Caçador de Ouro', description: 'Colete 50 moedas em suas corridas.', type: 'COINS', target: 50, reward: 200 },
  { id: '2', title: 'Explorador de Joias', description: 'Encontre 3 joias raras.', type: 'GEMS', target: 3, reward: 500 },
  { id: '3', title: 'Mestre da Esquiva', description: 'Pule sobre 20 obstáculos.', type: 'OBSTACLES', target: 20, reward: 300 }
];

export const generateDailyQuests = async (playerLevel: number) => {
  const fetchWithTimeout = async () => {
    try {
      // Fix: Initialize GoogleGenAI with process.env.API_KEY directly.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Gere 3 missões diárias realistas para o jogo Velocity (Runner 2D). Nível: ${playerLevel}. Use COINS, GEMS, SCORE ou OBSTACLES. Retorne JSON puro.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["COINS", "GEMS", "SCORE", "OBSTACLES"] },
                target: { type: Type.NUMBER },
                reward: { type: Type.NUMBER },
              },
              required: ["id", "title", "description", "type", "target", "reward"],
            },
          },
        },
      });
      return JSON.parse(response.text);
    } catch (e) {
      throw e;
    }
  };

  // Se a API demorar mais de 1.8 segundos, cancela e usa o backup para manter a fluidez
  return Promise.race([
    fetchWithTimeout(),
    new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 1800))
  ]).catch(() => BACKUP_MISSIONS);
};
