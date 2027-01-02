// The only module that imports from content/b1/texts. Use it through texts.ts (D82).

import type { B1Text } from "./text";

export const TEXT_FILES: B1Text[] = Object.values(
  import.meta.glob<B1Text>("../../content/b1/texts/*.json", {
    eager: true,
    import: "default",
  }),
);
