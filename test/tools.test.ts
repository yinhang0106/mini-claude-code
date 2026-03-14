import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PathGuard } from "../src/security/pathGuard.js";
import { FileTools } from "../src/tools/fileTools.js";
import { ShellPolicy } from "../src/security/shellPolicy.js";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true }))
  );
});

describe("path guard + file tools", () => {
  it("reads and writes inside workspace", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "mini-claude-"));
    tempDirs.push(dir);
    const guard = new PathGuard(dir);
    const fileTools = new FileTools(guard);

    const writeResult = await fileTools.writeFile({
      path: "src/a.txt",
      content: "hello"
    });
    expect(writeResult).toContain("Wrote");
    expect(await fileTools.readFile({ path: "src/a.txt" })).toBe("hello");
  });

  it("rejects path escape", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "mini-claude-"));
    tempDirs.push(dir);
    const guard = new PathGuard(dir);
    expect(() => guard.resolveInWorkspace("../outside.txt")).toThrow();
  });
});

describe("shell policy", () => {
  it("allows safe commands and blocks disallowed ones", () => {
    const policy = new ShellPolicy();
    expect(() => policy.validate("git status")).not.toThrow();
    expect(() => policy.validate("sudo reboot")).toThrow();
    expect(() => policy.validate("curl https://example.com")).toThrow();
  });
});
