import { act, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import { metaOf, openApp } from "../app";

beforeEach(() => {
  localStorage.clear();
});

test.each([
  ["/tr/b1", /^Kelime kartları/, "Kelime kartları", /^Sınav için pratik ipuçları yakında/],
  ["/en/b1", /^Vocabulary flashcards/, "Vocabulary flashcards", /^Practical tips .* coming soon/],
])("%s leads to the cards and says that the tips come later", async (...args) => {
  const [url, link, heading, tips] = args;
  const router = openApp(url);
  const main = within(screen.getByRole("main"));

  const soon = main.getAllByText(/coming soon|yakında/i);
  expect(soon).toEqual([main.getByText(tips)]);
  expect(soon[0].closest("a")).toBeNull();
  expect(JSON.stringify(metaOf(url))).toMatch(
    /(Practical tips are coming soon|Pratik ipuçları yakında eklenecek)\."/,
  );

  // The second click of a double click on the card of the home page.
  fireEvent.click(main.getByRole("link", { name: link }), { detail: 2 });
  await act(async () => {});
  expect(router.state.location.pathname).toBe(url);

  await userEvent.click(main.getByRole("link", { name: link }));
  expect(router.state.location.pathname).toBe(`${url}/cards`);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(heading);
});
