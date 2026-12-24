import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { defineContentFacts } from "./scripts/content-facts.ts";

export default defineConfig({
  define: defineContentFacts(),
  plugins: [tailwindcss(), reactRouter()],
});
