// @vitest-environment jsdom
import { act } from "react";
import React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Where the phone menu locks the scroll (bead hq-yxofe).
 *
 * app/globals.css gives body overflow-x hidden, which the browser hands to
 * the viewport only while html stays overflow visible. A lock on html made
 * body its own scroll container, so the sticky header left the screen and
 * took the menu with it whenever the page was scrolled. jsdom has no layout,
 * so this holds the cause: the lock goes on body and html is never touched.
 */

(globalThis as unknown as { React: typeof React }).React = React;

vi.mock("next/navigation", () => ({
  usePathname: () => "/es",
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {}, prefetch: () => {} }),
}));

import Nav from "./Nav";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

let root: Root;
const html = document.documentElement;

beforeEach(async () => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(
      <LocaleProvider locale="es">
        <Nav />
      </LocaleProvider>,
    );
  });
});

afterEach(async () => {
  await act(async () => root.unmount());
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  html.removeAttribute("style");
});

async function toggle() {
  await act(async () => document.getElementById("menuToggle")!.click());
}

describe("phone menu scroll lock", () => {
  it("locks body and leaves html alone, so the sticky header stays on screen", async () => {
    await toggle();
    expect(document.getElementById("nav-menu")!.className).toContain("open");
    expect(document.body.style.overflow).toBe("hidden");
    expect(html.style.overflow).toBe("");
  });

  it("gives the scroll back on close", async () => {
    await toggle();
    await toggle();
    expect(document.body.style.overflow).toBe("");
    expect(html.style.overflow).toBe("");
  });
});
