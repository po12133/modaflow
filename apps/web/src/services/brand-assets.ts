import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

/** Reads an image from public/brand whether the server runs from apps/web (dev) or the monorepo root (standalone). */
export async function brandAssetDataUrl(file: string): Promise<string | null> {
  for (const base of [path.join(process.cwd(), "public"), path.join(process.cwd(), "apps/web/public")]) {
    try {
      const bytes = await readFile(path.join(base, "brand", file));
      return `data:image/png;base64,${bytes.toString("base64")}`;
    } catch {
      continue;
    }
  }
  return null;
}
