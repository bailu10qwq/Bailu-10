import { GoogleGenAI, Type } from "@google/genai";

// Helper to get AI instance with fresh key
const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates 5 distinct scene descriptions based on a theme.
 */
export const generateSceneDescriptions = async (theme: string): Promise<string[]> => {
  const ai = getAIClient();
  // Switched to simpler flash model
  const modelId = 'gemini-2.5-flash';
  
  const systemInstruction = `You are a creative children's book illustrator assistant. 
  Your task is to generate 5 distinct, fun, and simple scene descriptions for a coloring book based on a user-provided theme.
  The descriptions should be visual and suitable for black-and-white line art.
  Avoid complex details (gradients, shading instructions) in the description, focus on the subjects and setting.`;

  const prompt = `Theme: "${theme}". Generate 5 distinct scene descriptions.`;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No text returned from prompt generation");
  
  try {
    const descriptions = JSON.parse(text);
    if (!Array.isArray(descriptions) || descriptions.length === 0) {
       return [
         `${theme} - scene 1`,
         `${theme} - scene 2`,
         `${theme} - scene 3`,
         `${theme} - scene 4`,
         `${theme} - scene 5`
       ];
    }
    return descriptions.slice(0, 5);
  } catch (e) {
    console.error("Failed to parse JSON descriptions", e);
    // Fallback
    return Array(5).fill(theme);
  }
};

/**
 * Generates a single coloring page image.
 */
export const generateColoringPageImage = async (sceneDescription: string): Promise<string> => {
  const ai = getAIClient();
  // Using gemini-2.5-flash-image for standard quality generation
  const modelId = 'gemini-2.5-flash-image';

  // Highly specific prompt for coloring book style
  const fullPrompt = `
    A clean, black and white line art coloring book page for children.
    Subject: ${sceneDescription}.
    Style: Vector art, thick distinctive outlines, completely white background, no gray shading, no colors, high contrast.
    Make it simple enough for a child to color but detailed enough to be interesting.
    Centered composition.
  `;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: {
      parts: [{ text: fullPrompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: "3:4", // Portrait for book pages
      }
    }
  });

  // Extract image
  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
       if (part.inlineData && part.inlineData.data) {
         return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
       }
    }
  }
  
  throw new Error("No image generated.");
};
