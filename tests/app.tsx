import type { RouteConfigEntry } from "@react-router/dev/routes";
import { render } from "@testing-library/react";
import type { ComponentType, ContextType } from "react";
import {
  createMemoryRouter,
  matchRoutes,
  RouterProvider,
  UNSAFE_FrameworkContext as FrameworkContext,
  type LoaderFunction,
  type MetaArgs,
  type MetaDescriptor,
} from "react-router";
import Root from "../src/root";
import routeConfig from "../src/routes";

const modules = import.meta.glob<{
  default: ComponentType;
  meta: (args: MetaArgs) => MetaDescriptor[];
}>("../src/routes/*.tsx", { eager: true });

function routeModule(file: string) {
  const module = modules[`../src/${file}`];
  if (!module) throw new Error(`No route file: ${file}`);
  return module;
}

type Route = {
  id: string;
  path?: string;
  handle: string;
  loader?: LoaderFunction;
  children?: Route[];
};

// Cast: the config types allow "index" to be any boolean, the router's do not.
function toRoutes(config: RouteConfigEntry[]): Route[] {
  return config.map(({ id, path, index, file, children }) => ({
    id,
    path,
    index,
    Component: routeModule(file).default,
    handle: file,
    children: children && toRoutes(children),
  })) as Route[];
}

const routes = toRoutes(routeConfig);

// What PrefetchPageLinks needs: the built file of each route. They count as loaded.
const ids = routes.flatMap(({ id, children = [] }) => [
  id,
  ...children.map((child) => child.id),
]);
const framework = {
  manifest: {
    routes: Object.fromEntries(ids.map((id) => [id, { id, module: `/${id}.js` }])),
  },
  routeModules: Object.fromEntries(ids.map((id) => [id, {}])),
} as unknown as ContextType<typeof FrameworkContext>;

/**
 * Opens a URL in the real app: the real Root with every route from src/routes.ts.
 * `slow` delays a page, like a slow connection: it opens when the promise ends.
 */
export function openApp(
  path: string,
  slow?: { file: string; until: Promise<null> },
) {
  const children = routes.map((route) => ({
    ...route,
    children: route.children?.map((child) =>
      child.handle === slow?.file ? { ...child, loader: () => slow.until } : child,
    ),
  }));
  const router = createMemoryRouter(
    [{ Component: Root, children }],
    { initialEntries: [path] },
  );
  render(
    <FrameworkContext value={framework}>
      <RouterProvider router={router} />
    </FrameworkContext>,
  );
  return router;
}

/** The title and description that the route file for this URL asks for. */
export function metaOf(url: string) {
  const match = matchRoutes(routes, url)?.at(-1);
  if (!match) throw new Error(`No route for ${url}`);
  const location = { pathname: url } as MetaArgs["location"];
  const { params } = match;
  return routeModule(match.route.handle).meta({ location, params } as MetaArgs);
}
