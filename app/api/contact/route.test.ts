import { describe, expect, it, vi } from "vitest";

// The edge limiter refuses; the route must answer 429 before it reads or
// sends anything (hq-lpqvp.6).
vi.mock("@/lib/contact/edgeLimit", () => ({
  edgeHit: vi.fn(async () => ({ allowed: false, retryAfter: 540 })),
}));
const deliver = vi.fn();
vi.mock("@/lib/contact/mail", async (orig) => ({ ...(await orig<object>()), deliver }));

describe("POST /api/contact on a refused edge limit", () => {
  it("answers 429 with Retry-After and sends nothing", async () => {
    const { POST } = await import("./route");
    const res = await POST(
      new Request("https://cardondigital.com/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "Ana", email: "ana@example.com", message: "Hola" }),
      }),
    );
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("540");
    expect(await res.json()).toEqual({ ok: false, error: "rate_limited" });
    expect(deliver).not.toHaveBeenCalled();
  });
});
