# mini-claude-code

Build your own Claude Code style assistant from scratch, using TypeScript + Node.js + Qwen.

## What this project teaches

- CLI-first coding assistant architecture
- LLM chat loop and tool-calling protocol
- Safe file/search/shell tools in a workspace sandbox
- Session memory and git-aware workflows
- Tests and docs for reproducible learning

## Level 1 quick start

1. Install dependencies:
   - `npm install`
2. Configure `.env`:
   - `QWEN_API_KEY=...`
   - `QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1`
   - `QWEN_MODEL=qwen-plus`
3. Build:
   - `npm run build`
4. Start chat:
   - `npm run dev -- chat`
