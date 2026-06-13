// The self-update base must get the same non-loopback-cleartext refusal as the
// API base. Both extension.ts BASE and UPDATE_BASE route through
// refuseNonLoopbackHttp; the API base was already guarded, the update base was
// not (a configured/MITM'd http update channel could ship a VSIX over plaintext).

import { describe, it, expect } from "vitest";
import { refuseNonLoopbackHttp, UNREACHABLE_HTTPS_SENTINEL } from "../src/config";

describe("refuseNonLoopbackHttp", () => {
  it("refuses a non-loopback cleartext http base", () => {
    expect(refuseNonLoopbackHttp("http://attacker.example")).toBe(UNREACHABLE_HTTPS_SENTINEL);
    expect(refuseNonLoopbackHttp("http://kickbacks-public-gmdaqm2c7q-uw.a.run.app"))
      .toBe(UNREACHABLE_HTTPS_SENTINEL);
  });

  it("allows https bases unchanged", () => {
    const prod = "https://kickbacks-public-gmdaqm2c7q-uw.a.run.app";
    expect(refuseNonLoopbackHttp(prod)).toBe(prod);
  });

  it("allows loopback http (dev) unchanged", () => {
    expect(refuseNonLoopbackHttp("http://127.0.0.1:8787")).toBe("http://127.0.0.1:8787");
    expect(refuseNonLoopbackHttp("http://localhost:8787")).toBe("http://localhost:8787");
  });
});
