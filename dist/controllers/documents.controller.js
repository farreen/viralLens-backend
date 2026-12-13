import { extractPdfText } from "../services/pdf.service.js";
import { createChunks } from "../services/chunk.service.js";
import { savePdfFile } from "../services/document-storage.service.js";
import { saveDocument, markDocumentReady, } from "../services/document-persistence.service.js";
import { saveChunkEmbeddings } from "../services/vector-storage.service.js";
export async function uploadDocument(req, res) {
    try {
        if (!req.file) {
            res.status(400).json({
                success: false,
                message: "Please upload a PDF file.",
            });
            return;
        }
        const userId = res.locals.userId;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized. Please sign in.",
            });
            return;
        }
        // 1. Extract PDF text
        const pages = await extractPdfText(req.file.buffer);
        // 2. Create chunks
        const chunks = createChunks(pages, 500, 100);
        if (chunks.length === 0) {
            res.status(400).json({
                success: false,
                message: "No readable text found in this PDF.",
            });
            return;
        }
        // 3. Save original PDF
        const storageKey = await savePdfFile(req.file);
        // 4. Save document and chunks as processing
        const savedDocument = await saveDocument({
            userId,
            filename: req.file.originalname,
            storageKey,
            chunks,
        });
        // 5. Generate and save embeddings
        await saveChunkEmbeddings(savedDocument.versionId, chunks.map((chunk) => ({
            content: chunk.content,
            page_number: chunk.pageNumber,
            chunk_index: chunk.chunkIndex,
        })));
        // 6. Mark document ready
        await markDocumentReady(savedDocument.documentId, savedDocument.versionId);
        // 7. Return response
        res.status(201).json({
            success: true,
            message: "PDF uploaded and processed successfully!",
            ...savedDocument,
            status: "ready",
            totalPages: pages.length,
            fileSize: req.file.size,
        });
    }
    catch (error) {
        console.error("Document upload failed:", error);
        res.status(500).json({
            success: false,
            message: "Failed to upload and process document.",
        });
    }
}
