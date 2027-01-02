/**
 * Calls the listener when the user leaves the page or comes back. Returns a function
 * that stops it. Every call adds its own listener: the document ignores one that it
 * already has, and the first component to leave would remove it for all.
 */
export function onVisibilityChange(listener: () => void): () => void {
  const own = () => listener();
  document.addEventListener("visibilitychange", own);
  return () => document.removeEventListener("visibilitychange", own);
}
