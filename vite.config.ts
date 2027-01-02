import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { defineContentFacts } from "./scripts/content-facts.ts";
import { serveAudio } from "./scripts/serve-audio.ts";

export default defineConfig({
  define: defineContentFacts(),
  // Only these variables get into the public site. Vercel does not like "VITE_" (D73).
  envPrefix: ["ANALYTICS_ENABLED", "POSTHOG_KEY"],
  plugins: [tailwindcss(), reactRouter(), serveAudio()],
});
