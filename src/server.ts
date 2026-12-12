import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { clerkMiddleware, getAuth } from "@clerk/express";
import { requireAuth } from "./middleware/auth.js";
import documentsRoutes from "./routes/documents.route.js";
import chatRoutes from "./routes/chat.routes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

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

// Protected API
app.get("/api/me", requireAuth, (req, res) => {
  res.json({
    success: true,
    userId: res.locals.userId,
  });
});

// Document APIs
app.use("/api/documents", documentsRoutes);
app.use("/api", chatRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
