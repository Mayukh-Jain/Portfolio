import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { elements, types } from "../src/data/elements.js";
import { caseStudies } from "../src/data/caseStudies.js";

const { projects, experience } = JSON.parse(
  readFileSync(new URL("../src/data/profile.json", import.meta.url)),
);
test("every project has a sourced four-act case study and complete diagram", () => {
  for (const { image } of projects) {
    const study = caseStudies[image];
    assert.ok(study?.problem && study.challenge && study.result, image);
    assert.match(study.revision, /^[a-f0-9]{40}$/);
    assert.ok(study.sources.length && study.flows.length);
    for (const flow of study.flows) assert.equal(flow.length, 4);
  }
});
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
