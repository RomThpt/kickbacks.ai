// Regression: the localVsixPath mtime watcher must apply the same minimum-size
// floor as the remote path (MIN_VSIX_BYTES) before installing. Before the fix
// a truncated/garbage file of any size reached workbench.extensions.installExtension.

import { describe, it, expect, afterEach } from "vitest";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setupSelfUpdate } from "../src/activation/selfUpdate";
import { MIN_VSIX_BYTES } from "../src/update/client";
import { makeContext, commands } from "./mocks/vscode";

function driveWatcherWith(bytes: Buffer): typeof commands._executed {
  commands._executed.length = 0;
  const dir = mkdtempSync(join(tmpdir(), "minvsix-"));
  const localVsix = join(dir, "x.vsix");
  writeFileSync(localVsix, bytes);

  let cb: ((curr: { mtimeMs: number }) => void) | null = null;
  const watchFileFn = ((_p: string, _o: unknown, fn: unknown) => {
    cb = fn as (curr: { mtimeMs: number }) => void;
  }) as unknown as typeof import("node:fs").watchFile;

  const timers: NodeJS.Timeout[] = [];
  try {
    setupSelfUpdate(makeContext() as never, "https://b", "0.1.0",
      localVsix, 0, watchFileFn, timers, 60_000);
    cb!({ mtimeMs: 42 });
    return commands._executed;
  } finally {
    for (const t of timers) clearInterval(t);
  }
}

afterEach(() => { commands._executed.length = 0; });

describe("local-vsix watcher minimum-size gate", () => {
  it("does NOT install a sub-threshold file", () => {
    const executed = driveWatcherWith(Buffer.alloc(MIN_VSIX_BYTES - 1, 0x42));
    expect(executed.filter((e) => e.id === "workbench.extensions.installExtension"))
      .toHaveLength(0);
  });

  it("installs a file at/above the threshold", async () => {
    const executed = driveWatcherWith(Buffer.alloc(MIN_VSIX_BYTES, 0x42));
    await new Promise((r) => setTimeout(r, 0)); // let installVsix's await settle
    expect(executed.filter((e) => e.id === "workbench.extensions.installExtension"))
      .toHaveLength(1);
  });
});
