
import { GoogleGenAI, Type } from "@google/genai";
import { Message } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const summarizeChat = async (messages: Message[]): Promise<string> => {
  const chatContent = messages.map(m => `${m.senderId === 'me' ? 'Me' : 'Them'}: ${m.text}`).join('\n');
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Please summarize the following chat history in 2-3 concise bullet points:\n\n${chatContent}`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "Could not generate summary.";
  } catch (error) {
    console.error("Gemini summary error:", error);
    return "Failed to summarize chat.";
  }
};

export const getSmartReplies = async (messages: Message[]): Promise<string[]> => {
  const lastMessage = messages[messages.length - 1]?.text || "";
  if (!lastMessage) return [];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on this last message: "${lastMessage}", provide 3 short, helpful, and natural-sounding quick replies.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini smart reply error:", error);
    return [];
  }
};
