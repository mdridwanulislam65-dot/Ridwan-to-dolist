import { GoogleGenAI } from "@google/genai";

// Safely retrieve API Key to prevent "ReferenceError: process is not defined"
const getApiKey = () => {
  try {
    return typeof process !== 'undefined' ? process.env.API_KEY : '';
  } catch (e) {
    return '';
  }
};

const API_KEY = getApiKey();

export const getDailyQuote = async (): Promise<string> => {
  if (!API_KEY) {
    console.warn("Gemini API Key missing or process.env not available. Returning default quote.");
    return "Believe you can and you're halfway there.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Give me a short, inspiring quote for a productivity app. Just the quote and author, no extra text.",
      config: {
        thinkingConfig: { thinkingBudget: 0 }, 
      }
    });
    return response.text?.trim() || "Make today amazing.";
  } catch (error) {
    console.error("Failed to fetch quote from Gemini", error);
    return "Focus on being productive instead of busy.";
  }
};