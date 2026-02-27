import OpenAI from 'openai';
import { GoogleGenAI } from "@google/genai";

// Initialize Groq client
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY || 'dummy-key',
  baseURL: 'https://api.groq.com/openai/v1',
});

// Initialize Gemini client
// Note: The user mentioned @google/genai is installed and we may switch to Gemini
// For now, we'll keep it ready but default to Groq as requested
let gemini: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

export const generateText = async (prompt: string, systemPrompt: string = "You are a helpful AI assistant."): Promise<string> => {
  if (!process.env.GROQ_API_KEY) {
    console.warn("GROQ_API_KEY not set, returning mock response");
    return "Mock AI response: " + prompt.substring(0, 50) + "...";
  }

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || "";
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw new Error("Failed to generate text");
  }
};

export const generateJSON = async (prompt: string, systemPrompt: string = "You are a helpful AI assistant."): Promise<any> => {
  const response = await generateText(prompt + "\n\nRespond ONLY with valid JSON.", systemPrompt);
  try {
    // Extract JSON from markdown code blocks if present
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/```\n([\s\S]*?)\n```/);
    const jsonString = jsonMatch ? jsonMatch[1] : response;
    return JSON.parse(jsonString);
  } catch (e) {
    console.error("Failed to parse JSON response:", response);
    throw new Error("AI response was not valid JSON");
  }
};
