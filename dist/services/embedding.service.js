import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});
const EMBEDDING_MODEL = "gemini-embedding-001";
export async function generateEmbedding(text, taskType = "RETRIEVAL_DOCUMENT") {
    if (!text.trim()) {
        throw new Error("Cannot generate embedding for empty text.");
    }
    const response = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: text,
        config: {
            taskType,
            outputDimensionality: 1536,
        },
    });
    const embedding = response.embeddings?.[0]?.values;
    if (!embedding || embedding.length !== 1536) {
        throw new Error("Invalid embedding received from Gemini.");
    }
    return embedding;
}
