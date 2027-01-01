// The only module that imports from content/b1/tips. Use it through tips.ts (D56).

import type { Tip } from "./tip";

export const TIP_FILES: Tip[] = Object.values(
  import.meta.glob<Tip>("../../content/b1/tips/*.json", {
    eager: true,
    import: "default",
  }),
);
