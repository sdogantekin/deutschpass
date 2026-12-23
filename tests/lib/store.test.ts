import { expect, test, vi } from "vitest";
import { createStore } from "../../src/lib/store";

test("listeners hear about a new value until they unsubscribe", () => {
  const store = createStore(1);
  const listener = vi.fn(() => store.get());
  const unsubscribe = store.subscribe(listener);

  store.set(2);
  expect(listener).toHaveReturnedWith(2);

  unsubscribe();
  store.set(3);
  expect(store.get()).toBe(3);
  expect(listener).toHaveBeenCalledOnce();
});
