// Regression: isLoopbackBase must recognise an IPv6 loopback base. URL.hostname
// returns "[::1]" with brackets, which the prior `=== "::1"` comparison never
// matched — so a real http://[::1] base was wrongly refused as non-loopback.

import { describe, it, expect } from "vitest";
import { isLoopbackBase } from "../src/util/loopback";

describe("isLoopbackBase", () => {
  it("recognises IPv6 loopback (regression)", () => {
    expect(isLoopbackBase("http://[::1]:8080")).toBe(true);
    expect(isLoopbackBase("http://[::1]")).toBe(true);
  });

  it("still recognises IPv4 loopback and localhost", () => {
    expect(isLoopbackBase("http://127.0.0.1:8080")).toBe(true);
    expect(isLoopbackBase("http://localhost:3000")).toBe(true);
  });

  it("still rejects non-loopback hosts and lookalikes", () => {
    expect(isLoopbackBase("https://example.com")).toBe(false);
    expect(isLoopbackBase("http://127.0.0.1.evil.com")).toBe(false);
    expect(isLoopbackBase("http://[::1]@evil.com")).toBe(false);
    expect(isLoopbackBase("not a url")).toBe(false);
  });
});
