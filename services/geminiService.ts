import { GoogleGenAI, Type } from "@google/genai";
import { DocumentSummary } from "../types";

// Ensure API key is present
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("Missing API_KEY in environment variables");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const summarizeDocument = async (
  base64Data: string,
  mimeType: string,
  fileName: string,
  customPrompt?: string
): Promise<DocumentSummary> => {
  // Strip the data URL prefix if present (e.g., "data:application/pdf;base64,")
  const base64Content = base64Data.includes(',') 
    ? base64Data.split(',')[1] 
    : base64Data;

  // Updated to the correct model for text summarization tasks
  const model = "gemini-3-flash-preview";

  const systemPrompt = `
    You are an expert document analyst and summarizer. 
    Your goal is to extract the most important information from the provided document.
    Return the response in a structured JSON format with a summary paragraph and a list of key bullet points.
  `;

  const userPrompt = customPrompt || `Analyze the attached file (${fileName}). Provide a comprehensive summary and extract key insights.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Content,
            },
          },
          {
            text: userPrompt,
          },
        ],
      },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A concise executive summary of the document (2-3 paragraphs).",
            },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of 5-7 distinct key takeaways or facts from the document.",
            },
          },
          required: ["summary", "keyPoints"],
        },
      },
    });

    const textResponse = response.text;
    if (!textResponse) throw new Error("No response text received from Gemini");

    const parsed = JSON.parse(textResponse);

    return {
      id: crypto.randomUUID(),
      fileName,
      fileType: mimeType,
      summary: parsed.summary,
      keyPoints: parsed.keyPoints,
      createdAt: Date.now(),
    };

  } catch (error: any) {
    console.error("Gemini Analysis Error:", error);
    // Propagate the actual error message to the UI for better debugging/feedback
    throw new Error(error.message || "Failed to analyze document.");
  }
};