// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import React, { Suspense, use } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TitlePaint from "./TitlePaint";

// The classic JSX runtime vitest uses resolves a global React (see Media.test.tsx).
(globalThis as unknown as { React: typeof React }).React = React;

vi.mock("next/navigation", () => ({ usePathname: () => "/es" }));

/**
 * React error 418 on every page with a hero (bead hq-c09e4). The page sits in
 * the Suspense boundary loading.tsx makes, and hydrates after the shell.
 */

let root: Root | undefined;

beforeEach(() => {
  vi.stubGlobal("CSS", { supports: () => true });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  // The rule in app/globals.css that holds the title back until it is prepared.
  document.head.innerHTML = "<style>.hero h1:not(.tp-ready){visibility:hidden}</style>";
});
afterEach(() => {
  root?.unmount();
  root = undefined;
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

/** Holds the page back the way its payload does: it arrives after the shell. */
function Arrives({ when, children }: { when?: Promise<void>; children: React.ReactNode }) {
  if (when) use(when);
  return children;
}

function Page({ inHero, when }: { inHero: boolean; when?: Promise<void> }) {
  return (
    <>
      {!inHero && <TitlePaint />}
      <Suspense fallback={null}>
        <Arrives when={when}>
          <main>
            <section className="hero">
              {inHero && <TitlePaint />}
              <h1>
                Uno
                <br />
                <span className="accent">dos</span>
              </h1>
            </section>
          </main>
        </Arrives>
      </Suspense>
    </>
  );
}

async function hydrate(inHero: boolean) {
  const host = document.createElement("div");
  host.innerHTML = renderToString(<Page inHero={inHero} />);
  document.body.append(host);
  const served = host.querySelector("h1");
  const errors: unknown[] = [];
  let arrive = () => {};
  const when = new Promise<void>((r) => (arrive = r));
  root = hydrateRoot(host, <Page inHero={inHero} when={when} />, {
    onRecoverableError: (e) => errors.push(e),
  });
  // The shell hydrates and runs its effects; only then does the page arrive.
  await new Promise((r) => setTimeout(r, 50));
  expect(served!.hasAttribute("data-tp")).toBe(!inHero);
  arrive();
  await vi.waitFor(() => {
    const h1 = host.querySelector("h1")!;
    expect(inHero ? h1.matches(".tp-ready") : h1 !== served).toBe(true);
  });
  return { errors, served, h1: host.querySelector("h1")! };
}

describe("TitlePaint and hydration", () => {
  it("paints from inside the hero with no mismatch, on the h1 the server sent", async () => {
    const { errors, served, h1 } = await hydrate(true);
    expect(errors).toEqual([]);
    expect(h1).toBe(served);
    expect(h1.classList.contains("tp-ready")).toBe(true);
    expect(h1.querySelectorAll(".tp")).toHaveLength(2);
    expect(h1.textContent).toBe("Unodos");
  });

  it("breaks hydration from the shell, which is why it does not live there", async () => {
    const { errors, served, h1 } = await hydrate(false);
    expect(errors).toHaveLength(1);
    expect(h1).not.toBe(served);
  });
});

describe("where TitlePaint is mounted", () => {
  const sources = ["app", "components"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"))
      .map((f) => join(dir, f)),
  );
  const HERO = /<section\s[^>]*className="hero[\s"]/;

  it("is in every hero", () => {
    const heroes = sources.filter((f) => HERO.test(readFileSync(f, "utf8")));
    expect(heroes.length).toBeGreaterThan(10);
    const bare = heroes.filter(
      (f) => !/<section\s[^>]*className="hero[\s"][^>]*>\s*<TitlePaint \/>/.test(readFileSync(f, "utf8")),
    );
    expect(bare).toEqual([]);
  });

  it("is nowhere else", () => {
    const strays = sources.filter((f) => {
      const src = readFileSync(f, "utf8");
      return src.includes("<TitlePaint") && !HERO.test(src);
    });
    expect(strays).toEqual([]);
  });
});
