import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export interface StorageDriver {
  /** Saves a file and returns its public URL path (e.g. "/uploads/photos/abc.jpg"). */
  save(buffer: Buffer, originalName: string, subdir: string): Promise<string>;
}

const UPLOADS_ROOT = path.join(process.cwd(), "uploads");

class LocalDiskStorage implements StorageDriver {
  async save(buffer: Buffer, originalName: string, subdir: string): Promise<string> {
    const ext = path.extname(originalName).toLowerCase();
    const filename = `${randomUUID()}${ext}`;
    const dir = path.join(UPLOADS_ROOT, subdir);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), buffer);
    return `/uploads/${subdir}/${filename}`;
  }
}

// Swap this for an S3-compatible driver later without touching call sites.
export const storage: StorageDriver = new LocalDiskStorage();

export { UPLOADS_ROOT };
