// The only module that imports questions from content/ (D18).

import { useEffect, useSyncExternalStore } from "react";
import { createStore } from "../lib/store";
import type { Question } from "./question";

export type CatalogState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; questions: Question[] };

const LOADING: CatalogState = { status: "loading" };

const store = createStore<CatalogState>(LOADING);
let started = false;

/** Loads the questions once per page load. Always "loading" while prerendering. */
export function useCatalog(): CatalogState {
  useEffect(load, []);
  return useSyncExternalStore(store.subscribe, store.get, () => LOADING);
}

function load(): void {
  if (started) return;
  started = true;
  // No retry: some browsers remember a failed import. A page reload helps.
  import("../../content/citizenship/questions.json").then(
    (file) =>
      // validate:content guarantees the shape.
      store.set({ status: "ready", questions: file.default as Question[] }),
    () => store.set({ status: "error" }),
  );
}
