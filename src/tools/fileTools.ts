import fs from "node:fs/promises";
import { PathGuard } from "../security/pathGuard.js";

export interface ReadFileArgs {
  path: string;
}

export interface WriteFileArgs {
  path: string;
  content: string;
  dryRun?: boolean;
}

export interface EditFileArgs {
  path: string;
  oldText: string;
  newText: string;
  dryRun?: boolean;
}

export class FileTools {
  constructor(private readonly pathGuard: PathGuard) {}

  async readFile(args: ReadFileArgs): Promise<string> {
    const fullPath = this.pathGuard.resolveInWorkspace(args.path);
    return fs.readFile(fullPath, "utf8");
  }

  async writeFile(args: WriteFileArgs): Promise<string> {
    const fullPath = this.pathGuard.resolveInWorkspace(args.path);
    if (args.dryRun) {
      return `[dry-run] Would write ${args.content.length} chars to ${args.path}`;
    }
    await this.pathGuard.ensureParentDirectory(args.path);
    await fs.writeFile(fullPath, args.content, "utf8");
    return `Wrote ${args.content.length} chars to ${args.path}`;
  }

  async editFile(args: EditFileArgs): Promise<string> {
    const fullPath = this.pathGuard.resolveInWorkspace(args.path);
    const current = await fs.readFile(fullPath, "utf8");
    if (!current.includes(args.oldText)) {
      throw new Error("oldText not found in target file");
    }
    const next = current.replace(args.oldText, args.newText);
    if (args.dryRun) {
      return `[dry-run] Would edit ${args.path}`;
    }
    await fs.writeFile(fullPath, next, "utf8");
    return `Edited ${args.path}`;
  }
}
