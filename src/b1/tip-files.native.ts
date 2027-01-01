import type { Tip } from "./tip";

const files = require.context("../../content/b1/tips", false, /\.json$/);

export const TIP_FILES: Tip[] = files.keys().map((file) => files<Tip>(file));
