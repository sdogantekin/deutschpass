import type { B1Text } from "../../src/b1/text";
import { readFolder } from "./read-folder";

export const TEXT_FILES = readFolder<B1Text>("texts");
