import { useEffect } from "react";
import { useNavigation } from "react-router";

/**
 * Marks every link to the page that is loading, so that a tap shows something on a
 * slow connection. The style is in app.css. Here and not in each link, because
 * there are many kinds of them.
 */
export function usePendingLinks(): void {
  const target = useNavigation().location?.pathname;

  useEffect(() => {
    if (!target) return;
    const links = [...document.querySelectorAll("a[href]")].filter(
      (link) => link.getAttribute("href") === target,
    );
    for (const link of links) link.setAttribute("data-pending", "");
    return () => {
      for (const link of links) link.removeAttribute("data-pending");
    };
  }, [target]);
}
