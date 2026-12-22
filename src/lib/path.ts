// React Router reports "/tr/about/" while prerendering but "/tr/about" in the browser.
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}
