import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { clerkMiddleware, getAuth } from "@clerk/express";
import { requireAuth } from "./middleware/auth.js";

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

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
