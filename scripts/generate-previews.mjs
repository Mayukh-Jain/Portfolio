import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { createReadStream } from "node:fs";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const outDir = path.join(root, "shared", "previews");
const tempDir = path.join(root, ".preview-tmp");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
};

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);

  return candidates.find((p) => existsSync(p));
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || "/").split("?")[0]);
      if (clean === "/classic") {
        res.writeHead(308, { Location: "/classic/" });
        res.end();
        return;
      }
      let target = path.join(distDir, clean);
      if (existsSync(target) && statSync(target).isDirectory()) {
        target = path.join(target, "index.html");
      }
      if (!existsSync(target) || !statSync(target).isFile()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      createReadStream(target).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function smoothScrollTo(page, targetY, durationMs = 1200) {
  await page.evaluate(
    async ({ y, duration }) => {
      const startY = window.scrollY;
      const diff = y - startY;
      const start = performance.now();
      return new Promise((resolve) => {
        function step(now) {
          const t = Math.min(1, (now - start) / duration);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          window.scrollTo({ top: startY + diff * eased, behavior: "instant" });
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });
    },
    { y: targetY, duration: durationMs },
  );
}

async function main() {
  if (!existsSync(path.join(distDir, "index.html"))) {
    throw new Error("dist/ not found. Run `npm run build` before generating previews.");
  }

  let playwright;
  try {
    playwright = await import("playwright-core");
  } catch {
    throw new Error(
      "playwright-core is not installed. Run `npm install -D playwright-core` at the repo root and retry.",
    );
  }

  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    throw new Error("No local Chrome/Edge/Chromium executable found. Set CHROME_PATH and retry.");
  }

  mkdirSync(outDir, { recursive: true });
  rmSync(tempDir, { recursive: true, force: true });
  mkdirSync(tempDir, { recursive: true });

  const { server, origin } = await startStaticServer();
  console.log(`[previews] Serving dist/ at ${origin}`);
  console.log(`[previews] Using browser: ${executablePath}`);

  const browser = await playwright.chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--mute-audio"],
  });

  const viewport = { width: 1280, height: 720 };

  try {
    // 1. Record Cinematic Edition (real Rorschach → Evidence Board → Projects)
    console.log("[previews] Recording Cinematic Edition preview...");
    const cinCtx = await browser.newContext({
      viewport,
      recordVideo: { dir: path.join(tempDir, "cinematic"), size: viewport },
      reducedMotion: "no-preference",
    });
    const cinPage = await cinCtx.newPage();
    await cinPage.goto(`${origin}/?preview=1`, { waitUntil: "networkidle" });
    await wait(1600);

    // Capture crisp WebP poster of the Rorschach homepage once ink reveals silhouette.
    await cinPage.screenshot({
      path: path.join(outDir, "cinematic-poster.webp"),
      type: "webp",
      quality: 84,
    });

    // Brief interactive ink gesture & splash.
    await cinPage.mouse.move(460, 340, { steps: 14 });
    await wait(250);
    await cinPage.mouse.move(780, 360, { steps: 18 });
    await cinPage.mouse.click(640, 360);
    await wait(700);

    // Smoothly scroll into Detective Evidence Board (#about).
    await smoothScrollTo(cinPage, 720, 1400);
    await wait(1100);

    // Scroll into Alchemist's Table (#skills) and Vertigo gallery (#projects).
    await smoothScrollTo(cinPage, 1440, 1100);
    await wait(900);
    await smoothScrollTo(cinPage, 2160, 1100);
    await wait(1100);

    const cinVideo = cinPage.video();
    await cinCtx.close();
    const cinPath = await cinVideo.path();
    const cinDest = path.join(outDir, "cinematic.webm");
    const { copyFileSync } = await import("node:fs");
    copyFileSync(cinPath, cinDest);
    console.log(
      `[previews] Saved shared/previews/cinematic.webm (${(statSync(cinDest).size / 1024).toFixed(0)} KB)`,
    );

    // 2. Record Classic Edition (real Hero → About → Featured → Projects)
    console.log("[previews] Recording Classic Edition preview...");
    const clsCtx = await browser.newContext({
      viewport,
      recordVideo: { dir: path.join(tempDir, "classic"), size: viewport },
      reducedMotion: "no-preference",
    });
    const clsPage = await clsCtx.newPage();
    await clsPage.goto(`${origin}/classic/?preview=1`, { waitUntil: "networkidle" });
    await wait(1400);

    // Capture crisp WebP poster of Classic hero.
    await clsPage.screenshot({
      path: path.join(outDir, "classic-poster.webp"),
      type: "webp",
      quality: 84,
    });

    // Smoothly scroll down through Classic's sections.
    await smoothScrollTo(clsPage, 780, 1300);
    await wait(850);
    await smoothScrollTo(clsPage, 1650, 1300);
    await wait(950);
    await smoothScrollTo(clsPage, 2600, 1200);
    await wait(950);
    await smoothScrollTo(clsPage, 3600, 1200);
    await wait(950);

    const clsVideo = clsPage.video();
    await clsCtx.close();
    const clsPath = await clsVideo.path();
    const clsDest = path.join(outDir, "classic.webm");
    copyFileSync(clsPath, clsDest);
    console.log(
      `[previews] Saved shared/previews/classic.webm (${(statSync(clsDest).size / 1024).toFixed(0)} KB)`,
    );
  } finally {
    await browser.close();
    server.close();
    rmSync(tempDir, { recursive: true, force: true });
  }

  console.log("[previews] All previews generated in shared/previews/.");
  console.log("[previews] Run `npm run build` to copy updated previews into dist/previews/.");
}

main().catch((err) => {
  console.error("[previews] ERROR:", err.message);
  process.exit(1);
});
