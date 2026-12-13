import { prisma } from "../lib/prisma.js";
import { askDocument } from "../services/rag.service.js";
export async function askDocumentController(req, res) {
    try {
        // 1. Get authenticated user ID from Clerk middleware
        const userId = res.locals.userId;
        if (typeof userId !== "string" || !userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. Please sign in.",
            });
        }
        // 2. Get and validate document ID
        const documentId = req.params.documentId;
        if (typeof documentId !== "string" || !documentId.trim()) {
            return res.status(400).json({
                success: false,
                message: "A valid document ID is required.",
            });
        }
        // 3. Get and validate question
        const { question } = req.body;
        if (typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid question.",
            });
        }
        // 4. Verify document ownership
        const document = await prisma.documents.findFirst({
            where: {
                id: documentId,
                user_id: userId,
                status: "ready",
            },
        });
        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found.",
            });
        }
        // 5. Execute RAG pipeline
        const result = await askDocument({
            question: question.trim(),
            userId,
            documentId: document.id,
        });
        // 6. Return answer and sources
        return res.status(200).json({
            success: true,
            answer: result.answer,
            sources: result.sources,
        });
    }
    catch (error) {
        console.error("Chat controller error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to process your question.",
        });
    }
}
