interface TextChunk {
  content: string;
  pageNumber: number;
  chunkIndex: number;
}

interface ExtractedPage {
  pageNumber: number;
  text: string;
}

export function createChunks(
  pages: ExtractedPage[],
  chunkSize = 500,
  overlap = 100
): TextChunk[] {
  const chunks: TextChunk[] = [];

  let chunkIndex = 0;

  for (const page of pages) {
    const text = page.text.trim();

    if (!text) continue;

    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);

      const content = text.slice(start, end).trim();

      if (content) {
        chunks.push({
          content,
          pageNumber: page.pageNumber,
          chunkIndex: chunkIndex++,
        });
      }

      if (end === text.length) break;

      start = end - overlap;
    }
  }

  return chunks;
}
