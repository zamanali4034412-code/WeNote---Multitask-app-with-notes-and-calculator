import { GoogleGenAI, Type } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getExchangeRate = async (fromCurrency: string, toCurrency: string): Promise<number | null> => {
  try {
    const prompt = `What is the current exchange rate from ${fromCurrency} to ${toCurrency}?`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rate: {
              type: Type.NUMBER,
              description: 'The numerical exchange rate.'
            },
          },
          required: ['rate'],
        },
      },
    });

    const jsonString = response.text;
    const result = JSON.parse(jsonString);
    
    if (result && typeof result.rate === 'number') {
      return result.rate;
    }

    return null;
  } catch (error) {
    console.error("Error fetching exchange rate from Gemini:", error);
    return null;
  }
};
