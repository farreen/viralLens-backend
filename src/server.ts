import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import { requireAuth } from "./middleware/auth.js";
import documentsRoutes from "./routes/documents.route.js";
import chatRoutes from "./routes/chat.routes.js";

const app = express();
const PORT = process.env.PORT || 5000;

const frontendUrl = process.env.FRONTEND_URL;

const allowedOrigins = [
  "http://localhost:3000",
  ...(frontendUrl ? [frontendUrl.replace(/\/$/, "")] : []),
];

// CORS must run before Clerk middleware
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Clerk middleware
app.use(
  clerkMiddleware({
    authorizedParties: allowedOrigins,
  })
);

app.use(express.json());

app.get("/api/me", requireAuth, (req, res) => {
  res.json({
    success: true,
    userId: res.locals.userId,
  });
});

app.use("/api/documents", documentsRoutes);
app.use("/api", chatRoutes);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ViralLens backend is running!",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
