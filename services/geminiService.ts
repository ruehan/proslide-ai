import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Slide } from "../types";
import { v4 as uuidv4 } from 'uuid';

const slideSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    slides: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          content: { 
            type: Type.STRING, 
            description: "Full HTML content for the slide. Must use Tailwind CSS for styling. Should be a <div> that fills the 100% height and width. Use flexbox/grid for layout. Font size should be large enough for presentation (e.g., text-4xl for titles, text-2xl for body). Use a variety of layouts (title, bullets, split, image placeholder, etc.)." 
          },
          notes: { type: Type.STRING, description: "Speaker notes for this slide" },
          theme: { type: Type.STRING, description: "Theme color or style name used" }
        },
        required: ["content"]
      }
    }
  },
  required: ["slides"]
};

const singleSlideSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    content: { type: Type.STRING, description: "Full HTML content for the slide." },
    notes: { type: Type.STRING }
  },
  required: ["content"]
};

const SYSTEM_INSTRUCTION = `
You are an expert presentation designer. You generate high-quality, visually stunning presentation slides using HTML and Tailwind CSS.
The slides will be rendered in a 16:9 container.
- Use Tailwind CSS for all styling.
- Ensure fonts are large and readable (minimum text-xl for body, text-4xl for titles).
- Use modern, professional color palettes.
- Use Flexbox and Grid to create interesting layouts.
- Do NOT include <html>, <head>, or <body> tags. Just the root <div> for the slide.
- The root <div> should have 'h-full w-full p-12 bg-white' (or other background) classes.
- For images, use placeholders like <div class="bg-gray-200 ...">Image Placeholder</div> or unsplash source URLs if appropriate (but placeholders are safer).
- Create a cohesive theme across the slides.
`;

export const generatePresentation = async (topic: string): Promise<Slide[]> => {
  const apiKey = process.env.GEMINI_API_KEY; // Updated env var name
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: `Create a professional presentation about: ${topic}. Generate 5-8 slides including a Title slide, Agenda, Content slides, and a Conclusion.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: slideSchema,
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No content generated");

    const parsed = JSON.parse(jsonText);
    return parsed.slides.map((s: any) => ({
      id: uuidv4(),
      content: s.content,
      notes: s.notes,
      theme: s.theme
    }));

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const editSlide = async (currentContent: string, instruction: string): Promise<string> => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: `
      Current Slide HTML:
      ${currentContent}

      Instruction: ${instruction}

      Return the updated HTML for the slide. Maintain the general style but apply the requested changes.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: singleSlideSchema,
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No content generated");

    const parsed = JSON.parse(jsonText);
    return parsed.content;

  } catch (error) {
    console.error("Gemini Edit Error:", error);
    throw error;
  }
};

export const generateSingleSlide = async (topic: string): Promise<Slide> => {
   const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: `Create a single slide about: ${topic}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: singleSlideSchema,
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No content generated");

    const parsed = JSON.parse(jsonText);
    return {
      id: uuidv4(),
      content: parsed.content,
      notes: parsed.notes
    };

  } catch (error) {
    console.error("Gemini Single Slide Error:", error);
    throw error;
  }
}