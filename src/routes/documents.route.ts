
import { Router } from "express";
import { requireAuth } from "../middleware/auth.ts";
import { upload } from "../middleware/upload.ts";
import { uploadDocument } from "../controllers/documents.controller.ts";

const router = Router();

router.post(
  "/upload",
  requireAuth,
  upload.single("file"),
  uploadDocument
);

export default router;
