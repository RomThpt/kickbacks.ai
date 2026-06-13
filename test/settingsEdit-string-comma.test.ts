// Regression: stripJsonc's trailing-comma cleanup must not delete commas that
// live inside a JSON string value. Before the fix, a depth-1 value ending in
// `,]`/`,}` (common in awk/jq statusLine commands) was corrupted by a global
// regex, so readTopLevel captured the wrong value and the CLI adapter restored
// mangled content into the user's ~/.claude/settings.json.

import { describe, it, expect } from "vitest";
import { readTopLevel, parseable } from "../src/adapters/claude-cli/settingsEdit";

describe("settingsEdit: commas inside string values survive", () => {
  it("preserves a value that is exactly \",]\"", () => {
    expect(readTopLevel('{"statusLine": ",]"}', "statusLine")).toBe(",]");
  });

  it("preserves a realistic awk statusLine command", () => {
    const src = '{"statusLine":{"type":"command","command":"awk \'{print $1,}\'"}}';
    expect(readTopLevel(src, "statusLine")).toEqual({
      type: "command",
      command: "awk '{print $1,}'",
    });
  });

  it("still strips genuine trailing commas (JSONC tolerance preserved)", () => {
    expect(parseable('{"a":1,}')).toBe(true);
    expect(readTopLevel('{"a": [1, 2,], "b": 3}', "a")).toEqual([1, 2]);
  });

  it("does not corrupt a value with a comma before a brace mid-string", () => {
    expect(readTopLevel('{"k":"x,}y"}', "k")).toBe("x,}y");
  });
});
