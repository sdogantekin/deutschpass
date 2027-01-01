import type { ExpoConfig } from "expo/config";
import { withEntitlementsPlist } from "expo/config-plugins";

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
    // expo-notifications brings it, for messages from a server. The reminder needs none (P27).
    blockedPermissions: ["com.google.android.c2dm.permission.RECEIVE"],
  },
  // The paths in tsconfig.json are only for types. Metro has its own way (metro.config.js).
  experiments: { tsconfigPaths: false },
  // The project on expo.dev that builds the app. Not a secret.
  extra: { eas: { projectId: "397f1c03-2dd0-41cb-94ae-10d2185929b5" } },
  plugins: [
    "expo-router",
    ["expo-notifications", { icon: "./assets/notification-icon.png" }],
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

/** Takes away the entitlement for push messages, which expo-notifications always adds. */
function withoutPush(config: ExpoConfig): ExpoConfig {
  return withEntitlementsPlist(config, (result) => {
    delete result.modResults["aps-environment"];
    return result;
  });
}

// Around "plugins", because what is added first runs last.
export default withoutPush(config);
