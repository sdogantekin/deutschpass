import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { expect, test } from "vitest";
import { LanguageSwitcher } from "../../src/components/language-switcher";
import { usePageFocus } from "../../src/lib/use-page-focus";
import About from "../../src/routes/about";
import Home from "../../src/routes/home";
import TestPage from "../../src/routes/test";

function Shell() {
  usePageFocus();
  return (
    <>
      <LanguageSwitcher />
      <Outlet />
    </>
  );
}

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        element: <Shell />,
        children: [
          { path: "/", element: <h1 tabIndex={-1}>Redirect</h1> },
          { path: "/nope", element: <h1 tabIndex={-1}>Not found</h1> },
          { path: "/tr", element: <Home /> },
          { path: "/tr/test", element: <TestPage /> },
          { path: "/tr/about", element: <About /> },
          { path: "/en/about", element: <About /> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

const heading = () => screen.getByRole("heading", { level: 1 });

test("the first load does not move focus", () => {
  renderAt("/tr");
  expect(document.activeElement).toBe(document.body);
});

test("the language redirect from / does not move focus", async () => {
  const router = renderAt("/");
  await act(() => router.navigate("/tr", { replace: true }));
  expect(heading().textContent).toBe("Alman vatandaşlığına hazırlan");
  expect(document.activeElement).toBe(document.body);
});

test("opening another page, and going back, focuses its heading", async () => {
  const user = userEvent.setup();
  const router = renderAt("/tr");

  await user.click(screen.getByRole("link", { name: /^Vatandaşlık testi/ }));
  expect(heading().textContent).toBe("Vatandaşlık testi (Einbürgerungstest)");
  expect(document.activeElement).toBe(heading());

  await act(() => router.navigate(-1));
  expect(heading().textContent).toBe("Alman vatandaşlığına hazırlan");
  expect(document.activeElement).toBe(heading());
});

test("leaving a page without a language focuses the new heading", async () => {
  const router = renderAt("/nope");
  await act(() => router.navigate("/tr"));
  expect(document.activeElement).toBe(heading());
});

test("a language switch keeps focus on the switcher", async () => {
  const user = userEvent.setup();
  renderAt("/tr/about");
  const english = screen.getByRole("link", { name: "English" });

  await user.click(english);

  expect(heading().textContent).toBe("About");
  expect(document.activeElement).toBe(english);
});
