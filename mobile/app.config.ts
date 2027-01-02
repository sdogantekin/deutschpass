import type { ExpoConfig } from "expo/config";
import { withEntitlementsPlist } from "expo/config-plugins";

// For npm run android:dev: an app of its own beside the real one, never for the stores.
const isDev = process.env.APP_VARIANT === "dev";
const ID = isDev ? "com.sdogantekin.deutschpass.dev" : "com.sdogantekin.deutschpass";

const config: ExpoConfig = {
  name: isDev ? "Deutschpass Dev" : "Deutschpass",
  slug: "deutschpass",
  version: "1.0.0",
  scheme: isDev ? "deutschpass-dev" : "deutschpass",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  icon: "./assets/icon.png",
  ios: {
    bundleIdentifier: ID,
    supportsTablet: false,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      // So that the dialogs of iOS are in the language of the phone.
      CFBundleLocalizations: ["en", "tr"],
    },
  },
  android: {
    package: ID,
    adaptiveIcon: {
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundColor: "#fdfcf9",
    },
    // The template and the packages bring them, but the app does not use them.
    blockedPermissions: [
      // For messages from a server. The reminder needs none (P27).
      "com.google.android.c2dm.permission.RECEIVE",
      // A backup goes through the share sheet and the file picker of the phone.
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      // For recording and for playing in the background, which expo-audio could do.
      "android.permission.RECORD_AUDIO",
      "android.permission.MODIFY_AUDIO_SETTINGS",
      "android.permission.FOREGROUND_SERVICE",
      "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
      "android.permission.FOREGROUND_SERVICE_MICROPHONE",
      // For the error window of React Native. Debug builds add it again themselves.
      "android.permission.SYSTEM_ALERT_WINDOW",
      // For a number on the icon of the app, which expo-notifications could show.
      "android.permission.READ_APP_BADGE",
      "com.anddoes.launcher.permission.UPDATE_COUNT",
      "com.htc.launcher.permission.READ_SETTINGS",
      "com.htc.launcher.permission.UPDATE_SHORTCUT",
      "com.huawei.android.launcher.permission.CHANGE_BADGE",
      "com.huawei.android.launcher.permission.READ_SETTINGS",
      "com.huawei.android.launcher.permission.WRITE_SETTINGS",
      "com.majeur.launcher.permission.UPDATE_BADGE",
      "com.oppo.launcher.permission.READ_SETTINGS",
      "com.oppo.launcher.permission.WRITE_SETTINGS",
      "com.sec.android.provider.badge.permission.READ",
      "com.sec.android.provider.badge.permission.WRITE",
      "com.sonyericsson.home.permission.BROADCAST_BADGE",
      "com.sonymobile.home.permission.PROVIDER_INSERT_BADGE",
      "me.everything.badger.permission.BADGE_COUNT_READ",
      "me.everything.badger.permission.BADGE_COUNT_WRITE",
    ],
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
