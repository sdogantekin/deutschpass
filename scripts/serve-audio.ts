// The recordings of content/b1/audio at /audio, for vite.config.ts: "npm run dev" reads them
// from there, and the build copies them beside the site (D82). Not through Vite's own
// imports: a list of 1800 addresses would be in the scripts of each card session.
import { cpSync, readFileSync, existsSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, join } from "node:path";
import type { Plugin } from "vite";

const FOLDER = "content/b1/audio";

/** Also answers with a part of a file. Without that, Safari plays nothing, and no browser seeks. */
export function sendPart(
  content: Buffer,
  request: IncomingMessage,
  response: ServerResponse,
): void {
  response.setHeader("Accept-Ranges", "bytes");
  const [, first, last] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "") ?? [];
  if (!first && !last) return void response.end(content);
  const size = content.length;
  const from = first ? Number(first) : Math.max(size - Number(last), 0);
  const to = first && last ? Math.min(Number(last), size - 1) : size - 1;
  if (from > to) {
    response.setHeader("Content-Range", `bytes */${size}`);
    return void response.writeHead(416).end();
  }
  response.setHeader("Content-Range", `bytes ${from}-${to}/${size}`);
  response.writeHead(206).end(content.subarray(from, to + 1));
}

export function serveAudio(): Plugin {
  return {
    name: "serve-audio",
    configureServer(server) {
      server.middlewares.use("/audio", (request, response, next) => {
        const [, path] = /^(\/(?:cards|texts)\/[\w-]+\.m4a)(?:\?|$)/.exec(request.url ?? "") ?? [];
        if (!path || !existsSync(join(FOLDER, path))) return next();
        response.setHeader("Content-Type", "audio/mp4");
        sendPart(readFileSync(join(FOLDER, path)), request, response);
      });
    },
    writeBundle({ dir }) {
      if (this.environment.name !== "client" || !dir) return;
      for (const kind of ["cards", "texts"]) {
        // Without the lists beside the folders, which have the whole texts.
        cpSync(join(FOLDER, kind), join(dir, "audio", kind), {
          recursive: true,
          filter: (file) => ["", ".m4a"].includes(extname(file)) && !file.includes("/."),
        });
      }
    },
  };
}
