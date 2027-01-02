import type { Tip } from "../../src/b1/tip";
import { readFolder } from "./read-folder";

export const TIP_FILES = readFolder<Tip>("tips");
