import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { routes } from "./sitemap.mjs";
import { siteOrigin } from "./site.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");

const requiredFiles = [
  "index.html",
  "favicon.svg",
  "mayukh-jain.jpg",
  "MayukhJain.pdf",
  "robots.txt",
  "sitemap.xml",
  "classic/index.html",
  "classic/logo.webp",
];

const previewFiles = [
  "previews/cinematic-poster.webp",
  "previews/classic-poster.webp",
  "previews/cinematic.webm",
  "previews/classic.webm",
];

let failed = false;

console.log("[verify] Checking required dist/ artifacts...");
for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  if (!existsSync(full)) {
    console.error(`  MISSING: dist/${rel}`);
    failed = true;
  } else {
    const kb = (statSync(full).size / 1024).toFixed(1);
    console.log(`  OK: dist/${rel} (${kb} KB)`);
  }
}

const origin = siteOrigin();
const sitemap = readFileSync(path.join(distDir, "sitemap.xml"), "utf8");
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
if (locations.length !== routes.length || !readFileSync(path.join(distDir, "robots.txt"), "utf8").includes(`Sitemap: ${origin}/sitemap.xml`)) {
  throw new Error("Sitemap or robots.txt does not match the production routes");
}
for (const { href } of routes) {
  const html = readFileSync(path.join(distDir, href, "index.html"), "utf8");
  const canonical = origin + href;
  if (!locations.includes(canonical) || !html.includes(`rel="canonical" href="${canonical}"`)) {
    throw new Error(`Missing or inconsistent canonical URL: ${canonical}`);
  }
}

console.log("[verify] Checking edition preview media...");
for (const rel of previewFiles) {
  const full = path.join(distDir, rel);
  if (!existsSync(full)) {
    console.warn(`  WARN (run npm run generate:previews): dist/${rel}`);
  } else {
    const kb = (statSync(full).size / 1024).toFixed(1);
    console.log(`  OK: dist/${rel} (${kb} KB)`);
  }
}

// Ensure Classic index.html resolves scripts/styles from /classic/assets/
const classicHtmlPath = path.join(distDir, "classic", "index.html");
if (existsSync(classicHtmlPath)) {
  const html = readFileSync(classicHtmlPath, "utf8");
  if (!html.includes("/classic/assets/")) {
    console.error("  ERROR: dist/classic/index.html does not reference /classic/assets/ — check base path!");
    failed = true;
  }
  if (/src="\/assets\/|href="\/assets\//.test(html)) {
    console.error("  ERROR: dist/classic/index.html contains root-relative /assets/ URL that would collide with Cinematic Edition!");
    failed = true;
  }
}

// Ensure Cinematic index.html does not accidentally load /classic/assets/
const cinematicHtmlPath = path.join(distDir, "index.html");
if (existsSync(cinematicHtmlPath)) {
  const html = readFileSync(cinematicHtmlPath, "utf8");
  if (html.includes("/classic/assets/")) {
    console.error("  ERROR: dist/index.html unexpectedly references /classic/assets/!");
    failed = true;
  }
}

// Ensure vercel serverless function exists for Classic LeetCode section
const leetcodeApi = path.join(root, "api", "leetcode.js");
if (!existsSync(leetcodeApi)) {
  console.warn("  WARN: api/leetcode.js not found.");
} else {
  console.log("  OK: api/leetcode.js");
}

if (failed) {
  console.error("\n[verify] Verification FAILED.");
  process.exit(1);
}
console.log("\n[verify] Verification PASSED.");
