import "dotenv/config";
import { generateEmbedding } from "./services/embedding.service.js";
async function main() {
    try {
        const text = "The candidate's examination will be conducted in June.";
        const embedding = await generateEmbedding(text);
        console.log("Gemini embedding generated successfully!");
        console.log("Vector dimensions:", embedding.length);
        console.log("First 5 values:", embedding.slice(0, 5));
    }
    catch (error) {
        console.error("Embedding test failed:", error);
    }
}
main();
