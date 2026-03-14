import { ToolCall, ToolResult } from "./toolTypes.js";

type ToolHandler = (args: Record<string, unknown>) => Promise<string>;

export class ToolDispatcher {
  constructor(private readonly handlers: Partial<Record<ToolCall["name"], ToolHandler>>) {}

  async dispatchMany(
    calls: ToolCall[],
    maxCalls = 8,
    timeoutMs = 60_000
  ): Promise<ToolResult[]> {
    if (calls.length > maxCalls) {
      throw new Error(`Too many tool calls: ${calls.length} > ${maxCalls}`);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const outputs: ToolResult[] = [];
      for (const call of calls) {
        if (controller.signal.aborted) {
          throw new Error("Tool execution timed out");
        }
        outputs.push(await this.dispatchOne(call));
      }
      return outputs;
    } finally {
      clearTimeout(timer);
    }
  }

  async dispatchOne(call: ToolCall): Promise<ToolResult> {
    try {
      const output = await this.runCall(call);
      return {
        id: call.id,
        name: call.name,
        ok: true,
        output
      };
    } catch (error) {
      return {
        id: call.id,
        name: call.name,
        ok: false,
        output: String(error)
      };
    }
  }

  private async runCall(call: ToolCall): Promise<string> {
    const handler = this.handlers[call.name];
    if (!handler) {
      throw new Error(`Tool not implemented yet: ${call.name}`);
    }
    return handler(call.arguments);
  }
}
