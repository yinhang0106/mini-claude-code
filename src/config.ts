import path from "node:path";
import dotenv from "dotenv";

dotenv.config();

export interface AppConfig {
  workspaceRoot: string;
  qwenApiKey: string;
  qwenBaseUrl: string;
  qwenModel: string;
  maxAgentSteps: number;
}

export function getAppConfig(): AppConfig {
  const workspaceRoot = process.cwd();
  const qwenApiKey = process.env.QWEN_API_KEY ?? "";
  const qwenBaseUrl =
    process.env.QWEN_BASE_URL ?? "https://dashscope.aliyuncs.com/compatible-mode/v1";
  const qwenModel = process.env.QWEN_MODEL ?? "qwen-plus";
  const maxAgentSteps = Number(process.env.MAX_AGENT_STEPS ?? 6);

  if (!Number.isFinite(maxAgentSteps) || maxAgentSteps <= 0) {
    throw new Error("MAX_AGENT_STEPS must be a positive number");
  }

  return {
    workspaceRoot: path.resolve(workspaceRoot),
    qwenApiKey,
    qwenBaseUrl,
    qwenModel,
    maxAgentSteps
  };
}
