import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { QwenClient, ChatMessage } from "../llm/qwenClient.js";
import { ToolDispatcher } from "./toolDispatcher.js";
import { ToolCall, TOOL_DEFINITIONS } from "./toolTypes.js";

export interface ChatLoopOptions {
  qwenClient: QwenClient;
  dispatcher: ToolDispatcher;
  maxSteps: number;
}

export class ChatLoop {
  constructor(private readonly options: ChatLoopOptions) {}

  async run(): Promise<void> {
    const rl = readline.createInterface({ input, output });
    const history: ChatMessage[] = [
      {
        role: "system",
        content:
          "You are a concise coding assistant. Use available tools when needed to inspect the workspace."
      }
    ];

    output.write("Type 'exit' to quit.\n");
    while (true) {
      const userInput = (await rl.question("> ")).trim();
      if (userInput === "exit" || userInput === "quit") {
        break;
      }
      if (!userInput) {
        continue;
      }

      history.push({ role: "user", content: userInput });
      await this.respondWithTools(history);
    }

    rl.close();
  }

  private async respondWithTools(history: ChatMessage[]): Promise<void> {
    let step = 0;
    while (step < this.options.maxSteps) {
      step += 1;
      const result = await this.options.qwenClient.chatCompletion({
        messages: history,
        tools: TOOL_DEFINITIONS
      });
      if (result.content) {
        output.write(`\nAssistant: ${result.content}\n\n`);
      }
      if (!result.toolCalls.length) {
        history.push({ role: "assistant", content: result.content || "(no content)" });
        return;
      }

      history.push({
        role: "assistant",
        content:
          result.content ||
          `Calling tools: ${result.toolCalls.map((t) => t.function.name).join(", ")}`
      });

      const calls: ToolCall[] = result.toolCalls.map((call) => ({
        id: call.id,
        name: call.function.name as ToolCall["name"],
        arguments: safeParseJson(call.function.arguments)
      }));
      const toolResults = await this.options.dispatcher.dispatchMany(calls);
      for (const toolResult of toolResults) {
        history.push({
          role: "tool",
          tool_call_id: toolResult.id,
          content: toolResult.output
        });
      }
    }
    output.write("Assistant: Max tool steps reached. Please refine your request.\n");
  }
}

function safeParseJson(input: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(input) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, unknown>;
  } catch {
    return {};
  }
}
