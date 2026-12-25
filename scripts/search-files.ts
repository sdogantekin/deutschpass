// Runs after the build: checks what search engines read in the prerendered pages, and
// writes sitemap.xml and robots.txt from them, so that no list of pages is kept by hand.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { SITE_URL } from "../src/lib/site.ts";

const CLIENT = "build/client";

export type SearchPage = {
  path: string; // "/" or "/tr/about"
  canonicals: string[];
  alternates: Record<string, string>; // by language
  isHidden: boolean; // noindex
};

function tagsIn(html: string, name: string): Record<string, string>[] {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map(([tag]) =>
    Object.fromEntries(
      [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), value]),
    ),
  );
}

export function readPage(path: string, html: string): SearchPage {
  const links = tagsIn(html, "link");
  return {
    path,
    canonicals: links.filter(({ rel }) => rel === "canonical").map(({ href }) => href),
    alternates: Object.fromEntries(
      links.filter(({ rel }) => rel === "alternate").map(({ hreflang, href }) => [hreflang, href]),
    ),
    isHidden: tagsIn(html, "meta").some(
      ({ name, content }) => name === "robots" && content.includes("noindex"),
    ),
  };
}

/** What is wrong with the prerendered pages, in words. */
export function problemsIn(pages: SearchPage[]): string[] {
  const byUrl = new Map(pages.map((page) => [SITE_URL + page.path, page]));
  // Without it, this check has not found the pages of the build.
  if (!byUrl.has(`${SITE_URL}/`)) return ["The start page is missing."];
  return pages.flatMap(({ path, canonicals, alternates, isHidden }) => {
    const problems: string[] = [];
    const url = SITE_URL + path;
    if (canonicals.length !== 1 || canonicals[0] !== url) {
      problems.push(`${path}: canonical is ${canonicals.join(", ") || "missing"}`);
    }
    if (Object.keys(alternates).sort().join() !== "en,tr,x-default") {
      problems.push(`${path}: alternates are ${Object.keys(alternates).join(", ") || "missing"}`);
    }
    // The start pages lead to "/", every other page to its English version.
    const isStart = ["/", "/tr", "/en"].includes(path);
    if (alternates["x-default"] !== (isStart ? `${SITE_URL}/` : alternates.en)) {
      problems.push(`${path}: wrong x-default`);
    }
    const own = path.split("/")[1]; // "" for "/"
    if (own && alternates[own] !== url) problems.push(`${path}: is not its own alternate`);
    for (const language of ["tr", "en"]) {
      const other = byUrl.get(alternates[language]);
      if (!other) {
        problems.push(`${path}: the page in "${language}" does not exist`);
      } else if (own && other.alternates[own] !== url) {
        problems.push(`${path}: the page in "${language}" does not point back`);
      } else if (other.isHidden !== isHidden) {
        problems.push(`${path}: only one language has noindex`);
      }
    }
    return problems;
  });
}

export function sitemap(pages: SearchPage[]): string {
  const entries = pages
    .filter(({ isHidden }) => !isHidden)
    .map(({ path, alternates }) => {
      const links = Object.entries(alternates).map(
        ([language, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${language}" href="${href}"/>\n`,
      );
      return `  <url>\n    <loc>${SITE_URL}${path}</loc>\n${links.join("")}  </url>\n`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("")}</urlset>
`;
}

// Nothing is forbidden here: a page that may not be read could not say "noindex".
export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;

if (import.meta.main) {
  const read = (file: string) => readFileSync(`${CLIENT}/${file}`, "utf8");
  const pages = readdirSync(CLIENT, { recursive: true, encoding: "utf8" })
    .filter((file) => /(^|\/)index\.html$/.test(file))
    .sort()
    .map((file) => readPage(`/${file.replace(/\/?index\.html$/, "")}`, read(file)));

  const problems = problemsIn(pages);
  const notFound = readPage("/404", read("404.html"));
  if (!notFound.isHidden || notFound.canonicals.length > 0) {
    problems.push("404.html needs noindex and no canonical");
  }
  if (problems.length > 0) throw new Error(problems.join("\n"));

  writeFileSync(`${CLIENT}/sitemap.xml`, sitemap(pages));
  writeFileSync(`${CLIENT}/robots.txt`, robots());
  const hidden = pages.filter(({ isHidden }) => isHidden).length;
  console.log(`The sitemap has ${pages.length - hidden} pages, ${hidden} have noindex.`);
}
