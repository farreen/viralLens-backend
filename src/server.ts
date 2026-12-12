import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { clerkMiddleware, getAuth } from "@clerk/express";
import { requireAuth } from "./middleware/auth.js";
import { upload } from "./middleware/upload.js";
import { extractPdfText } from "./services/pdf.service.js";
import { createChunks } from "./services/chunk.service.js";
dotenv.config();

const app = express();

// Clerk middleware first
app.use(
  clerkMiddleware({
    authorizedParties: ["http://localhost:3000"],
  })
);

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());

// Public API
app.get("/api/health", (req, res) => {
    console.log("vaaa", req)
  res.json({
    success: true,
    message: "ViralLens API is running!",
  });
});

// Temporary authentication debugging route
app.get("/api/auth-debug", (req, res) => {
  const auth = getAuth(req);

  res.json({
    isAuthenticated: auth.isAuthenticated,
    userId: auth.userId,
  });
});

// Protected API
app.get("/api/me", requireAuth, (req, res) => {
  res.json({
    success: true,
    userId: res.locals.userId,
  });
});

app.post(
  "/api/documents/upload-test",
  requireAuth,
  upload.single("file"),
  async (req, res) => {
    console.log("file_data", req)
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a PDF file",
        });
      }

      const pages = await extractPdfText(req.file.buffer);
      // Divide extracted PDF text into smaller chunks
      const chunks = createChunks(pages, 500, 100);
      res.json({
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
);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
