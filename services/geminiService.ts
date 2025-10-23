
import { GoogleGenAI, FunctionDeclaration, Type, LiveSession, LiveServerMessage, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const saveExpenseFunctionDeclaration: FunctionDeclaration = {
  name: 'saveExpense',
  description: 'Saves a user expense entry. Infer the category based on the description.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      description: {
        type: Type.STRING,
        description: 'A brief description of the expense, e.g., "Morning coffee" or "Train ticket".',
      },
      amount: {
        type: Type.NUMBER,
        description: 'The numerical amount of the expense.',
      },
      category: {
        type: Type.STRING,
        description: 'The category of the expense.',
        enum: ['Food', 'Travel', 'Shopping', 'Entertainment', 'Utilities', 'Health', 'Other'],
      },
    },
    required: ['description', 'amount', 'category'],
  },
};

export const connectToLive = (callbacks: {
    onopen: () => void;
    onmessage: (message: LiveServerMessage) => void;
    onerror: (e: ErrorEvent) => void;
    onclose: (e: CloseEvent) => void;
}): Promise<LiveSession> => {
    return ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: callbacks,
        config: {
            // FIX: The responseModalities field is required for the Live API when audio output is expected.
            responseModalities: [Modality.AUDIO],
            systemInstruction: 'You are an expense tracking assistant. Your goal is to extract expense details from user speech and call the saveExpense function. Be concise and accurate. Do not engage in conversation beyond expense tracking.',
            tools: [{ functionDeclarations: [saveExpenseFunctionDeclaration] }],
            inputAudioTranscription: {},
        },
    });
};

export const getSpendingInsight = async (expenses: any[]): Promise<string> => {
  if (expenses.length < 3) {
    return "Start logging more expenses to see your smart insights here!";
  }

  try {
    const prompt = `Based on the following expense data for the past month, what is one key insight you can provide to help the user with their budget? Focus on the category with the highest spending. Be friendly and concise.
    
    Expenses:
    ${JSON.stringify(expenses.map(e => ({ category: e.category, amount: e.amount, description: e.description })))}
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    return response.text;
  } catch (error) {
    console.error("Error getting spending insight:", error);
    return "Could not generate an insight at this time.";
  }
};