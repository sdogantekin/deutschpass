import { act, render, renderHook } from "@testing-library/react";
import { useEffect } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { emptyProgress, type Progress } from "../../src/progress/progress";
import { fullProgress } from "../fixtures/progress";

const KEY = "deutschpass.progress";
const BACKUP_KEY = "deutschpass.progress.backup";
const NEWER = JSON.stringify({ version: 5, future: "data" });

let app: typeof import("../../src/progress");

beforeEach(async () => {
  localStorage.clear();
  // A new copy of the module is like a new page load.
  vi.resetModules();
  app = await import("../../src/progress");
});

afterEach(() => {
  vi.restoreAllMocks();
});

const save = (progress: Progress) =>
  localStorage.setItem(KEY, JSON.stringify(progress));
const saved = () => JSON.parse(localStorage.getItem(KEY) ?? "null");
const open = () => renderHook(() => app.useProgress()).result;
const update = (change: (progress: Progress) => Progress) =>
  act(() => app.updateProgress(change));
const bookmark = (id: string) =>
  update((progress) => ({
    ...progress,
    bookmarks: [...progress.bookmarks, id],
  }));
const breakStorage = (method: "getItem" | "setItem") =>
  vi.spyOn(Storage.prototype, method).mockImplementation(() => {
    throw new Error("broken");
  });
/** What the browser does when another tab changes storage. */
const otherTab = (key: string | null) =>
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key }));
  });

function Probe() {
  return <p>{app.useProgress()?.progress.state ?? "placeholder"}</p>;
}

test("prerendering does not read storage", () => {
  save(fullProgress());
  const read = vi.spyOn(Storage.prototype, "getItem");

  expect(renderToString(<Probe />)).toBe("<p>placeholder</p>");
  expect(read).not.toHaveBeenCalled();
});

test("hydration matches the prerendered HTML, then shows the saved progress", () => {
  save(fullProgress());
  update((progress) => progress); // the store is already filled
  const container = document.createElement("div");
  container.innerHTML = renderToString(<Probe />);
  expect(container.textContent).toBe("placeholder");
  const onRecoverableError = vi.fn();
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});

  render(<Probe />, { container, hydrate: true, onRecoverableError });

  expect(container.textContent).toBe("be");
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(logged).not.toHaveBeenCalled();
});

test("a first visit starts empty and writes nothing", () => {
  expect(open().current).toEqual({
    progress: emptyProgress(),
    status: "saved",
  });
  expect(localStorage).toHaveLength(0);
});

test("saved progress is read, changed, and there after a new page load", async () => {
  save(fullProgress());
  const page = open();
  expect(page.current).toEqual({ progress: fullProgress(), status: "saved" });

  bookmark("gen-009");
  const expected = {
    ...fullProgress(),
    bookmarks: ["gen-002", "be-001", "gen-009"],
  };
  expect(page.current).toEqual({ progress: expected, status: "saved" });
  expect(saved()).toEqual(expected);

  vi.resetModules();
  app = await import("../../src/progress");
  expect(open().current).toEqual({ progress: expected, status: "saved" });
});

test("progress of version 1 is kept in full and saved with the next update", () => {
  // Without the fields of later versions.
  const { study, cards, newCardLimit, cardDay, cardsByDay, tips, ...rest } = fullProgress();
  void [study, cards, newCardLimit, cardDay, cardsByDay, tips];
  const old = { ...rest, version: 1 };
  localStorage.setItem(KEY, JSON.stringify(old));
  const migrated = { ...emptyProgress(), ...rest };

  expect(open().current).toEqual({ progress: migrated, status: "saved" });
  expect(saved()).toEqual(old);

  bookmark("gen-009");
  expect(saved()).toEqual({
    ...migrated,
    bookmarks: ["gen-002", "be-001", "gen-009"],
  });
  expect(localStorage.getItem(BACKUP_KEY)).toBeNull();
});

test("a change runs once, on what storage holds now", () => {
  const page = open();
  save(fullProgress()); // another tab, before its event arrives
  const change = vi.fn((progress: Progress) => ({
    ...progress,
    exam: null,
  }));
  update(change);

  expect(change).toHaveBeenCalledOnce();
  expect(saved()).toEqual({ ...fullProgress(), exam: null });
  expect(page.current?.progress).toEqual(saved());
});

test("returning the same object writes nothing", () => {
  save(fullProgress());
  const write = vi.spyOn(Storage.prototype, "setItem");
  update((progress) => progress);
  expect(write).not.toHaveBeenCalled();
});

test("damaged data is backed up before the first write, and only then", () => {
  const damaged = JSON.stringify({ ...fullProgress(), results: "broken" });
  localStorage.setItem(KEY, damaged);
  const page = open();
  expect(page.current).toEqual({
    progress: { ...fullProgress(), results: {} },
    status: "saved",
  });
  expect(localStorage.getItem(KEY)).toBe(damaged);
  expect(localStorage.getItem(BACKUP_KEY)).toBeNull();

  bookmark("gen-009");
  bookmark("gen-010");
  expect(localStorage.getItem(BACKUP_KEY)).toBe(damaged);
  expect(saved().bookmarks).toEqual(["gen-002", "be-001", "gen-009", "gen-010"]);
});

test("damaged data is not replaced if the backup does not fit", () => {
  localStorage.setItem(KEY, "{oops");
  const page = open();
  const write = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
    this: Storage,
    key,
    value,
  ) {
    if (key === BACKUP_KEY) throw new Error("full");
    write.call(this, key, value);
  });

  bookmark("gen-001");
  expect(localStorage.getItem(KEY)).toBe("{oops");
  expect(page.current?.status).toBe("unsaved");
  expect(page.current?.progress.bookmarks).toEqual(["gen-001"]);
});

test("with full storage, changes stay in memory and are saved later", () => {
  save(fullProgress());
  const page = open();
  const broken = breakStorage("setItem");

  bookmark("gen-009");
  bookmark("gen-010");
  const bookmarks = ["gen-002", "be-001", "gen-009", "gen-010"];
  expect(page.current?.status).toBe("unsaved");
  expect(page.current?.progress.bookmarks).toEqual(bookmarks);
  expect(saved()).toEqual(fullProgress());

  otherTab(KEY);
  expect(page.current?.progress.bookmarks).toEqual(bookmarks);

  broken.mockRestore();
  bookmark("gen-011");
  expect(page.current?.status).toBe("saved");
  expect(saved().bookmarks).toEqual([...bookmarks, "gen-011"]);
});

test("with blocked storage, the app works in memory", () => {
  breakStorage("getItem");
  breakStorage("setItem");
  const page = open();
  expect(page.current).toEqual({
    progress: emptyProgress(),
    status: "unsaved",
  });

  bookmark("gen-001");
  bookmark("gen-002");
  expect(page.current?.status).toBe("unsaved");
  expect(page.current?.progress.bookmarks).toEqual(["gen-001", "gen-002"]);
});

test("after a failed first read, stored progress is not replaced by empty progress", () => {
  save(fullProgress());
  const broken = breakStorage("getItem");
  const page = open();
  bookmark("gen-008");
  broken.mockRestore();
  expect(saved()).toEqual(fullProgress());

  bookmark("gen-009");
  expect(page.current?.status).toBe("saved");
  expect(saved()).toEqual({
    ...fullProgress(),
    bookmarks: ["gen-002", "be-001", "gen-009"],
  });
});

test("after a failed first read, changes in memory are saved if nothing was stored", () => {
  const broken = breakStorage("getItem");
  open();
  bookmark("gen-001");
  broken.mockRestore();

  bookmark("gen-002");
  expect(saved().bookmarks).toEqual(["gen-001", "gen-002"]);
});

test("newer data is not overwritten after a failed read", () => {
  localStorage.setItem(KEY, NEWER);
  const page = open();
  const broken = breakStorage("getItem");
  bookmark("gen-001");
  expect(page.current?.status).toBe("newer");
  broken.mockRestore();

  bookmark("gen-002");
  expect(page.current?.status).toBe("newer");
  expect(localStorage.getItem(KEY)).toBe(NEWER);
});

test("newer data that changes again does not reset the changes in memory", () => {
  localStorage.setItem(KEY, NEWER);
  const page = open();
  bookmark("gen-001");
  localStorage.setItem(KEY, JSON.stringify({ version: 5 }));
  otherTab(KEY);
  expect(page.current?.status).toBe("newer");
  expect(page.current?.progress.bookmarks).toEqual(["gen-001"]);
});

test("a failed read after a write of this tab loses nothing", () => {
  open();
  bookmark("gen-001");
  const broken = breakStorage("getItem");
  bookmark("gen-002");
  broken.mockRestore();

  bookmark("gen-003");
  expect(saved().bookmarks).toEqual(["gen-001", "gen-002", "gen-003"]);
});

test("what another tab saved wins over unsaved changes", () => {
  save(fullProgress());
  const page = open();
  const broken = breakStorage("setItem");
  bookmark("gen-009");
  broken.mockRestore();
  // The other tab submits the exam, and its event has not arrived yet.
  const submitted: Progress = {
    ...fullProgress(),
    attempts: [...fullProgress().attempts, ...fullProgress().attempts],
    exam: null,
  };
  save(submitted);

  bookmark("gen-010");
  expect(page.current?.status).toBe("saved");
  expect(saved()).toEqual({
    ...submitted,
    bookmarks: ["gen-002", "be-001", "gen-010"],
  });
});

test("an event from another tab replaces unsaved changes at once", () => {
  const page = open();
  breakStorage("setItem");
  bookmark("gen-009");
  vi.restoreAllMocks();
  save(fullProgress());

  otherTab(KEY);
  expect(page.current).toEqual({ progress: fullProgress(), status: "saved" });
});

test("a component that mounts later keeps unsaved changes", () => {
  open();
  breakStorage("setItem");
  bookmark("gen-001");

  expect(open().current?.progress.bookmarks).toEqual(["gen-001"]);
});

test("a component that mounts later does not read storage again", () => {
  open();
  const read = vi.spyOn(Storage.prototype, "getItem");
  open();
  expect(read).not.toHaveBeenCalled();
});

test("an update that changes nothing shows what another tab saved", () => {
  const page = open();
  save(fullProgress());
  update((progress) => progress);
  expect(page.current).toEqual({ progress: fullProgress(), status: "saved" });
});

test("an update that changes nothing keeps the snapshot, so effects do not loop", () => {
  save(fullProgress());
  let runs = 0;
  let renders = 0;
  renderHook(() => {
    const exam = app.useProgress()?.progress.exam;
    renders++;
    useEffect(() => {
      runs++;
      if (exam && runs < 20) app.updateProgress((progress) => progress);
    }, [exam]);
  });
  expect(runs).toBe(1); // the first render knows the progress

  const before = renders;
  update((progress) => progress);
  expect(renders).toBe(before);
});

test("data of a newer version is never overwritten", () => {
  localStorage.setItem(KEY, NEWER);
  const page = open();
  expect(page.current).toEqual({ progress: emptyProgress(), status: "newer" });

  bookmark("gen-001");
  otherTab(KEY);
  bookmark("gen-002");
  expect(page.current?.status).toBe("newer");
  expect(page.current?.progress.bookmarks).toEqual(["gen-001", "gen-002"]);
  expect(localStorage.getItem(KEY)).toBe(NEWER);
  expect(localStorage).toHaveLength(1);
});

test("newer data that arrives while the app is open is not overwritten", () => {
  save(fullProgress());
  const page = open();
  localStorage.setItem(KEY, NEWER);

  bookmark("gen-001");
  expect(page.current?.status).toBe("newer");
  expect(page.current?.progress.bookmarks).toEqual(["gen-001"]);
  expect(localStorage.getItem(KEY)).toBe(NEWER);
});

test("newer data that arrives while changes are unsaved is not overwritten", () => {
  const page = open();
  const broken = breakStorage("setItem");
  bookmark("gen-001");
  broken.mockRestore();
  localStorage.setItem(KEY, NEWER);

  bookmark("gen-002");
  expect(page.current?.status).toBe("newer");
  expect(page.current?.progress.bookmarks).toEqual(["gen-002"]);
  expect(localStorage.getItem(KEY)).toBe(NEWER);
});

test("without a successful read, nothing is written", () => {
  save(fullProgress());
  const page = open();
  localStorage.setItem(KEY, NEWER);
  const broken = breakStorage("getItem");

  bookmark("gen-009");
  expect(page.current?.status).toBe("unsaved");
  broken.mockRestore();
  expect(localStorage.getItem(KEY)).toBe(NEWER);
});

test("changes of another tab show up at once", () => {
  const page = open();
  save(fullProgress());
  otherTab("another.key");
  expect(page.current?.progress).toEqual(emptyProgress());

  otherTab(KEY);
  expect(page.current?.progress).toEqual(fullProgress());

  localStorage.clear();
  otherTab(null);
  expect(page.current?.progress).toEqual(emptyProgress());
});
