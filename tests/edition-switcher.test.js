import test from "node:test";
import assert from "node:assert/strict";
import {
  EDITIONS,
  TRANSITION_KEY,
  clearTransitionMarker,
  hasIncomingTransition,
  isPreviewMode,
  readTransitionMarker,
  writeTransitionMarker,
} from "../packages/edition-switcher/src/editions.js";

function installMockWindow({ search = "" } = {}) {
  const store = new Map();
  globalThis.window = {
    location: { search },
    sessionStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    matchMedia: () => ({ matches: false }),
  };
  return store;
}

test("defines both Cinematic and Classic editions with origin-relative paths", () => {
  assert.equal(EDITIONS.length, 2);
  assert.equal(EDITIONS[0].id, "cinematic");
  assert.equal(EDITIONS[0].href, "/");
  assert.equal(EDITIONS[1].id, "classic");
  assert.equal(EDITIONS[1].href, "/classic/");
  for (const ed of EDITIONS) {
    assert.ok(ed.previewWebm.startsWith("/previews/"));
    assert.ok(ed.previewPoster.startsWith("/previews/"));
  }
});

test("writes, reads, validates, and clears transition marker", () => {
  installMockWindow();
  assert.equal(hasIncomingTransition("classic"), false);
  writeTransitionMarker("cinematic", "classic");
  const marker = readTransitionMarker();
  assert.equal(marker.from, "cinematic");
  assert.equal(marker.to, "classic");
  assert.equal(hasIncomingTransition("classic"), true);
  assert.equal(hasIncomingTransition("cinematic"), false);
  clearTransitionMarker();
  assert.equal(hasIncomingTransition("classic"), false);
  delete globalThis.window;
});

test("expires stale transition markers automatically", () => {
  const store = installMockWindow();
  store.set(
    TRANSITION_KEY,
    JSON.stringify({ from: "cinematic", to: "classic", timestamp: Date.now() - 20000 }),
  );
  assert.equal(readTransitionMarker(), null);
  assert.equal(store.has(TRANSITION_KEY), false);
  delete globalThis.window;
});

test("detects preview query parameter accurately", () => {
  installMockWindow({ search: "?preview=1" });
  assert.equal(isPreviewMode(), true);
  installMockWindow({ search: "" });
  assert.equal(isPreviewMode(), false);
  delete globalThis.window;
});
