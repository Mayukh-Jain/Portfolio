import { loadEnv } from "vite";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));

export function siteOrigin(mode = "production") {
  const value =
    process.env.VITE_SITE_URL ||
    loadEnv(mode, root).VITE_SITE_URL ||
    loadEnv(mode, root + "apps/cinematic").VITE_SITE_URL ||
    "https://mayukhjain.vercel.app";
  const url = new URL(value);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error("VITE_SITE_URL must be an HTTP(S) site origin");
  }
  return url.origin;
}

export function siteMetadata() {
  let origin;
  return {
    name: "portfolio-origin",
    configResolved(config) {
      origin = siteOrigin(config.mode);
    },
    transformIndexHtml(html) {
      return html.replaceAll("__SITE__", origin);
    },
  };
}
