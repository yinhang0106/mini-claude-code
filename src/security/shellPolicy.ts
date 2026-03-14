import { minimatch } from "minimatch";

export interface ShellPolicyConfig {
  denyCommands?: string[];
  allowCommands?: string[];
}

const DEFAULT_DENY_PATTERNS = [
  "rm -rf /",
  "sudo *",
  "mkfs*",
  "dd *",
  "shutdown*",
  "reboot*",
  "poweroff*",
  "chmod -R 777 /"
];

const DEFAULT_ALLOW_COMMANDS = [
  "ls",
  "pwd",
  "echo",
  "node",
  "npm",
  "pnpm",
  "yarn",
  "git",
  "rg",
  "sed",
  "awk",
  "python",
  "pytest",
  "cat"
];

export class ShellPolicy {
  private readonly denyPatterns: string[];
  private readonly allowCommands: string[];

  constructor(config?: ShellPolicyConfig) {
    this.denyPatterns = config?.denyCommands ?? DEFAULT_DENY_PATTERNS;
    this.allowCommands = config?.allowCommands ?? DEFAULT_ALLOW_COMMANDS;
  }

  validate(command: string): void {
    const trimmed = command.trim();
    if (!trimmed) {
      throw new Error("Command cannot be empty");
    }

    for (const pattern of this.denyPatterns) {
      if (minimatch(trimmed, pattern)) {
        throw new Error(`Command denied by policy: ${pattern}`);
      }
    }

    const firstToken = trimmed.split(/\s+/)[0];
    if (!this.allowCommands.includes(firstToken)) {
      throw new Error(`Command not in allowlist: ${firstToken}`);
    }
  }
}
