import { getAppConfig } from "../config.js";
import { QwenClient } from "../llm/qwenClient.js";
import { ChatLoop } from "../agent/chatLoop.js";
import { SessionStore } from "../agent/sessionStore.js";
import { ToolDispatcher } from "../agent/toolDispatcher.js";
import { ContextBuilder } from "../agent/contextBuilder.js";
import { PathGuard } from "../security/pathGuard.js";
import { ShellPolicy } from "../security/shellPolicy.js";
import { FileTools } from "../tools/fileTools.js";
import { SearchTools } from "../tools/searchTools.js";
import { ShellTool } from "../tools/shellTool.js";
import { GitTools } from "../tools/gitTools.js";

export async function runChatCommand(args: string[]): Promise<void> {
  const config = getAppConfig();
  const explainMode = args.includes("--explain");
  const sessionArg = readOption(args, "--session");

  const qwenClient = new QwenClient({
    apiKey: config.qwenApiKey,
    baseUrl: config.qwenBaseUrl,
    model: config.qwenModel
  });
  const pathGuard = new PathGuard(config.workspaceRoot);
  const fileTools = new FileTools(pathGuard);
  const searchTools = new SearchTools(config.workspaceRoot);
  const shellTool = new ShellTool(config.workspaceRoot, new ShellPolicy());
  const gitTools = new GitTools(config.workspaceRoot);

  const loop = new ChatLoop({
    qwenClient,
    dispatcher: new ToolDispatcher({
      readFile: async (args) =>
        fileTools.readFile({
          path: requiredString(args.path, "path")
        }),
      writeFile: async (args) =>
        fileTools.writeFile({
          path: requiredString(args.path, "path"),
          content: requiredString(args.content, "content"),
          dryRun: optionalBoolean(args.dryRun)
        }),
      editFile: async (args) =>
        fileTools.editFile({
          path: requiredString(args.path, "path"),
          oldText: requiredString(args.oldText, "oldText"),
          newText: requiredString(args.newText, "newText"),
          dryRun: optionalBoolean(args.dryRun)
        }),
      search: async (args) =>
        searchTools.search({
          pattern: requiredString(args.pattern, "pattern"),
          glob: optionalString(args.glob),
          maxResults: optionalNumber(args.maxResults)
        }),
      runShell: async (args) => {
        const shellResult = await shellTool.run({
          command: requiredString(args.command, "command"),
          timeoutMs: optionalNumber(args.timeoutMs)
        });
        return JSON.stringify(shellResult, null, 2);
      },
      gitStatus: async () => gitTools.status(),
      gitDiff: async (args) => gitTools.diff(optionalBoolean(args.staged) ?? false),
      gitLog: async (args) => gitTools.log(optionalNumber(args.limit) ?? 10)
    }),
    maxSteps: config.maxAgentSteps,
    sessionStore: new SessionStore(config.workspaceRoot),
    contextBuilder: new ContextBuilder({ workspaceRoot: config.workspaceRoot }),
    explainMode
  });
  await loop.run(sessionArg ?? undefined);
}

function requiredString(v: unknown, field: string): string {
  if (typeof v !== "string" || !v.trim()) {
    throw new Error(`${field} must be non-empty string`);
  }
  return v;
}

function optionalString(v: unknown): string | undefined {
  return typeof v === "string" ? v : undefined;
}

function optionalBoolean(v: unknown): boolean | undefined {
  return typeof v === "boolean" ? v : undefined;
}

function optionalNumber(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

function readOption(args: string[], name: string): string | null {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) {
    return null;
  }
  return args[idx + 1];
}
