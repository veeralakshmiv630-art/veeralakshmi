import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const aiService = {
  async analyzeMedicalData(fileData: string, mimeType: string, type: "image" | "lab") {
    const model = "gemini-3-flash-preview";
    
    const prompt = type === "image" 
      ? "As a medical AI assistant, analyze this diagnostic image. Provide a structured report with: 1. Findings (detailed observations), 2. Interpretation (what it means), 3. Recommendations (next steps). Be professional and concise."
      : "As a medical AI assistant, analyze these laboratory results. Provide a structured report with: 1. Findings (key abnormalities), 2. Interpretation (clinical significance), 3. Recommendations (further tests or actions). Be professional and concise.";

    const contents = {
      parts: [
        { text: prompt },
        { inlineData: { data: fileData.split(",")[1], mimeType } }
      ]
    };

    try {
      const response = await ai.models.generateContent({
        model,
        contents,
      });
      
      return response.text;
    } catch (error) {
      console.error("AI Analysis Error:", error);
      throw new Error("Failed to analyze medical data");
    }
  },

  async chatWithReport(report: any, userMessage: string) {
    const model = "gemini-3-flash-preview";
    const systemInstruction = `You are a helpful medical assistant. You are discussing this medical report with a healthcare professional or patient. 
    Report Details:
    Patient: ${report.patientName}
    Type: ${report.type}
    Findings: ${report.findings}
    Interpretation: ${report.interpretation}
    Recommendations: ${report.recommendations}
    
    Answer questions based on this report. Be empathetic but professional.`;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: userMessage,
        config: { systemInstruction }
      });
      return response.text;
    } catch (error) {
      console.error("AI Chat Error:", error);
      throw new Error("Failed to get AI response");
    }
  }
};
