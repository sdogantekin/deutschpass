import { defineConfig } from "vitest/config";
import { defineContentFacts } from "./scripts/content-facts.ts";

export default defineConfig({
  define: defineContentFacts(),
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
  },
});
