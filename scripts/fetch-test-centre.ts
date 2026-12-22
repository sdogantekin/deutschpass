// Run with `node scripts/fetch-test-centre.ts [number of questions]`. Paths are relative to the
// project folder. Saves the 460 question pages of the BAMF online test centre to .sources/, one
// request at a time. Saved pages are not requested again. It stops at any unexpected response.
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { STATE_CODES } from "../src/citizenship/question.ts";
import type { StateCode } from "../src/citizenship/question.ts";
import { expectedIds, IMAGE_QUESTION_IDS } from "./parse-catalog.ts";
import {
  checkPage,
  decodeEntities,
  listKey,
  pageNumber,
  parsePage,
  TEST_CENTRE_FOLDER,
} from "./test-centre.ts";

const BASE_URL = "https://oet.bamf.de/ords/oetut/";
const PAUSE = 1600;

// The values of the state list on the start page.
const STATE_VALUES: Record<StateCode, string> = {
  bw: "2", by: "3", be: "4", bb: "14", hb: "5", hh: "6", he: "7", mv: "17",
  ni: "8", nw: "9", rp: "10", sl: "11", sn: "16", st: "13", sh: "12", th: "15",
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const cookies = new Map<string, string>();
let networkErrors = 0;

async function request(url: string, body?: URLSearchParams): Promise<Response> {
  await wait(PAUSE);
  let response: Response;
  try {
    response = await fetch(new URL(url, BASE_URL), {
      method: body ? "POST" : "GET",
      body,
      redirect: "manual",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; content-fetch)",
        Cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join("; "),
      },
    });
  } catch (error) {
    // A single dropped connection is normal. Repeated ones are a reason to stop.
    networkErrors += 1;
    if (body || networkErrors > 3) throw error;
    console.log(`Connection error ${networkErrors}, one more try in 30 seconds`);
    await wait(30_000);
    return request(url);
  }
  for (const cookie of response.headers.getSetCookie()) {
    const [name, ...value] = cookie.split(";")[0].split("=");
    cookies.set(name, value.join("="));
  }
  const location = response.headers.get("location");
  if (response.status === 302 && location) return request(location);
  if (response.status !== 200) throw new Error(`${url} answered with ${response.status}`);
  return response;
}

function inputValue(html: string, id: string): string {
  const input = [...html.matchAll(/<input[^>]*>/g)].find((match) => match[0].includes(` id="${id}"`));
  const value = input && / value="([^"]*)"/.exec(input[0]);
  if (!value) throw new Error(`The page has no field ${id}`);
  return decodeEntities(value[1]);
}

// Sends the page form in the same way as the buttons and lists of the site.
async function submit(html: string, requestName: string, item: string, value: string) {
  const step = inputValue(html, "pFlowStepId");
  const session = inputValue(html, "pInstance");
  const body = new URLSearchParams({
    p_flow_id: "514",
    p_flow_step_id: step,
    p_instance: session,
    p_page_submission_id: inputValue(html, "pPageSubmissionId"),
    p_request: requestName,
    p_reload_on_submit: "A",
    p_json: JSON.stringify({
      pageItems: {
        itemsToSubmit: [{ n: item, v: value }],
        protected: inputValue(html, "pPageItemsProtected"),
        rowVersion: inputValue(html, "pPageItemsRowVersion"),
        formRegionChecksums: [],
      },
      salt: inputValue(html, "pSalt"),
    }),
  });
  const response = await request(`wwv_flow.accept?p_context=514:${step}:${session}`, body);
  return response.text();
}

function save(name: string, data: string | Uint8Array) {
  writeFileSync(`${TEST_CENTRE_FOLDER}/part`, data);
  renameSync(`${TEST_CENTRE_FOLDER}/part`, `${TEST_CENTRE_FOLDER}/${name}`);
}

const isSaved = (name: string) => existsSync(`${TEST_CENTRE_FOLDER}/${name}`);
const isComplete = (id: string) =>
  isSaved(`${id}.html`) && (!IMAGE_QUESTION_IDS.includes(id) || isSaved(`${id}.image`));

mkdirSync(TEST_CENTRE_FOLDER, { recursive: true });
let left = Number(process.argv[2] ?? Infinity);

for (const state of STATE_CODES) {
  // The general questions are the same for every state, so they are only read with the first one.
  const missing = expectedIds().filter(
    (id) =>
      (id.startsWith(`${state}-`) || (state === STATE_CODES[0] && id.startsWith("gen-"))) &&
      !isComplete(id),
  );
  if (missing.length === 0 || left <= 0) continue;

  cookies.clear();
  const start = await (await request("f?p=514:1")).text();
  let html = await submit(start, "SUBMIT", "P1_BUL_ID", STATE_VALUES[state]);

  for (const id of missing.slice(0, left)) {
    const number = pageNumber(id);
    const key = listKey(html, number);
    if (!key) throw new Error(`${id}: not in the list of questions`);
    if (parsePage(html).number !== number) html = await submit(html, "P30_ROWNUM", "P30_ROWNUM", key);

    save("last-response.html", html); // shows what the site sent if the next check fails
    checkPage(id, parsePage(html));
    if (IMAGE_QUESTION_IDS.includes(id)) {
      const image = /src="(f\?p=514:30::[^"]*F514_PAG_BILD:,\d+)"/.exec(html);
      if (!image) throw new Error(`${id}: no image address`);
      save(`${id}.image`, await (await request(image[1])).bytes());
    }
    save(`${id}.html`, html);
    console.log(id);
    left -= 1;
  }
}
console.log(`${expectedIds().filter(isComplete).length} of 460 questions are saved.`);
