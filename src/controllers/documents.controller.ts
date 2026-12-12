// import type { Request, Response } from "express";
// import { extractPdfText } from "../services/pdf.service.js";
// import { createChunks } from "../services/chunk.service.js";

// export async function uploadDocument(req: Request, res: Response) {
//   try {
//     if (!req.file) {
//       res.status(400).json({
//         success: false,
//         message: "Please upload a PDF file",
//       });
//       return;
//     }

//     const pages = await extractPdfText(req.file.buffer);
//     const chunks = createChunks(pages, 500, 100);

//     res.status(200).json({
//       success: true,
//       message: "PDF uploaded and processed successfully!",
//       filename: req.file.originalname,
//       fileSize: req.file.size,
//       totalPages: pages.length,
//       totalChunks: chunks.length,
//       chunks,
//     });
//   } catch (error) {
//     console.error("PDF processing failed:", error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to process PDF",
//     });
//   }
// }



import type { Request, Response } from "express";
import { extractPdfText } from "../services/pdf.service.js";
import { createChunks } from "../services/chunk.service.js";
import { savePdfFile } from "../services/document-storage.service.js";
import { saveDocument } from "../services/document-persistence.service.js";

export async function uploadDocument(req: Request, res: Response) {
  let storageKey: string | undefined;

  try {
    // 1. Check whether a file was uploaded
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please upload a PDF file.",
      });
      return;
    }

    // 2. Get the authenticated Clerk user ID
    const userId = res.locals.userId as string;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
      return;
    }

    // 3. Extract text from the PDF
    const pages = await extractPdfText(req.file.buffer);

    // 4. Create text chunks
    const chunks = createChunks(pages, 500, 100);

    if (chunks.length === 0) {
      res.status(400).json({
        success: false,
        message: "No readable text found in this PDF.",
      });
      return;
    }

    // 5. Save the original PDF
    storageKey = await savePdfFile(req.file);

    // 6. Save document, version and chunks in PostgreSQL
    const savedDocument = await saveDocument({
      userId,
      filename: req.file.originalname,
      storageKey,
      chunks,
    });

    // 7. Return success response
    res.status(201).json({
      success: true,
      message: "PDF uploaded and saved successfully!",
      ...savedDocument,
      totalPages: pages.length,
      fileSize: req.file.size,
    });
  } catch (error) {
    console.error("Document upload failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload and save document.",
    });
  }
}

