# Architecture

## System overview

The MVP is a CLI-based coding assistant with a loop:

1. User enters prompt in terminal.
2. Agent sends context and messages to Qwen.
3. Qwen can either:
   - answer directly, or
   - request tools via function calls.
4. Tool dispatcher executes tools with safety policies.
5. Tool outputs are appended as `tool` messages.
6. Agent asks Qwen again until it has a final answer or reaches max steps.
7. Session state is saved for resume.

## Components

- `src/cli.ts`: command routing.
- `src/commands/chat.ts`: bootstraps dependencies for chat loop.
- `src/agent/chatLoop.ts`: orchestration of LLM and tools.
- `src/agent/toolDispatcher.ts`: typed tool execution layer.
- `src/tools/*`: concrete file/search/shell/git tools.
- `src/security/*`: path and shell guards.
- `src/agent/sessionStore.ts`: local persistent sessions.
- `src/agent/contextBuilder.ts`: system prompt and context compression.
- `src/server/rpcBridge.ts`: optional future editor bridge.

## Safety model

- Path access is constrained to workspace root.
- Shell commands are allowlisted and deny-pattern checked.
- Tool execution has call count and timeout boundaries.

## Data persistence

- Sessions are saved under `.mini-claude/sessions/*.json`.
- Each session stores messages and command history.
