export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  name?: string;
  tool_call_id?: string;
}

export interface QwenChatResponse {
  content: string;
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
            if (m.name) {
              return { role: m.role, content: m.content, name: m.name };
            }
            return { role: m.role, content: m.content };
          }),
          temperature: params.temperature ?? 0.2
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
        };
      }>;
    };

    const msg = json.choices?.[0]?.message;
    return {
      content: msg?.content ?? ""
    };
  }
}
