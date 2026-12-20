import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));
const skipped = new Set(["node_modules", "dist", "public", "src", "scripts", ".git"]);

function collectHtml(dir, base = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!base && skipped.has(entry.name)) continue;
      files.push(...collectHtml(path.join(dir, entry.name), path.join(base, entry.name)));
    } else if (entry.name.endsWith(".html")) {
      files.push(path.join(base, entry.name));
    }
  }
  return files;
}

const inputs = collectHtml(root).map((file) => path.join(root, file));

export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
  build: {
    target: "es2020",
    rollupOptions: {
      input: inputs,
    },
  },
  appType: "mpa",
});
