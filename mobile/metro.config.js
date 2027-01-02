const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

// The only folders of the site that the app uses (D76).
const shared = ["src", "content", "public/images/questions"].map((folder) =>
  path.resolve(__dirname, "..", folder),
);
const config = getDefaultConfig(__dirname);
config.watchFolders = [...config.watchFolders, ...shared];

// Shared files must get the packages of the app, above all its one React.
config.resolver.resolveRequest = (context, name, platform) => {
  const isShared = shared.some((folder) =>
    context.originModulePath.startsWith(folder + path.sep),
  );
  const isPackage = !name.startsWith(".") && !path.isAbsolute(name);
  const from =
    isShared && isPackage
      ? { ...context, originModulePath: path.join(__dirname, "package.json") }
      : context;
  return context.resolveRequest(from, name, platform);
};

module.exports = config;
