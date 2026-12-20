import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { EDITIONS } from "../packages/edition-switcher/src/editions.js";
import { root, siteOrigin } from "./site.mjs";

// Only canonical document routes belong here. Preview media, query variants,
// fragment navigation and modal case studies are not separate pages.
export const routes = EDITIONS.map(({ id, href }) => ({
  href,
  inputs: [
    `apps/${id}/index.html`,
    `apps/${id}/src`,
    `apps/${id}/public`,
    `:(exclude)apps/${id}/public/sitemap.xml`,
    `:(exclude)apps/${id}/public/robots.txt`,
    "packages/edition-switcher/src",
    "apps/cinematic/public/MayukhJain.pdf",
    "apps/cinematic/public/mayukh-jain.jpg",
    ...(id === "classic" ? ["api/leetcode.js"] : []),
  ],
}));

export function lastModified(inputs, cwd = root) {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  try {
    const [commit, timestamp] = git(
      "log",
      "-1",
      "--format=%H %ct",
      "--",
      ...inputs,
    )
      .trim()
      .split(" ");
    const shallow = path.resolve(
      cwd,
      git("rev-parse", "--git-path", "shallow").trim(),
    );
    // A shallow boundary appears to have created every file in its tree.
    if (
      !commit ||
      (existsSync(shallow) && readFileSync(shallow, "utf8").includes(commit))
    )
      return null;
    let modified = Number(timestamp) * 1000;
    const changes = git(
      "status",
      "--porcelain=v1",
      "-z",
      "--no-renames",
      "-uall",
      "--",
      ...inputs,
    );
    for (const change of changes.split("\0").filter(Boolean)) {
      const file = path.join(cwd, change.slice(3));
      if (!existsSync(file)) return null;
      modified = Math.max(modified, statSync(file).mtimeMs);
    }
    return new Date(modified).toISOString().slice(0, 10);
  } catch {
    // Source archives may have no Git metadata. Never substitute the build date.
    return null;
  }
}

export function generateSitemap(
  dist,
  origin = siteOrigin(),
  modified = lastModified,
) {
  const entries = routes.map(({ href, inputs }) => {
    const url = new URL(href, origin);
    if (
      url.origin !== origin ||
      url.search ||
      url.hash ||
      /\/previews?\//.test(url.pathname)
    ) {
      throw new Error(`Invalid sitemap route: ${href}`);
    }
    const date = modified(inputs);
    const lastmod = date ? `\n    <lastmod>${date}</lastmod>` : "";
    return `  <url>\n    <loc>${url.href}</loc>${lastmod}\n  </url>`;
  });
  writeFileSync(
    path.join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`,
  );
  writeFileSync(
    path.join(dist, "robots.txt"),
    `User-agent: *
Allow: /
Disallow: /*?preview=1
Disallow: /*&preview=1

Sitemap: ${origin}/sitemap.xml
`,
  );
}
