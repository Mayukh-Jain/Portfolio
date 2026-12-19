export const TRANSITION_KEY = "mj_directors_cut_transition";
const TRANSITION_TTL_MS = 10000;

export const EDITIONS = [
  {
    id: "cinematic",
    number: "01",
    tag: "CINEMATIC",
    title: "Cinematic Edition",
    subtitle: "Interactive stories",
    href: "/",
    previewWebm: "/previews/cinematic.webm",
    previewPoster: "/previews/cinematic-poster.webp",
    previewAlt: "Animated preview of the Cinematic Edition portfolio featuring the Rorschach inkblot and evidence board",
  },
  {
    id: "classic",
    number: "02",
    tag: "CLASSIC",
    title: "Classic Edition",
    subtitle: "Professional overview",
    href: "/classic/",
    previewWebm: "/previews/classic.webm",
    previewPoster: "/previews/classic-poster.webp",
    previewAlt: "Animated preview of the Classic Edition portfolio featuring the monochrome hero and project list",
  },
];

export function isPreviewMode() {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get("preview") === "1";
  } catch {
    return false;
  }
}

export function writeTransitionMarker(fromEdition, toEdition) {
  if (typeof window === "undefined") return;
  try {
    const payload = JSON.stringify({
      from: fromEdition,
      to: toEdition,
      timestamp: Date.now(),
    });
    window.sessionStorage.setItem(TRANSITION_KEY, payload);
  } catch {
    // sessionStorage unavailable (e.g., private browsing restriction); fail gracefully.
  }
}

export function readTransitionMarker() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(TRANSITION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.timestamp !== "number" ||
      Date.now() - parsed.timestamp > TRANSITION_TTL_MS
    ) {
      window.sessionStorage.removeItem(TRANSITION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearTransitionMarker() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(TRANSITION_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function hasIncomingTransition(targetEdition) {
  const marker = readTransitionMarker();
  return Boolean(marker && (!targetEdition || marker.to === targetEdition));
}

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
