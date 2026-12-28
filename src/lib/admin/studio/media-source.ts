import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import type { LocalAsset } from "./media-model";

let cached: Promise<LocalAsset[]> | undefined;
async function scanAssets(): Promise<LocalAsset[]> {
  const root = path.join(process.cwd(),"public","assets");
  const result: LocalAsset[] = [];
  async function walk(dir: string, parts: string[]) {
    for (const entry of await readdir(dir,{ withFileTypes: true })) {
      const next = [...parts,entry.name];
      const full = path.join(dir,entry.name);
      if (entry.isDirectory()) {
        if (next[0] !== "fonts") await walk(full,next);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        const type = [".jpg",".jpeg",".png",".webp",".avif",".gif",".svg"].includes(ext) ? "image" :
          [".mp4",".webm",".mov"].includes(ext) ? "video" : null;
        if (type) result.push({ path: "/assets/" + next.join("/"), name: entry.name, group: parts[0] ?? "root", type,
          bytes: (await stat(full)).size, alt: "" });
      }
    }
  }
  await walk(root,[]);
  return result.sort((a,b) => a.path.localeCompare(b.path));
}
export function localAssets() { return cached ??= scanAssets(); }
