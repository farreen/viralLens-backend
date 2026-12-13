
import { Router } from "express";
import { askDocumentController } from "../controllers/chat.controller.ts";
import { requireAuth } from "../middleware/auth.ts";

const router = Router();

router.post(
  "/documents/:documentId/chat",
  requireAuth,
  askDocumentController,
);

export default router;
