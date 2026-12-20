import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getAllPages } from "../src/pages.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pages = getAllPages();

for (const page of pages) {
  const file = path.join(root, page.file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page.html, "utf8");
}

console.log(`Generated ${pages.length} static pages: ${pages.map((p) => p.file).join(", ")}`);
