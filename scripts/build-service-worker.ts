// Runs after the build: writes build/client/sw.js, which stores the whole app in the
// browser, so that it works without internet (D69).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

/**
 * The off switch. With false, the next visit removes the worker and its files from
 * every browser. Never delete sw.js instead: then the old workers would stay.
 */
const OFFLINE = true;

const CLIENT = "build/client";
const MAX_MB = 5; // of the first visit, compressed

const OFF = `self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(remove()));

async function remove() {
  try {
    await caches.delete("deutschpass");
  } catch {
    // The worker must go in any case.
  }
  await self.registration.unregister();
}
`;

/** The files to store, by public path: scripts, then pages, then pictures. */
export function offlineFiles(files: string[]): Map<string, string> {
  const inFolder = (folder: string) => files.filter((file) => file.startsWith(folder));
  return new Map([
    ...inFolder("assets/").map((file) => [`/${file}`, file] as const),
    ...files
      .filter((file) => /(^|\/)index\.html$/.test(file))
      .map((file) => [`/${file.replace(/\/?index\.html$/, "")}`, file] as const),
    ...inFolder("images/questions/").map((file) => [`/${file}`, file] as const),
  ]);
}

export function workerCode(hashes: Record<string, string>, manifest: string, isOn = true): string {
  if (!isOn) return OFF;
  return readFileSync("scripts/service-worker.js", "utf8")
    .replace('"__FILES__"', () => JSON.stringify(hashes))
    .replace("__MANIFEST__", () => manifest);
}

if (import.meta.main) {
  const files = readdirSync(CLIENT, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map(({ parentPath, name }) => `${parentPath}/${name}`.slice(CLIENT.length + 1))
    .sort();
  const hashes: Record<string, string> = {};
  let bytes = 0;
  for (const [path, file] of offlineFiles(files)) {
    const content = readFileSync(`${CLIENT}/${file}`);
    hashes[path] = createHash("sha256").update(content).digest("hex").slice(0, 8);
    bytes += file.endsWith(".webp") ? content.length : gzipSync(content).length;
  }
  const manifest = files.find((file) => /^assets\/manifest-[^/]+\.js$/.test(file));
  if (!manifest) throw new Error("The route manifest is missing.");

  writeFileSync(`${CLIENT}/sw.js`, workerCode(hashes, manifest, OFFLINE));
  const megabytes = bytes / 1_000_000;
  console.log(
    `Offline is ${OFFLINE ? "on" : "off"}: ${Object.keys(hashes).length} files, ${megabytes.toFixed(2)} MB compressed at the first visit.`,
  );
  if (megabytes > MAX_MB) throw new Error(`More than ${MAX_MB} MB.`);
}
