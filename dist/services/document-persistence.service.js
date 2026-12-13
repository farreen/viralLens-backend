import { prisma } from "../lib/prisma.js";
export async function saveDocument({ userId, filename, storageKey, chunks, }) {
    return prisma.$transaction(async (tx) => {
        // 1. Create document with processing status
        const document = await tx.documents.create({
            data: {
                user_id: userId,
                filename,
                status: "processing",
            },
        });
        // 2. Create document version
        const version = await tx.document_versions.create({
            data: {
                document_id: document.id,
                version_number: 1,
                storage_key: storageKey,
                status: "processing",
            },
        });
        // 3. Save extracted chunks
        if (chunks.length > 0) {
            await tx.document_chunks.createMany({
                data: chunks.map((chunk) => ({
                    version_id: version.id,
                    content: chunk.content,
                    page_number: chunk.pageNumber,
                    chunk_index: chunk.chunkIndex,
                })),
            });
        }
        // 4. Set current version, but keep processing status
        await tx.documents.update({
            where: { id: document.id },
            data: {
                current_version_id: version.id,
            },
        });
        return {
            documentId: document.id,
            versionId: version.id,
            filename: document.filename,
            totalChunks: chunks.length,
            status: "processing",
        };
    });
}
// Mark document ready after embeddings are saved
export async function markDocumentReady(documentId, versionId) {
    return prisma.$transaction(async (tx) => {
        await tx.document_versions.update({
            where: { id: versionId },
            data: { status: "ready" },
        });
        return tx.documents.update({
            where: { id: documentId },
            data: { status: "ready" },
        });
    });
}
