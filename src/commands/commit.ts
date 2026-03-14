import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { getAppConfig } from "../config.js";
import { GitTools } from "../tools/gitTools.js";

export async function runCommitCommand(args: string[]): Promise<void> {
  const config = getAppConfig();
  const git = new GitTools(config.workspaceRoot);
  const message = readOption(args, "--message");

  output.write("Git status:\n");
  output.write(`${await git.status()}\n\n`);
  output.write("Git diff:\n");
  output.write(`${truncate(await git.diff(false), 5000)}\n\n`);

  const commitMessage = message ?? (await ask("Commit message: "));
  const confirm = (await ask("Confirm commit? (yes/no): ")).toLowerCase();
  if (confirm !== "yes") {
    output.write("Commit cancelled.\n");
    return;
  }

  const result = await git.commit(commitMessage);
  output.write(`${result}\n`);
}

async function ask(prompt: string): Promise<string> {
  const rl = readline.createInterface({ input, output });
  const answer = await rl.question(prompt);
  rl.close();
  return answer.trim();
}

function readOption(args: string[], name: string): string | null {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) {
    return null;
  }
  return args[idx + 1];
}

function truncate(input: string, maxChars: number): string {
  if (input.length <= maxChars) {
    return input;
  }
  return `${input.slice(0, maxChars)}\n... [truncated]`;
}
