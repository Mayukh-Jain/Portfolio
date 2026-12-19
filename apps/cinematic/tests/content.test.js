import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { elements, types } from "../src/data/elements.js";

const { projects, experience } = JSON.parse(
  readFileSync(new URL("../src/data/profile.json", import.meta.url)),
);
test("every project has all three screenshot sizes, with exact filename casing", () => {
  const files = new Set(
    readdirSync(new URL("../public/shots/", import.meta.url)),
  );
  for (const { image } of projects) {
    for (const suffix of ["", "-card", "-thumb"])
      assert.ok(files.has(image + suffix + ".webp"), image + suffix);
  }
});
test("skills and project filters agree", () => {
  const ids = new Set(elements.map(([id]) => id));
  assert.equal(ids.size, elements.length);
  assert.equal(ids.size, types.length * 6);
  assert.deepEqual(new Set(projects.flatMap((p) => p.elements)), ids);
});
test("the three timeline nodes have dates, roles and titles", () => {
  assert.equal(Object.keys(experience).length, 3);
  for (const item of Object.values(experience))
    assert.ok(item.title && item.role && item.date && item.marker);
});
