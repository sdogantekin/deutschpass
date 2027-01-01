module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/tests/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    // Shared files must get the packages of the app, as in metro.config.js.
    "^(react|react-native|i18next|expo-localization|expo-sqlite|@babel/runtime)(/.*)?$":
      "<rootDir>/node_modules/$1$2",
    // Jest does not know require.context.
    "/deck-files$": "<rootDir>/tests/deck-files.ts",
    "/tip-files$": "<rootDir>/tests/tip-files.ts",
  },
};
