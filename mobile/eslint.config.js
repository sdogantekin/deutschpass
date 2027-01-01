const { defineConfig, globalIgnores } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  globalIgnores(["dist", "ios", "android", ".expo"]),
  expoConfig,
  {
    files: ["app/**", "src/**"],
    ignores: ["src/components/text.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          name: "react-native",
          importNames: ["Text"],
          message: "Use src/components/text.tsx, or the text is cut off after a change of the text size.",
        },
      ],
    },
  },
]);
