
import { prisma } from "../lib/prisma.js";

interface DocumentChunk {
  content: string;
  pageNumber: number;
  chunkIndex: number;
}

interface SaveDocumentParams {
  userId: string;
  filename: string;
  storageKey: string;
  chunks: DocumentChunk[];
}

export async function saveDocument({
  userId,
  filename,
  storageKey,
  chunks,
}: SaveDocumentParams) {
  return prisma.$transaction(async (tx) => {
    // 1. Create the document
    const document = await tx.documents.create({
      data: {
        user_id: userId,
        filename,
        status: "processing",
      },
    });

    // 2. Create its first version
    const version = await tx.document_versions.create({
      data: {
        document_id: document.id,
        version_number: 1,
        storage_key: storageKey,
        status: "processing",
      },
    });

    // 3. Save all extracted chunks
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

    // 4. Mark the version and document as ready
    await tx.document_versions.update({
      where: { id: version.id },
      data: { status: "ready" },
    });

    const updatedDocument = await tx.documents.update({
      where: { id: document.id },
      data: {
        current_version_id: version.id,
        status: "ready",
      },
    });

    return {
      documentId: updatedDocument.id,
      versionId: version.id,
      filename: updatedDocument.filename,
      totalChunks: chunks.length,
      status: updatedDocument.status,
    };
  });
}
