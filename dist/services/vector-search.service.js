import { prisma } from "../lib/prisma.js";
import { generateEmbedding } from "./embedding.service.js";
export async function searchSimilarChunks({ question, userId, documentId, limit = 5, }) {
    // 1. Convert user's question into an embedding
    const embedding = await generateEmbedding(question, "RETRIEVAL_QUERY");
    // 2. Convert embedding into PostgreSQL vector format
    const vector = `[${embedding.join(",")}]`;
    // 3. Find the most relevant chunks
    const chunks = await prisma.$queryRaw `
    SELECT
      dc.content,
      dc.page_number,
      dc.chunk_index,
      1 - (dc.embedding <=> ${vector}::vector) AS similarity
    FROM document_chunks dc
    INNER JOIN document_versions dv
      ON dv.id = dc.version_id
    INNER JOIN documents d
      ON d.id = dv.document_id
    WHERE
      d.id = ${documentId}::uuid
      AND d.user_id = ${userId}
      AND d.current_version_id = dv.id
      AND d.status = 'ready'
      AND dv.status = 'ready'
      AND dc.embedding IS NOT NULL
    ORDER BY dc.embedding <=> ${vector}::vector
    LIMIT ${limit}
  `;
    return chunks;
}
