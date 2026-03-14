#!/usr/bin/env node

import { runChatCommand } from "./commands/chat.js";
import { runCommitCommand } from "./commands/commit.js";

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  switch (command) {
    case "chat":
      await runChatCommand(rest);
      break;
    case "commit":
      await runCommitCommand(rest);
      break;
    case "help":
    case "--help":
    case "-h":
    default:
      printHelp();
  }
}

function printHelp(): void {
  process.stdout.write(
    [
      "mini-claude",
      "",
      "Usage:",
      "  mini-claude chat [--session <id>] [--explain]",
      "  mini-claude commit [--message <text>]",
      "",
      "Environment:",
      "  QWEN_API_KEY    required for chat",
      "  QWEN_BASE_URL   optional",
      "  QWEN_MODEL      optional"
    ].join("\n")
  );
  process.stdout.write("\n");
}

main().catch((error) => {
  process.stderr.write(`Error: ${String(error)}\n`);
  process.exit(1);
});
