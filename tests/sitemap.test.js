import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { generateSitemap, lastModified, routes } from "../scripts/sitemap.mjs";

function fixture(t) {
  const dir = mkdtempSync(path.join(tmpdir(), "portfolio-sitemap-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("only production pages are listed, even when preview assets exist", (t) => {
  const dir = fixture(t);
  mkdirSync(path.join(dir, "previews"));
  writeFileSync(path.join(dir, "previews/index.html"), "");
  generateSitemap(dir, "https://example.org", () => null);
  const xml = readFileSync(path.join(dir, "sitemap.xml"), "utf8");
  assert.deepEqual(
    [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
    ["https://example.org/", "https://example.org/classic/"],
  );
  assert.ok(!xml.includes("lastmod"));
  assert.ok(
    readFileSync(path.join(dir, "robots.txt"), "utf8").includes(
      "Sitemap: https://example.org/sitemap.xml",
    ),
  );
});

test("edition and shared content advance only the corresponding dates", (t) => {
  const cwd = fixture(t);
  const git = (...args) => execFileSync("git", args, { cwd, stdio: "pipe" });
  git("init");
  const dates = () => routes.map(({ inputs }) => lastModified(inputs, cwd));
  function change(file, day) {
    const target = path.join(cwd, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, day);
    git("add", file);
    const date = day + "T12:00:00Z";
    execFileSync(
      "git",
      [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.org",
        "commit",
        "--no-gpg-sign",
        "-m",
        day,
      ],
      {
        cwd,
        env: {
          ...process.env,
          GIT_COMMITTER_DATE: date,
          GIT_AUTHOR_DATE: date,
        },
      },
    );
  }
  change("apps/cinematic/src/data/profile.json", "2025-01-01");
  change("apps/classic/index.html", "2025-01-02");
  change("shared/previews/index.html", "2025-01-03");
  assert.deepEqual(dates(), ["2025-01-01", "2025-01-02"]);
  change("packages/edition-switcher/src/editions.js", "2025-01-04");
  assert.deepEqual(dates(), ["2025-01-04", "2025-01-04"]);
});
