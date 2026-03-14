import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export class GitTools {
  constructor(private readonly workspaceRoot: string) {}

  async status(): Promise<string> {
    return this.runGit(["status", "--short", "--branch"]);
  }

  async diff(staged = false): Promise<string> {
    const args = staged ? ["diff", "--staged"] : ["diff"];
    return this.runGit(args);
  }

  async log(limit = 10): Promise<string> {
    const bounded = Math.max(1, Math.min(limit, 50));
    return this.runGit(["log", `-n${bounded}`, "--oneline"]);
  }

  async commit(message: string): Promise<string> {
    const clean = message.trim();
    if (!clean) {
      throw new Error("Commit message is required");
    }
    await this.runGit(["add", "."]);
    return this.runGit(["commit", "-m", clean]);
  }

  private async runGit(args: string[]): Promise<string> {
    const { stdout, stderr } = await execFileAsync("git", args, {
      cwd: this.workspaceRoot
    });
    return `${stdout}${stderr}`.trim();
  }
}
