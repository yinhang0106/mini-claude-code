import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface SearchArgs {
  pattern: string;
  glob?: string;
  maxResults?: number;
}

export class SearchTools {
  constructor(private readonly workspaceRoot: string) {}

  async search(args: SearchArgs): Promise<string> {
    const maxResults = Math.max(1, Math.min(args.maxResults ?? 50, 200));
    const cmdArgs = [
      "--line-number",
      "--max-count",
      String(maxResults),
      args.pattern,
      "."
    ];
    if (args.glob) {
      cmdArgs.splice(0, 0, "--glob", args.glob);
    }

    const { stdout, stderr } = await execFileAsync("rg", cmdArgs, {
      cwd: this.workspaceRoot
    });

    if (stderr.trim().length > 0) {
      return `${stdout}\n${stderr}`.trim();
    }
    return stdout.trim();
  }
}
