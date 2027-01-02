import type { ImageSourcePropType } from "react-native";

const files = require.context("../../public/images/questions", false, /\.webp$/);

/** The pictures of the questions by file name. A new file appears without a change here. */
export const QUESTION_IMAGES: Record<string, ImageSourcePropType> = Object.fromEntries(
  files.keys().map((file) => [file.replace("./", ""), files<ImageSourcePropType>(file)]),
);
