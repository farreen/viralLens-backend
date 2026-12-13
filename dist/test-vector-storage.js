import "dotenv/config";
import { prisma } from "./lib/prisma.js";
import { saveChunkEmbeddings } from "./services/vector-storage.service.js";
async function main() {
    try {
        console.log("TEST STARTED");
        console.log("Gemini API key loaded:", Boolean(process.env.GEMINI_API_KEY));
        const version = await prisma.document_versions.findFirst({
            where: { status: "ready" },
            include: { document_chunks: true },
        });
        if (!version) {
            throw new Error("No ready document version found.");
        }
        console.log("Chunks found:", version.document_chunks.length);
        await saveChunkEmbeddings(version.id, version.document_chunks);
        console.log("All embeddings saved!");
    }
    catch (error) {
        console.error("Test failed:", error);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
