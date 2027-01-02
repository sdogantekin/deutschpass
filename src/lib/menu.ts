import { normalizePath } from "./path";

/** The tabs of the menu, with their addresses after the language (D65). */
export const TABS = {
  home: "",
  test: "/test",
  b1: "/b1",
  progress: "/progress",
} as const;
export type Tab = keyof typeof TABS;

// Where the user works through something. These pages have their own way back.
const WITHOUT_MENU =
  /^(test\/(exam|practice|study)|b1\/(mixed|game|cards\/.+|lessons\/.+|texts\/.+))$/i;

/** "b1/lessons" for "/tr/b1/lessons/". */
const pageOf = (pathname: string) =>
  normalizePath(pathname).split("/").slice(2).join("/");

/** Only by the address, never by the state, so that nothing jumps. */
export function hasMenu(pathname: string): boolean {
  return !WITHOUT_MENU.test(pageOf(pathname));
}

/** The tab of the page or of the section it is in. Undefined for example for "About". */
export function currentTab(pathname: string): Tab | undefined {
  const [section] = pageOf(pathname).toLowerCase().split("/");
  return (Object.keys(TABS) as Tab[]).find(
    (tab) => TABS[tab] === (section && `/${section}`),
  );
}
