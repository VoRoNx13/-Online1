import { GoogleGenAI } from "@google/genai";
import { Player, BattleLog } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBattleNarrative = async (
  player: Player,
  enemyName: string,
  victory: boolean
): Promise<string> => {
  try {
    const prompt = `
      Напиши очень короткую, интенсивную боевую хронику (максимум 2 предложения) для игры про викингов.
      Герой: ${player.name} (Пол: ${player.gender}, Уровень: ${player.level}).
      Враг: ${enemyName}.
      Исход: ${victory ? 'Победа' : 'Поражение'}.
      Тон: Эпичный, стиль скандинавских саг.
      Язык: Русский.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || (victory ? "Боги улыбнулись вам сегодня!" : "Вальхалла ждет, но не сегодня.");
  } catch (error) {
    console.error("Gemini narrative generation failed", error);
    return victory ? "Вы сокрушили врага мощным ударом!" : "Вы были повержены и вынуждены отступить.";
  }
};