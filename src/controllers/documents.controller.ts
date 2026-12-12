import type { Request, Response } from "express";
import { extractPdfText } from "../services/pdf.service.js";
import { createChunks } from "../services/chunk.service.js";

export async function uploadDocument(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please upload a PDF file",
      });
      return;
    }

    const pages = await extractPdfText(req.file.buffer);
    const chunks = createChunks(pages, 500, 100);

    res.status(200).json({
      success: true,
      message: "PDF uploaded and processed successfully!",
      filename: req.file.originalname,
      fileSize: req.file.size,
      totalPages: pages.length,
      totalChunks: chunks.length,
      chunks,
    });
  } catch (error) {
    console.error("PDF processing failed:", error);

    res.status(500).json({
      success: false,
      message: "Failed to process PDF",
    });
  }
}
