import type * as StoreReview from "expo-store-review";

// Instead of expo-store-review, which needs a phone. See jest.config.js.

/** What the store does. */
export const reviews = { asked: 0, isAvailable: true, isBroken: false };

export async function isAvailableAsync() {
  return reviews.isAvailable;
}

export async function requestReview() {
  reviews.asked++;
  if (reviews.isBroken) throw new Error("No window");
}

// The names must be those of the package.
({ isAvailableAsync, requestReview }) satisfies Partial<Record<keyof typeof StoreReview, unknown>>;
