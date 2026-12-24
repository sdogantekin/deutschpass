import { expect, test } from "vitest";
import config from "../vercel.json";

test("the old address of the cards leads to the B1 page, but not for good (D49)", () => {
  expect(config.redirects).toEqual(
    ["tr", "en"].map((language) => ({
      source: `/${language}/b1/cards`,
      destination: `/${language}/b1`,
      permanent: false,
    })),
  );
});
