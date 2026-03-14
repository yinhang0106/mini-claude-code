import { getAppConfig } from "../config.js";
import { QwenClient } from "../llm/qwenClient.js";
import { ChatLoop } from "../agent/chatLoop.js";

export async function runChatCommand(_args: string[]): Promise<void> {
  const config = getAppConfig();

  const qwenClient = new QwenClient({
    apiKey: config.qwenApiKey,
    baseUrl: config.qwenBaseUrl,
    model: config.qwenModel
  });

  const loop = new ChatLoop({
    qwenClient
  });
  await loop.run();
}
