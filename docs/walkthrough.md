# Walkthrough: Build mini-claude-code from scratch

This walkthrough follows the Level 0 to Level 8 roadmap and recommends one commit per level.

## Level 0 - Bootstrap

- Initialize TypeScript Node CLI project.
- Add scripts: build, lint, test.
- Add README and baseline structure.
- Suggested commit: `chore: bootstrap typescript cli project`

## Level 1 - Qwen chat loop

- Add `QwenClient` and interactive `chat` command.
- Validate `.env` setup and API call path.
- Suggested commit: `feat: add qwen-backed interactive chat loop`

## Level 2 - Tool protocol

- Define tool schema and tool result formats.
- Implement dispatcher and argument parsing.
- Suggested commit: `feat: implement basic tool call protocol`

## Level 3 - Safe file and search tools

- Implement read/write/edit tools.
- Add ripgrep-based search tool.
- Enforce workspace path guard.
- Suggested commit: `feat: add workspace-safe file and search tools`

## Level 4 - Guarded shell execution

- Add shell allowlist/denylist policy.
- Add timeout, output truncation, and exit code support.
- Suggested commit: `feat: add guarded shell execution tool`

## Level 5 - Session memory

- Persist session messages and command history.
- Add context builder and history compression.
- Suggested commit: `feat: add persistent sessions and context compression`

## Level 6 - Git-aware helper

- Add git tools for status/diff/log.
- Add optional commit helper with explicit confirmation.
- Suggested commit: `feat: add git-aware assistant workflow`

## Level 7 - Reliability tests

- Add unit tests for safety and dispatcher behavior.
- Add integration-flavored tests for session + context.
- Suggested commit: `test: add core reliability coverage for mvp`

## Level 8 - Learning polish

- Add architecture docs and this walkthrough.
- Add optional JSON-RPC bridge for editor extension path.
- Suggested commit: `docs: add end-to-end learning walkthrough and extension bridge`

## Git discipline

- Tag each level (`level-0` ... `level-8`).
- Run `npm run lint && npm test` before each commit.
- Keep each commit focused on one level.
