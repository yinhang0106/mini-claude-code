import { ToolDefinition } from "../agent/toolTypes.js";

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  name?: string;
  tool_call_id?: string;
}

export interface QwenChatResponse {
  content: string;
  toolCalls: AssistantToolCall[];
}

export interface AssistantToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

interface QwenClientOptions {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export class QwenClient {
  constructor(private readonly options: QwenClientOptions) {}

  async chatCompletion(params: {
    messages: ChatMessage[];
    tools?: ToolDefinition[];
    temperature?: number;
  }): Promise<QwenChatResponse> {
    if (!this.options.apiKey) {
      throw new Error("Missing QWEN_API_KEY in environment");
    }

    const response = await fetch(
      `${this.options.baseUrl.replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.options.apiKey}`
        },
        body: JSON.stringify({
          model: this.options.model,
          messages: params.messages.map((m) => {
            if (m.role === "tool") {
              return {
                role: "tool",
                content: m.content,
                tool_call_id: m.tool_call_id
              };
            }
            if (m.name) {
              return { role: m.role, content: m.content, name: m.name };
            }
            return { role: m.role, content: m.content };
          }),
          temperature: params.temperature ?? 0.2,
          tools: params.tools?.map((t) => ({
            type: "function",
            function: {
              name: t.name,
              description: t.description,
              parameters: t.parameters
            }
          }))
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Qwen API error ${response.status}: ${await response.text()}`);
    }

    const json = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string | null;
          tool_calls?: AssistantToolCall[];
        };
      }>;
    };

    const msg = json.choices?.[0]?.message;
    return {
      content: msg?.content ?? "",
      toolCalls: msg?.tool_calls ?? []
    };
  }
}
