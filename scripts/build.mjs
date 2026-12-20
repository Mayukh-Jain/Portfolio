import { spawnSync } from "node:child_process";
import { generateSitemap } from "./sitemap.mjs";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const cinematicDist = path.join(root, "apps", "cinematic", "dist");
const classicDist = path.join(root, "apps", "classic", "dist");
const previewsSrc = path.join(root, "shared", "previews");
const previewsDest = path.join(distDir, "previews");

function runWorkspaceBuild(workspace) {
  console.log(`\n[build] Building ${workspace}...`);
  const cmd = process.platform === "win32" ? "npm.cmd" : "npm";
  const result = spawnSync(cmd, ["run", "build", "--workspace", workspace], {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    console.error(`[build] Failed while building ${workspace}.`);
    process.exit(result.status ?? 1);
  }
}

runWorkspaceBuild("@portfolio/cinematic");
runWorkspaceBuild("@portfolio/classic");

console.log("\n[build] Assembling unified dist/ output...");
rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

if (!existsSync(cinematicDist)) {
  throw new Error(`Missing Cinematic build output: ${cinematicDist}`);
}
if (!existsSync(classicDist)) {
  throw new Error(`Missing Classic build output: ${classicDist}`);
}

cpSync(cinematicDist, distDir, { recursive: true });
cpSync(classicDist, path.join(distDir, "classic"), { recursive: true });

if (existsSync(previewsSrc)) {
  mkdirSync(previewsDest, { recursive: true });
  cpSync(previewsSrc, previewsDest, { recursive: true });
  console.log("[build] Copied shared edition previews to dist/previews/");
} else {
  console.warn("[build] Warning: shared/previews/ directory not found.");
}

generateSitemap(distDir);

// Also verify the assembled build right away.
const verify = spawnSync(process.execPath, [path.join(root, "scripts", "verify-build.mjs")], {
  cwd: root,
  stdio: "inherit",
});
if (verify.status !== 0) {
  process.exit(verify.status ?? 1);
}

console.log("\n[build] Unified build complete -> dist/");
