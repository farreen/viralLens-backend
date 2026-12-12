import { prisma } from "../lib/prisma.js";
import { generateEmbedding } from "./embedding.service.js";

interface ChunkInput {
  content: string;
  page_number: number | null;
  chunk_index: number;
}
export async function saveChunkEmbeddings(
  versionId: string,
  chunks: ChunkInput[],
) {
  for (const chunk of chunks) {
    // 1. Generate embedding for the chunk
    const embedding = await generateEmbedding(
      chunk.content,
      "RETRIEVAL_DOCUMENT",
    );

    // 2. Convert the vector into PostgreSQL-compatible format
    const vector = `[${embedding.join(",")}]`;

    // 3. Save the embedding in PostgreSQL
    await prisma.$executeRaw`
      UPDATE document_chunks
      SET embedding = ${vector}::vector
      WHERE version_id = ${versionId}::uuid
      AND chunk_index = ${chunk.chunk_index}
    `;
  }
}
