import { expect, test } from "vitest";
import { requestStart, takeStartRequest } from "../../src/lib/start-request";

test("a request can be taken once, and only by its own page", () => {
  expect(takeStartRequest("practice")).toBe(false);
  requestStart("practice");
  expect(takeStartRequest("cards")).toBe(false);
  expect(takeStartRequest("practice")).toBe(true);
  expect(takeStartRequest("practice")).toBe(false);
});
