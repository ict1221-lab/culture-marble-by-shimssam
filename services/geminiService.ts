
import { GoogleGenAI, Type } from "@google/genai";
import { CultureInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchCultureData = async (countryName: string): Promise<CultureInfo> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Tell me about the culture of the country "${countryName}". 
    Ensure all information (greeting, landmark, food, facts, etiquette, quiz) is strictly and accurately related to "${countryName}".
    Provide a greeting (in the local language), a famous landmark, a traditional food, 3 interesting facts, and a common social etiquette tip. 
    Also, generate a multiple-choice quiz question (4 options) based on the culture of "${countryName}". 
    All text except the greeting must be in Korean.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          greeting: { type: Type.STRING, description: "Typical greeting in local language (e.g., 'Hello' for UK, 'Bonjour' for France)" },
          landmark: { type: Type.STRING, description: "A famous landmark" },
          traditionalFood: { type: Type.STRING, description: "A famous traditional dish" },
          interestingFacts: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Three interesting historical or cultural facts"
          },
          etiquette: { type: Type.STRING, description: "An important social etiquette tip" },
          quiz: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                minItems: 4,
                maxItems: 4
              },
              answerIndex: { type: Type.INTEGER, description: "0-based index of the correct answer" }
            },
            required: ["question", "options", "answerIndex"]
          }
        },
        required: ["greeting", "landmark", "traditionalFood", "interestingFacts", "etiquette", "quiz"]
      }
    }
  });

  const text = response.text;
  try {
    if (!text) throw new Error("Empty response from Gemini");
    const data: CultureInfo = JSON.parse(text);
    
    // 영국(United Kingdom)의 경우 인사말을 "Hello"로 고정
    if (countryName === "United Kingdom") {
      data.greeting = "Hello";
    }
    
    return data;
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("Invalid response from Gemini");
  }
};
