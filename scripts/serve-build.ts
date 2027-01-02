// "npm run preview": serves the finished build like Vercel does, with the redirects and
// headers of vercel.json. For trying things that the dev server does not have, such as
// offline use. Reads every file again, so it also shows a build made in the meantime.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { sendPart } from "./serve-audio.ts";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".m4a": "audio/mp4",
};

type VercelConfig = {
  redirects?: { source: string; destination: string }[];
  headers?: {
    source: string;
    has?: { type: string; value: { eq: string } }[];
    headers: { key: string; value: string }[];
  }[];
};

/** The sources in vercel.json are plain paths or end with "(.*)". */
const matches = (source: string, path: string) => new RegExp(`^${source}$`).test(path);

export function serveBuild(folder: string, config: VercelConfig) {
  const fileFor = (path: string) =>
    [path, `${path}.html`, `${path}/index.html`]
      .map((name) => join(folder, name))
      .find((file) => existsSync(file) && statSync(file).isFile());

  return createServer((request, response) => {
    // new URL() also resolves "..", so nothing outside the folder is served.
    const { pathname, search, host } = new URL(request.url ?? "/", `http://${request.headers.host}`);
    const path = decodeURIComponent(pathname);
    if (path.includes("..")) return void response.writeHead(400).end();

    for (const rule of config.headers ?? []) {
      if (!matches(rule.source, path)) continue;
      if (rule.has && !rule.has.every(({ type, value }) => type === "host" && value.eq === host)) continue;
      for (const { key, value } of rule.headers) response.setHeader(key, value);
    }
    const clean = path.replace(/(\/index)?\.html$|\/+$/, "") || "/";
    const target =
      config.redirects?.find(({ source }) => matches(source, path))?.destination ??
      (clean !== path ? encodeURI(clean) : undefined);
    if (target) return void response.writeHead(307, { Location: target + search }).end();

    const found = fileFor(path);
    const file = found ?? join(folder, "404.html");
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const content = readFileSync(file);
    const etag = `"${createHash("sha256").update(content).digest("hex").slice(0, 16)}"`;
    if (!response.hasHeader("Cache-Control")) {
      response.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    }
    response.setHeader("ETag", etag);
    if (found && request.headers["if-none-match"] === etag) return void response.writeHead(304).end();
    response.setHeader("Content-Type", type);
    if (type === "audio/mp4") return sendPart(content, request, response);
    const isText = !/^image\/(png|webp)/.test(type);
    if (isText && /\bgzip\b/.test(String(request.headers["accept-encoding"]))) {
      response.setHeader("Content-Encoding", "gzip");
      response.writeHead(found ? 200 : 404).end(gzipSync(content));
    } else {
      response.writeHead(found ? 200 : 404).end(content);
    }
  });
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 4173);
  serveBuild("build/client", JSON.parse(readFileSync("vercel.json", "utf8"))).listen(port, () =>
    console.log(`The build is at http://localhost:${port}`),
  );
}
