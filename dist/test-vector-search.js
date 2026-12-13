import "dotenv/config";
import { prisma } from "./lib/prisma.js";
import { searchSimilarChunks } from "./services/vector-search.service.js";
async function main() {
    try {
        // 1. Find an uploaded document
        const document = await prisma.documents.findFirst({
            where: {
                status: "ready",
            },
            orderBy: {
                created_at: "desc",
            },
        });
        if (!document) {
            throw new Error("No ready document found.");
        }
        console.log("Document found:", document.filename);
        // 2. Ask a sample question
        const question = "What is the purpose of this document?";
        console.log("Question:", question);
        // 3. Search relevant chunks
        const chunks = await searchSimilarChunks({
            question,
            userId: document.user_id,
            documentId: document.id,
            limit: 5,
        });
        // 4. Display retrieved chunks
        console.log("\nRetrieved chunks:", chunks.length);
        chunks.forEach((chunk, index) => {
            console.log(`\nChunk ${index + 1}`);
            console.log("Page:", chunk.page_number);
            console.log("Chunk index:", chunk.chunk_index);
            console.log("Similarity:", chunk.similarity);
            console.log("Content:", chunk.content);
        });
    }
    catch (error) {
        console.error("Vector search failed:", error);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
