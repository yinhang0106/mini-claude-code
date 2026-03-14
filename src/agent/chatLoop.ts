import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { QwenClient, ChatMessage } from "../llm/qwenClient.js";

export interface ChatLoopOptions {
  qwenClient: QwenClient;
}

export class ChatLoop {
  constructor(private readonly options: ChatLoopOptions) {}

  async run(): Promise<void> {
    const rl = readline.createInterface({ input, output });
    const history: ChatMessage[] = [
      {
        role: "system",
        content: "You are a concise coding assistant."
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
      await this.respond(history);
    }

    rl.close();
  }

  private async respond(history: ChatMessage[]): Promise<void> {
    const result = await this.options.qwenClient.chatCompletion({ messages: history });
    const answer = result.content || "(no content)";
    output.write(`\nAssistant: ${answer}\n\n`);
    history.push({ role: "assistant", content: answer });
  }
}
