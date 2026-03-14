export type ToolName =
  | "readFile"
  | "writeFile"
  | "editFile"
  | "search"
  | "runShell"
  | "gitStatus"
  | "gitDiff"
  | "gitLog";

export interface ToolCall {
  id: string;
  name: ToolName;
  arguments: Record<string, unknown>;
}

export interface ToolResult {
  id: string;
  name: ToolName;
  ok: boolean;
  output: string;
  metadata?: Record<string, unknown>;
}

export interface ToolDefinition {
  name: ToolName;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    name: "readFile",
    description: "Read a UTF-8 file from workspace",
    parameters: {
      type: "object",
      properties: {
        path: { type: "string", description: "Path relative to workspace root" }
      },
      required: ["path"]
    }
  },
  {
    name: "writeFile",
    description: "Write file content to workspace",
    parameters: {
      type: "object",
      properties: {
        path: { type: "string" },
        content: { type: "string" },
        dryRun: { type: "boolean" }
      },
      required: ["path", "content"]
    }
  },
  {
    name: "editFile",
    description: "Replace one exact snippet in file",
    parameters: {
      type: "object",
      properties: {
        path: { type: "string" },
        oldText: { type: "string" },
        newText: { type: "string" },
        dryRun: { type: "boolean" }
      },
      required: ["path", "oldText", "newText"]
    }
  },
  {
    name: "search",
    description: "Search text in workspace with ripgrep",
    parameters: {
      type: "object",
      properties: {
        pattern: { type: "string" },
        glob: { type: "string" },
        maxResults: { type: "number" }
      },
      required: ["pattern"]
    }
  },
  {
    name: "runShell",
    description: "Execute a shell command under policy rules",
    parameters: {
      type: "object",
      properties: {
        command: { type: "string" },
        timeoutMs: { type: "number" }
      },
      required: ["command"]
    }
  },
  {
    name: "gitStatus",
    description: "Run git status in workspace",
    parameters: {
      type: "object",
      properties: {}
    }
  },
  {
    name: "gitDiff",
    description: "Run git diff in workspace",
    parameters: {
      type: "object",
      properties: {
        staged: { type: "boolean" }
      }
    }
  },
  {
    name: "gitLog",
    description: "Run git log in workspace",
    parameters: {
      type: "object",
      properties: {
        limit: { type: "number" }
      }
    }
  }
];
