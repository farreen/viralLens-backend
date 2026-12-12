
import { Router } from "express";
import { askDocumentController } from "../controllers/chat.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post(
  "/documents/:documentId/chat",
  requireAuth,
  askDocumentController,
);

export default router;
