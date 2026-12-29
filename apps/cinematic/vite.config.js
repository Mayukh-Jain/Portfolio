import terminal from "../../api/terminal.js";
import react from "@vitejs/plugin-react";
import { createReadStream, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { siteMetadata } from "../../scripts/site.mjs";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const previewsDir = path.join(repoRoot, "shared", "previews");
const classicDistDir = path.join(repoRoot, "dist", "classic");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
};

function serveFileWithRange(req, res, filePath) {
  const stat = statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  const range = req.headers.range;
  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": contentType,
    });
    createReadStream(filePath, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": stat.size,
    "Accept-Ranges": "bytes",
  });
  createReadStream(filePath).pipe(res);
}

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
        serveFileWithRange(req, res, filePath);
      });
    },
  };
}

// Ensures http://127.0.0.1:5173/classic/ also serves Classic Edition directly:
// proxies to Classic Vite dev server (5174) if running, otherwise serves dist/classic/.
function serveClassicEdition() {
  return {
    name: "serve-classic-edition",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || "/";
        const cleanPath = decodeURIComponent(rawUrl.split("?")[0]);
        if (cleanPath === "/classic") {
          res.writeHead(308, { Location: "/classic/" });
          res.end();
          return;
        }
        if (!cleanPath.startsWith("/classic/")) {
          return next();
        }

        const proxyReq = http.request(
          {
            hostname: "127.0.0.1",
            port: 5174,
            path: rawUrl,
            method: req.method,
            headers: { ...req.headers, host: "127.0.0.1:5174" },
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
            proxyRes.pipe(res, { end: true });
          },
        );
        proxyReq.on("error", () => {
          const rel = cleanPath.slice("/classic/".length);
          let filePath = path.join(classicDistDir, rel || "index.html");
          if (existsSync(filePath) && statSync(filePath).isDirectory()) {
            filePath = path.join(filePath, "index.html");
          }
          if (filePath.startsWith(classicDistDir) && existsSync(filePath) && statSync(filePath).isFile()) {
            serveFileWithRange(req, res, filePath);
            return;
          }
          res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Classic Edition dev server is not running. Run `npm run dev` (http://127.0.0.1:4170/) or `npm run build`.");
        });
        req.pipe(proxyReq, { end: true });
      });
    },
  };
}

export default defineConfig(() => {
  return {
    build: {
      rollupOptions: {
        input: {
          main: path.join(repoRoot, "apps/cinematic/index.html"),
          terminal: path.join(repoRoot, "apps/cinematic/terminal/index.html"),
        },
      },
    },
    plugins: [
      {
        name: "terminal-api",
        configureServer(server) {
          server.middlewares.use("/api/terminal", terminal);
        },
      },
      react(),
      serveSharedPreviews(),
      serveClassicEdition(),
      siteMetadata(),
    ],
  };
});
