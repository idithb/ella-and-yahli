
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SearchResult } from "../types";

const API_KEY = process.env.API_KEY || "";

export const searchQuestion = async (prompt: string): Promise<SearchResult> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "ענה בעברית, בצורה קצרה מאוד (עד 3 משפטים), ברורה וידידותית לילדים. אם השאלה עוסקת בסטטיסטיקה, הבא נתון אחד עדכני. הימנע מפירוט יתר.",
      },
    });

    const answer = response.text || "לא הצלחתי למצוא תשובה מדויקת כרגע.";
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || "מקור מידע",
        uri: chunk.web?.uri || "",
      }))
      .filter((s: any) => s.uri) || [];

    return { answer, sources };
  } catch (error) {
    console.error("Search failed:", error);
    return { 
      answer: "אופס, היתה שגיאה בחיפוש המידע. נסו שוב מאוחר יותר.", 
      sources: [] 
    };
  }
};

export const getDailyChallengeData = async (question: string): Promise<{ aiAnswer: string; isCorrect: boolean; realAnswer: string }> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    // We ask the AI for the real answer first
    const realResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `מה התשובה המדויקת והקצרה מאוד לשאלה: ${question}?`,
      config: { tools: [{ googleSearch: {} }] }
    });
    
    const realAnswer = realResponse.text || "אין מידע זמין.";
    const shouldLie = Math.random() > 0.5;
    
    let aiAnswer = realAnswer;
    if (shouldLie) {
      const lieResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `השאלה היא: "${question}". התשובה האמיתית היא "${realAnswer}". אנא המצא תשובה שגויה לחלוטין אך משכנעת שמתחזה לתשובה נכונה. ענה רק בתשובה השגויה (משפט אחד).`,
      });
      aiAnswer = lieResponse.text || "תשובה מפוברקת.";
    }

    return {
      aiAnswer,
      isCorrect: !shouldLie,
      realAnswer
    };
  } catch (error) {
    return { aiAnswer: "שגיאה בטעינה", isCorrect: true, realAnswer: "שגיאה" };
  }
};
