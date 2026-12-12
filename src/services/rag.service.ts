import { searchSimilarChunks } from "./vector-search.service.js";
import { generateAnswer } from "./llm.service.js";

interface AskDocumentParams {
  question: string;
  userId: string;
  documentId: string;
}

export async function askDocument({
  question,
  userId,
  documentId,
}: AskDocumentParams) {
  // 1. Retrieve relevant chunks from PostgreSQL
  const chunks = await searchSimilarChunks({
    question,
    userId,
    documentId,
    limit: 5,
  });

  // 2. Check whether relevant content was found
  if (chunks.length === 0) {
    return {
      answer: "I couldn't find relevant information in this document.",
      sources: [],
    };
  }

  // 3. Combine retrieved chunks into context
  const context = chunks
    .map(
      (chunk) => `
Page: ${chunk.page_number ?? "Unknown"}
Chunk: ${chunk.chunk_index}
Content:
${chunk.content}
`,
    )
    .join("\n---\n");

  // 4. Generate answer using Gemini
  const answer = await generateAnswer({
    question,
    context,
  });

  // 5. Return answer and source references
  return {
    answer,
    sources: chunks.map((chunk) => ({
      pageNumber: chunk.page_number,
      chunkIndex: chunk.chunk_index,
      similarity: chunk.similarity,
    })),
  };
}
