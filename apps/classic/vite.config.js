import react from "@vitejs/plugin-react";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { siteMetadata } from "../../scripts/site.mjs";

const previewsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../shared/previews",
);

const MIME = {
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

function serveSharedPreviews() {
  return {
    name: "serve-shared-previews",
    configureServer(server) {
      server.middlewares.use("/previews", (req, res, next) => {
        const clean = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "");
        const filePath = path.join(previewsDir, clean);
        if (!filePath.startsWith(previewsDir) || !existsSync(filePath) || !statSync(filePath).isFile()) {
          return next();
        }
        const stat = statSync(filePath);
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          "Content-Type": MIME[ext] || "application/octet-stream",
          "Content-Length": stat.size,
          "Accept-Ranges": "bytes",
        });
        createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  base: "/classic/",
  plugins: [react(), serveSharedPreviews(), siteMetadata()],
  server: {
    proxy: {
      "/leetcode-api": {
        target: "https://leetcode.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/leetcode-api/, "/graphql"),
      },
    },
  },
});
