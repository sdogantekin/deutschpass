import type { B1Text } from "./b1-text";

const files = require.context("../../content/b1/texts", false, /\.json$/);

export const TEXT_FILES: B1Text[] = files.keys().map((file) => files<B1Text>(file));
