
import { GoogleGenAI, Type } from "@google/genai";
import { AIIdentificationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const identifyMedication = async (base64Image: string): Promise<AIIdentificationResult> => {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    Analyze this medication label image. Extract the following information:
    1. Medication Name
    2. Dosage (e.g., 500mg, 1 tablet)
    3. Frequency (e.g., twice daily, once a day)
    4. Special instructions (e.g., take with food)
    5. Estimated number of times per day based on frequency.

    If any field is unclear, provide your best guess based on common medical knowledge or mark as "Unknown".
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: prompt }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the medication" },
          dosage: { type: Type.STRING, description: "Dosage amount" },
          frequency: { type: Type.STRING, description: "How often to take it" },
          instructions: { type: Type.STRING, description: "Additional intake instructions" },
          estimatedTimesPerDay: { type: Type.NUMBER, description: "Numeric value for times per day" }
        },
        required: ["name", "dosage", "frequency", "instructions", "estimatedTimesPerDay"]
      }
    }
  });

  const result = JSON.parse(response.text || '{}');
  return result as AIIdentificationResult;
};
