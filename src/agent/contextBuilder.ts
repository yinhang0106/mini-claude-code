import fs from "node:fs/promises";
import path from "node:path";
import { ChatMessage } from "../llm/qwenClient.js";

export interface ContextBuilderOptions {
  workspaceRoot: string;
  maxHistoryMessages?: number;
}

export class ContextBuilder {
  private readonly workspaceRoot: string;
  private readonly maxHistoryMessages: number;

  constructor(options: ContextBuilderOptions) {
    this.workspaceRoot = options.workspaceRoot;
    this.maxHistoryMessages = options.maxHistoryMessages ?? 20;
  }

  async buildSystemMessages(): Promise<ChatMessage[]> {
    const repoSnapshot = await this.getWorkspaceSnapshot();
    return [
      {
        role: "system",
        content:
          "You are a coding assistant. Be concise, use tools when needed, and make safe changes only inside workspace."
      },
      {
        role: "system",
        content: `Workspace snapshot:\n${repoSnapshot}`
      }
    ];
  }

  compressHistory(messages: ChatMessage[]): ChatMessage[] {
    if (messages.length <= this.maxHistoryMessages) {
      return messages;
    }
    return messages.slice(-this.maxHistoryMessages);
  }

  private async getWorkspaceSnapshot(): Promise<string> {
    const entries = await fs.readdir(this.workspaceRoot, { withFileTypes: true });
    const lines = entries
      .filter((entry) => !entry.name.startsWith(".mini-claude"))
      .slice(0, 100)
      .map((entry) => `${entry.isDirectory() ? "dir" : "file"}: ${entry.name}`);
    return lines.join("\n") || "(empty workspace)";
  }

  static toRelative(workspaceRoot: string, fullPath: string): string {
    return path.relative(workspaceRoot, fullPath);
  }
}
