# mini-claude-code

Build your own Claude Code style assistant from scratch, using TypeScript + Node.js + Qwen.

## What this project teaches

- CLI-first coding assistant architecture
- LLM chat loop and tool-calling protocol
- Safe file/search/shell tools in a workspace sandbox
- Session memory and git-aware workflows
- Tests and docs for reproducible learning

## Quick start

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

## Commands

- `mini-claude chat` interactive assistant loop
- `mini-claude commit` git commit helper with confirmation

## Project layout

- `src/cli.ts` command entrypoint
- `src/agent/` agent loop, tool dispatcher, sessions, context
- `src/tools/` file/search/shell/git tools
- `src/security/` path and shell safety guards
- `src/llm/` Qwen API client
- `test/` unit and integration tests
- `docs/` architecture and walkthrough

## Learning workflow with git

- Create one commit per level (Level 0 to Level 8)
- Tag each milestone (`level-0`, `level-1`, ...)
- After each level, run:
  - `npm run lint`
  - `npm test`
  - update your learning notes
