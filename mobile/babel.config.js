// For Jest too, which also has to read the shared files outside this folder.
module.exports = function (api) {
  api.cache(true);
  return { presets: ["babel-preset-expo"] };
};
