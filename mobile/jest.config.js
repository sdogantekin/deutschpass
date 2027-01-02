module.exports = {
  preset: "jest-expo",
  // Gestures and movements without a phone, as the docs of the packages say.
  resolver: "react-native-worklets/jest/resolver",
  setupFiles: ["react-native-gesture-handler/jestSetup"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  testTimeout: 30_000, // the first test of a run also waits for Babel
  testMatch: ["<rootDir>/tests/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    // Shared files must get the packages of the app, as in metro.config.js.
    "^(react|react-native|i18next|expo-localization|expo-sqlite|@babel/runtime)(/.*)?$":
      "<rootDir>/node_modules/$1$2",
    // Only a phone has these.
    "^expo-notifications$": "<rootDir>/tests/fake-notifications.ts",
    "^expo-audio$": "<rootDir>/tests/fake-audio.ts",
    "^expo-store-review$": "<rootDir>/tests/fake-store-review.ts",
    // Jest does not know require.context.
    "/deck-files$": "<rootDir>/tests/deck-files.ts",
    "/tip-files$": "<rootDir>/tests/tip-files.ts",
    "/audio-files$": "<rootDir>/tests/audio-files.ts",
    "/text-files$": "<rootDir>/tests/text-files.ts",
    "/question-images$": "<rootDir>/tests/question-images.ts",
  },
};
