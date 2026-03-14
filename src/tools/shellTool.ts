import { exec } from "node:child_process";
import { promisify } from "node:util";
import { ShellPolicy } from "../security/shellPolicy.js";

const execAsync = promisify(exec);

export interface RunShellArgs {
  command: string;
  timeoutMs?: number;
}

export interface RunShellResult {
  output: string;
  exitCode: number;
  truncated: boolean;
}

export class ShellTool {
  constructor(
    private readonly workspaceRoot: string,
    private readonly policy: ShellPolicy
  ) {}

  async run(args: RunShellArgs): Promise<RunShellResult> {
    this.policy.validate(args.command);

    const timeoutMs = Math.max(1000, Math.min(args.timeoutMs ?? 30_000, 120_000));
    const maxBuffer = 256 * 1024;
    try {
      const { stdout, stderr } = await execAsync(args.command, {
        cwd: this.workspaceRoot,
        timeout: timeoutMs,
        maxBuffer
      });
      const output = `${stdout}${stderr}`.trim();
      return {
        output: truncateOutput(output),
        exitCode: 0,
        truncated: output.length > 8000
      };
    } catch (error) {
      const e = error as NodeJS.ErrnoException & {
        stdout?: string;
        stderr?: string;
        code?: number | string;
      };
      const output = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim();
      return {
        output: truncateOutput(output || String(error)),
        exitCode: typeof e.code === "number" ? e.code : 1,
        truncated: output.length > 8000
      };
    }
  }
}

function truncateOutput(text: string): string {
  if (text.length <= 8000) {
    return text;
  }
  return `${text.slice(0, 8000)}\n... [truncated]`;
}
