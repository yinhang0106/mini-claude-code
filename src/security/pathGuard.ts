import fs from "node:fs/promises";
import path from "node:path";

export class PathGuard {
  constructor(private readonly workspaceRoot: string) {}

  resolveInWorkspace(targetPath: string): string {
    const fullPath = path.resolve(this.workspaceRoot, targetPath);
    const rel = path.relative(this.workspaceRoot, fullPath);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      throw new Error(`Path escapes workspace: ${targetPath}`);
    }
    return fullPath;
  }

  async ensureParentDirectory(targetPath: string): Promise<void> {
    const fullPath = this.resolveInWorkspace(targetPath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
  }
}
