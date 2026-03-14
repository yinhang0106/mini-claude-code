import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ChatMessage } from "../llm/qwenClient.js";

export interface SessionData {
  id: string;
  createdAt: string;
  updatedAt: string;
  summary?: string;
  messages: ChatMessage[];
  commandHistory: Array<{ at: string; command: string; exitCode: number }>;
}

export class SessionStore {
  private readonly baseDir: string;

  constructor(workspaceRoot: string) {
    this.baseDir = path.join(workspaceRoot, ".mini-claude", "sessions");
  }

  async createSession(): Promise<SessionData> {
    await fs.mkdir(this.baseDir, { recursive: true });
    const now = new Date().toISOString();
    const session: SessionData = {
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      messages: [],
      commandHistory: []
    };
    await this.save(session);
    return session;
  }

  async load(id: string): Promise<SessionData | null> {
    try {
      const raw = await fs.readFile(this.sessionPath(id), "utf8");
      return JSON.parse(raw) as SessionData;
    } catch {
      return null;
    }
  }

  async save(session: SessionData): Promise<void> {
    await fs.mkdir(this.baseDir, { recursive: true });
    session.updatedAt = new Date().toISOString();
    await fs.writeFile(this.sessionPath(session.id), JSON.stringify(session, null, 2), "utf8");
  }

  async list(limit = 20): Promise<SessionData[]> {
    await fs.mkdir(this.baseDir, { recursive: true });
    const files = await fs.readdir(this.baseDir);
    const sessions: SessionData[] = [];
    for (const file of files) {
      if (!file.endsWith(".json")) {
        continue;
      }
      const raw = await fs.readFile(path.join(this.baseDir, file), "utf8");
      sessions.push(JSON.parse(raw) as SessionData);
    }
    return sessions
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, Math.max(1, limit));
  }

  private sessionPath(id: string): string {
    return path.join(this.baseDir, `${id}.json`);
  }
}
