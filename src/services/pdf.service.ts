
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

interface ExtractedPage {
  pageNumber: number;
  text: string;
}

export async function extractPdfText(
  buffer: Buffer
): Promise<ExtractedPage[]> {
  const pdf = await getDocument({
    data: new Uint8Array(buffer),
  }).promise;

  const pages: ExtractedPage[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);

    const textContent = await page.getTextContent();

    const text = textContent.items
      .map((item) => {
        if ("str" in item) {
          return item.str;
        }

        return "";
      })
      .join(" ")
      .trim();

    pages.push({
      pageNumber,
      text,
    });
  }

  return pages;
}
