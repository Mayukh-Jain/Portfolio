import assert from "node:assert/strict";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const shotDir = path.join(root, "docs", "screenshots");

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
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const VIEWPORTS = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [844, 390],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);
  return candidates.find((p) => existsSync(p));
}

function startServer() {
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
      const stat = statSync(target);
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Content-Length": stat.size,
      });
      createReadStream(target).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function run() {
  if (!existsSync(path.join(distDir, "index.html"))) {
    throw new Error("dist/ not found. Run `npm run build` first.");
  }

  const playwright = await import("playwright-core");
  const executablePath = findBrowser();
  if (!executablePath) throw new Error("Chrome/Edge executable not found.");

  mkdirSync(shotDir, { recursive: true });
  const { server, origin } = await startServer();
  const browser = await playwright.chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--mute-audio"],
  });

  const errors = [];
  const results = [];
  function check(name, cond, detail = "") {
    results.push({ name, ok: Boolean(cond), detail });
    console.log(`  ${cond ? "PASS" : "FAIL"}: ${name}${detail ? ` (${detail})` : ""}`);
    if (!cond) errors.push(`${name}: ${detail}`);
  }

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    // Block external network requests (Formspree/LeetCode/fonts) so tests are deterministic.
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) {
        if (url.includes("/api/leetcode")) {
          route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
              data: {
                matchedUser: {
                  username: "jainmayukh",
                  profile: { ranking: 100000 },
                  submitStats: {
                    acSubmissionNum: [
                      { difficulty: "All", count: 0, submissions: 0 },
                      { difficulty: "Easy", count: 0, submissions: 0 },
                      { difficulty: "Medium", count: 0, submissions: 0 },
                      { difficulty: "Hard", count: 0, submissions: 0 },
                    ],
                  },
                  userCalendar: {
                    streak: 0,
                    totalActiveDays: 0,
                    submissionCalendar: "{}",
                  },
                },
                allQuestionsCount: [
                  { difficulty: "All", count: 3000 },
                  { difficulty: "Easy", count: 800 },
                  { difficulty: "Medium", count: 1600 },
                  { difficulty: "Hard", count: 600 },
                ],
                userContestRanking: null,
                userContestRankingHistory: [],
              },
            }),
          });
        } else {
          route.continue();
        }
      } else if (url.includes("formspree.io")) {
        route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
      } else {
        route.fulfill({ status: 204, body: "" });
      }
    });

    // 1. Load Cinematic Edition root URL
    await page.goto(`${origin}/`, { waitUntil: "networkidle" });
    await page.waitForSelector(".intro button", { timeout: 5000 }).catch(() => {});
    const skipBtn = await page.$(".intro button");
    if (skipBtn) await skipBtn.click();
    await page.waitForTimeout(1600);

    const cinTitle = await page.title();
    check("Cinematic default route title", cinTitle.includes("AI/ML Engineer"), cinTitle);

    // Ensure Classic assets are NOT loaded on initial Cinematic load
    const classicRequests = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((r) => r.name)
        .filter((u) => u.includes("/classic/") || u.includes("/previews/")),
    );
    check(
      "No inactive edition or preview videos loaded initially",
      classicRequests.length === 0,
      `found ${classicRequests.length}`,
    );

    // Screenshot: Cinematic homepage
    await page.screenshot({ path: path.join(shotDir, "cinematic-home.png") });

    // 2. Open Director's Cut selector via nav filmstrip button
    const trigger = page.locator(".headerEditionBtn");
    check("Filmstrip switcher button visible in nav", await trigger.isVisible());
    await trigger.click();
    await page.waitForSelector('.dc-overlay[role="dialog"].is-open', { timeout: 3000 });
    await page.waitForTimeout(1050);

    const nowPlaying = await page
      .locator('.dc-card[data-edition="cinematic"] .dc-card-status')
      .innerText();
    const viewClassic = await page
      .locator('.dc-card[data-edition="classic"] .dc-card-status')
      .innerText();
    check("Cinematic card marked NOW PLAYING", nowPlaying.includes("NOW PLAYING"), nowPlaying);
    check("Classic card marked VIEW EDITION", viewClassic.includes("VIEW EDITION"), viewClassic);

    await page.screenshot({ path: path.join(shotDir, "directors-cut-cinematic.png") });

    // 3. Escape closes selector and restores focus
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    check("Selector dismissed via Escape", (await page.locator(".dc-overlay").count()) === 0);

    // 4. Compass Easter egg in Dark-inspired Experience section
    await page.locator("#experience").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const compass = page.locator(".brassDial");
    check("Brass compass button accessible", await compass.isVisible());
    await compass.hover();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(shotDir, "experience-compass-hover.png") });

    await compass.click();
    await page.waitForSelector('.dc-overlay.is-open .dc-card[data-edition="classic"].is-emphasized', {
      timeout: 3000,
    });
    check("Compass opens selector with Classic emphasized", true);
    await page.waitForTimeout(450);

    // 5. Switch Cinematic → Classic via film-burn transition
    await Promise.all([
      page.waitForURL(`${origin}/classic/`, { timeout: 5000 }),
      page.locator('.dc-card[data-edition="classic"]').click(),
    ]);
    await page.waitForTimeout(1000);

    const clsTitle = await page.title();
    check("Switched to Classic Edition cleanly", clsTitle.includes("Classic Portfolio"), clsTitle);
    // Verify Classic preloader was skipped on edition switch
    const clsPreloaderVisible = await page
      .locator("text=Mayukh_SYSTEM_CORE_V4")
      .isVisible()
      .catch(() => false);
    check("Classic preloader skipped on edition switch", !clsPreloaderVisible);

    // Screenshot: Classic Edition
    await page.screenshot({ path: path.join(shotDir, "classic-home.png") });

    // Open selector from Classic dock button
    const clsTrigger = page.locator(".dc-trigger--classic");
    check("Reciprocal switcher button visible in Classic dock", await clsTrigger.isVisible());
    await clsTrigger.click();
    await page.waitForSelector('.dc-overlay.is-open', { timeout: 3000 });
    await page.waitForTimeout(1050);

    const clsPlaying = await page
      .locator('.dc-card[data-edition="classic"] .dc-card-status')
      .innerText();
    check("Classic card marked NOW PLAYING on Classic edition", clsPlaying.includes("NOW PLAYING"), clsPlaying);
    await page.screenshot({ path: path.join(shotDir, "directors-cut-classic.png") });

    // 6. Switch Classic → Cinematic and confirm preloader is NOT replayed
    await Promise.all([
      page.waitForURL(`${origin}/`, { timeout: 5000 }),
      page.locator('.dc-card[data-edition="cinematic"]').click(),
    ]);
    await page.waitForTimeout(950);
    const introReplayed = await page.locator(".intro").isVisible().catch(() => false);
    check("Cinematic preloader skipped when returning from Classic", !introReplayed);

    // 7. Direct refresh on /classic/
    await page.goto(`${origin}/classic/`, { waitUntil: "networkidle" });
    check("Direct load /classic/ returns Classic title", (await page.title()).includes("Classic Portfolio"));

    // 8. Responsive viewport checks (no horizontal overflow) on Cinematic
    for (const [w, h] of VIEWPORTS) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${origin}/?preview=1`, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      check(`No horizontal overflow at ${w}x${h}`, !overflow);
    }

    // Mobile screenshots (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${origin}/`, { waitUntil: "networkidle" });
    const mobSkip = await page.$(".intro button");
    if (mobSkip) await mobSkip.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(shotDir, "mobile-cinematic-home.png") });
    await page.locator(".headerEditionBtn").click();
    await page.waitForSelector(".dc-overlay.is-open", { timeout: 3000 });
    await page.waitForTimeout(1050);
    await page.screenshot({ path: path.join(shotDir, "mobile-directors-cut.png") });

    check("Zero uncaught page/console errors", consoleErrors.length === 0, consoleErrors.join(" | "));
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n[e2e] ${passed}/${results.length} checks passed.`);
  if (errors.length > 0) {
    console.error("\n[e2e] Failures:\n" + errors.map((e) => `  - ${e}`).join("\n"));
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("[e2e] ERROR:", err);
  process.exit(1);
});
