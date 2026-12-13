import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  engine: "classic",
  datasource: {
    url:
      (globalThis as any).process?.env?.DATABASE_URL ||
      "postgresql://dummy:dummy@localhost:5432/dummy",
  },
});