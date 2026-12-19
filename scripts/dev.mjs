import { spawn } from "node:child_process";
import { createReadStream, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const previewsDir = path.join(root, "shared", "previews");

const PROXY_PORT = Number(process.env.PORT || 4170);
const CINEMATIC_PORT = 5173;
const CLASSIC_PORT = 5174;

const MIME = {
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

function startDevServer(workspace, port) {
  const cmd = process.platform === "win32" ? "npm.cmd" : "npm";
  return spawn(
    cmd,
    ["run", "dev", "--workspace", workspace, "--", "--port", String(port), "--strictPort", "--host", "127.0.0.1"],
    { cwd: root, stdio: "inherit", shell: process.platform === "win32" },
  );
}

const cinematic = startDevServer("@portfolio/cinematic", CINEMATIC_PORT);
const classic = startDevServer("@portfolio/classic", CLASSIC_PORT);

function proxyHttp(req, res, targetPort) {
  const options = {
    hostname: "127.0.0.1",
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: { ...req.headers, host: `127.0.0.1:${targetPort}` },
  };
  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });
  proxyReq.on("error", () => {
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "text/plain" });
      res.end("Waiting for Vite dev server...");
    }
  });
  req.pipe(proxyReq, { end: true });
}

const server = http.createServer((req, res) => {
  const url = req.url || "/";
  const cleanPath = decodeURIComponent(url.split("?")[0]);

  if (cleanPath === "/classic") {
    res.writeHead(308, { Location: "/classic/" });
    res.end();
    return;
  }

  // Serve shared/previews directly in dev with HTTP Range support for smooth WebM looping.
  if (cleanPath.startsWith("/previews/")) {
    const filePath = path.join(previewsDir, cleanPath.slice("/previews/".length));
    if (filePath.startsWith(previewsDir) && existsSync(filePath) && statSync(filePath).isFile()) {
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
      return;
    }
  }

  if (cleanPath.startsWith("/classic/") || cleanPath.startsWith("/leetcode-api")) {
    proxyHttp(req, res, CLASSIC_PORT);
    return;
  }

  proxyHttp(req, res, CINEMATIC_PORT);
});

server.listen(PROXY_PORT, "127.0.0.1", () => {
  console.log(`\n  Director's Cut single-origin dev proxy:`);
  console.log(`  ➜  Cinematic: http://127.0.0.1:${PROXY_PORT}/`);
  console.log(`  ➜  Classic:   http://127.0.0.1:${PROXY_PORT}/classic/\n`);
});

function cleanup() {
  server.close();
  cinematic.kill();
  classic.kill();
  process.exit(0);
}
process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
