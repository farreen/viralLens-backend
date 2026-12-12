
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { uploadDocument } from "../controllers/documents.controller.js";

const router = Router();

router.post(
  "/upload-test",
  requireAuth,
  upload.single("file"),
  uploadDocument
);

export default router;
