import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import Root from "../src/root";
import routeConfig from "../src/routes";

const modules = import.meta.glob<{ default: ComponentType }>(
  "../src/routes/*.tsx",
  { eager: true },
);

function pageFor(file: string): ComponentType {
  const module = modules[`../src/${file}`];
  if (!module) throw new Error(`No route file: ${file}`);
  return module.default;
}

/** Opens a URL in the real app: the real Root with every route from src/routes.ts. */
export function openApp(path: string) {
  const children = routeConfig.map(({ id, path, index, file }) => ({
    id,
    path,
    index,
    Component: pageFor(file),
  }));
  const router = createMemoryRouter(
    // Cast: the config types allow "index" to be any boolean, the router's do not.
    [{ Component: Root, children: children as { path?: string }[] }],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}
