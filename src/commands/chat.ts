import { getAppConfig } from "../config.js";
import { QwenClient } from "../llm/qwenClient.js";
import { ChatLoop } from "../agent/chatLoop.js";
import { ToolDispatcher } from "../agent/toolDispatcher.js";

export async function runChatCommand(_args: string[]): Promise<void> {
  const config = getAppConfig();

  const qwenClient = new QwenClient({
    apiKey: config.qwenApiKey,
    baseUrl: config.qwenBaseUrl,
    model: config.qwenModel
  });

  const loop = new ChatLoop({
    qwenClient,
    dispatcher: new ToolDispatcher({}),
    maxSteps: config.maxAgentSteps
  });
  await loop.run();
}
