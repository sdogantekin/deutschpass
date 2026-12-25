/** Registers the service worker, which stores the app for offline use (D69). */
export function startOffline(): void {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  // After the page has loaded, so that it does not wait for the download.
  const start = () => setTimeout(register, 2000);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

function register(): void {
  // Without offline use, the app still works.
  navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
}

/** Asks the browser not to delete the saved data when it needs space. */
export function keepSavedData(): void {
  // Firefox would ask the user.
  if (navigator.userAgent.includes("Firefox/")) return;
  navigator.storage?.persist?.().catch(() => {});
}
