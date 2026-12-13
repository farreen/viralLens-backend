import "dotenv/config";
import { prisma } from "./lib/prisma.js";
import { askDocument } from "./services/rag.service.js";
async function main() {
    try {
        const document = await prisma.documents.findFirst({
            where: { status: "ready" },
            orderBy: { created_at: "desc" },
        });
        if (!document) {
            throw new Error("No ready document found.");
        }
        const question = "What is the purpose of this document?";
        console.log("Document:", document.filename);
        console.log("Question:", question);
        const result = await askDocument({
            question,
            userId: document.user_id,
            documentId: document.id,
        });
        console.log("\nGenerated Answer:");
        console.log(result.answer);
        console.log("\nSource References:");
        console.log(result.sources);
    }
    catch (error) {
        console.error("RAG test failed:", error);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
