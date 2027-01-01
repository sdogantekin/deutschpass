import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Deutschpass",
  slug: "deutschpass",
  version: "1.0.0",
  scheme: "deutschpass",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  icon: "./assets/icon.png",
  ios: {
    bundleIdentifier: "com.sdogantekin.deutschpass",
    supportsTablet: false,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      // So that the dialogs of iOS are in the language of the phone.
      CFBundleLocalizations: ["en", "tr"],
    },
  },
  android: {
    package: "com.sdogantekin.deutschpass",
    adaptiveIcon: {
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundColor: "#fdfcf9",
    },
  },
  // The paths in tsconfig.json are only for types. Metro has its own way (metro.config.js).
  experiments: { tsconfigPaths: false },
  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash.png",
        imageWidth: 140,
        backgroundColor: "#fdfcf9",
        dark: { image: "./assets/splash-dark.png", backgroundColor: "#1b1a18" },
      },
    ],
  ],
};

export default config;
