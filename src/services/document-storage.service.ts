
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export async function savePdfFile(
  file: Express.Multer.File,
): Promise<string> {
  const uploadDirectory = path.join(process.cwd(), "uploads");

  await mkdir(uploadDirectory, { recursive: true });

  // Generate a unique filename instead of trusting the original filename.
  const storageKey = `${randomUUID()}.pdf`;

  const filePath = path.join(uploadDirectory, storageKey);

  await writeFile(filePath, file.buffer);

  // This key will be saved in PostgreSQL.
  return storageKey;
}
