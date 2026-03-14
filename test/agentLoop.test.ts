import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SessionStore } from "../src/agent/sessionStore.js";
import { ContextBuilder } from "../src/agent/contextBuilder.js";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true }))
  );
});

describe("session store", () => {
  it("creates, saves and loads a session", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "mini-claude-session-"));
    tempDirs.push(dir);
    const store = new SessionStore(dir);

    const session = await store.createSession();
    session.messages.push({ role: "user", content: "hello" });
    await store.save(session);
    const reloaded = await store.load(session.id);

    expect(reloaded).not.toBeNull();
    expect(reloaded?.messages.at(-1)?.content).toBe("hello");
  });
});

describe("context builder", () => {
  it("compresses long history", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "mini-claude-context-"));
    tempDirs.push(dir);
    await fs.writeFile(path.join(dir, "a.txt"), "x", "utf8");

    const builder = new ContextBuilder({ workspaceRoot: dir, maxHistoryMessages: 3 });
    const history = [
      { role: "user" as const, content: "1" },
      { role: "assistant" as const, content: "2" },
      { role: "user" as const, content: "3" },
      { role: "assistant" as const, content: "4" }
    ];
    const compressed = builder.compressHistory(history);
    expect(compressed).toHaveLength(3);

    const system = await builder.buildSystemMessages();
    expect(system[1].content).toContain("a.txt");
  });
});
