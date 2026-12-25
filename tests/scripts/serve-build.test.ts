import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { request } from "node:http";
import { afterAll, beforeAll, expect, test } from "vitest";
import { serveBuild } from "../../scripts/serve-build";

const folder = mkdtempSync(join(tmpdir(), "build-"));
const server = serveBuild(folder, {
  redirects: [{ source: "/tr/old", destination: "/tr" }],
  headers: [
    { source: "/(.*)", headers: [{ key: "X-All", value: "1" }] },
    { source: "/assets/(.*)", headers: [{ key: "Cache-Control", value: "max-age=9" }] },
    { source: "/(.*)", has: [{ type: "host", value: { eq: "other.test" } }], headers: [{ key: "X-Other", value: "1" }] },
  ],
});

beforeAll(async () => {
  mkdirSync(join(folder, "tr"));
  mkdirSync(join(folder, "assets"));
  writeFileSync(join(folder, "tr/index.html"), "Türkçe");
  writeFileSync(join(folder, "404.html"), "not found");
  writeFileSync(join(folder, "assets/a.js"), "a");
  await new Promise<void>((resolve) => server.listen(0, resolve));
});

afterAll(() => {
  server.close();
  rmSync(folder, { recursive: true });
});

// Not fetch(), which follows redirects and changes addresses with "..".
const get = (path: string, headers = {}) =>
  new Promise<{ status?: number; text: string; headers: Record<string, unknown> }>((resolve, reject) => {
    const { port } = server.address() as AddressInfo;
    request({ port, path, headers }, (response) => {
      let text = "";
      response.setEncoding("utf8");
      response.on("data", (part) => (text += part));
      response.on("end", () => resolve({ status: response.statusCode, text, headers: response.headers }));
    }).on("error", reject).end();
  });

test("pages have clean addresses, and unknown ones are 404", async () => {
  expect(await get("/tr?x=1")).toMatchObject({ status: 200, text: "Türkçe" });
  for (const path of ["/tr/", "/tr/index.html", "/tr/old"]) {
    expect(await get(path)).toMatchObject({ status: 307, headers: { location: "/tr" } });
  }
  expect(await get("/no")).toMatchObject({ status: 404, text: "not found" });
  expect((await get("/%2e%2e%2fpackage.json")).status).toBe(400);
});

test("headers come from vercel.json, by path and host", async () => {
  expect((await get("/tr")).headers).toMatchObject({ "x-all": "1", "cache-control": "public, max-age=0, must-revalidate" });
  expect((await get("/tr")).headers).not.toHaveProperty("x-other");
  expect((await get("/assets/a.js")).headers["cache-control"]).toBe("max-age=9");
  expect((await get("/tr", { host: "other.test" })).headers["x-other"]).toBe("1");
});

test("a file that did not change is not sent again", async () => {
  const { etag } = (await get("/tr")).headers;
  expect(await get("/tr", { "if-none-match": etag })).toMatchObject({ status: 304, text: "" });
});
