import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SlideContent, SlideLayout } from "../types";

// Define the schema for the Gemini response
const slideSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    slides: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The main headline of the slide" },
          subtitle: { type: Type.STRING, description: "A supporting sub-headline or context" },
          layout: { 
            type: Type.STRING, 
            enum: [
              SlideLayout.TITLE, 
              SlideLayout.BULLETS, 
              SlideLayout.TABLE, 
              SlideLayout.PROCESS, 
              SlideLayout.CONCLUSION
            ],
            description: "The visual layout structure of the slide"
          },
          bullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of key points (for BULLETS or CONCLUSION layout)"
          },
          table: {
            type: Type.OBJECT,
            properties: {
              headers: { type: Type.ARRAY, items: { type: Type.STRING } },
              rows: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING } 
                } 
              }
            },
            description: "Data for comparison tables (for TABLE layout)"
          },
          processSteps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            },
            description: "Steps in a workflow (for PROCESS layout)"
          },
          footer: { type: Type.STRING, description: "Small footer note, e.g., 'Confidential' or page context" }
        },
        required: ["title", "layout"]
      }
    }
  },
  required: ["slides"]
};

export const generatePresentationContent = async (topic: string): Promise<SlideContent[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a professional business presentation based on the following request. 
      
      Request: ${topic}
      
      Guidelines:
      1. Language: Use the same language as the Request (likely Korean).
      2. Tone: Professional, clean, corporate, concise.
      3. Structure: 
         - Start with a Title Slide.
         - Use Bullet points for definitions and lists.
         - Use Table layout for comparisons (specifically "Kiro vs Antigravity" if mentioned).
         - Use Process layout for workflows (specifically "AI Studio Design" if mentioned).
      4. Content: Focus on clarity and brevity. Avoid long paragraphs.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: slideSchema,
        temperature: 0.3, // Low temperature for consistent, factual output
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No content generated");
    }

    const parsed = JSON.parse(jsonText);
    return parsed.slides || [];

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};