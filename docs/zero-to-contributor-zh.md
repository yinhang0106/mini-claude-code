# 从 0 开始参与 mini-claude-code（实战指南）

这篇文档的目标是：让你把这个项目当成一门“分关卡”的工程课来学，最终你不仅会用它，还能自己从零实现一个 Claude Code 风格的 MVP（LLM 使用 Qwen）。

---

## 1. 你将学到什么

完成全部阶段后，你会掌握：

- Claude Code 类产品的最小架构（CLI + Agent Loop + Tools + Memory + Git）
- LLM 工程中的关键抽象（messages、tool calling、context packing）
- 安全边界设计（workspace path guard、shell allow/deny policy）
- 如何用测试和 Git 里程碑把学习过程“产品化”

---

## 2. 先理解项目结构（你在学什么）

核心目录：

- `src/cli.ts`: 命令入口（`chat` / `commit`）
- `src/agent/`: Agent 主循环、tool 调度、session/context
- `src/llm/qwenClient.ts`: Qwen API 适配层
- `src/tools/`: read/write/edit/search/shell/git 工具
- `src/security/`: 路径与命令安全策略
- `test/`: 单元测试与集成风格测试
- `docs/`: 架构文档与学习路线

你可以把系统理解为：

1. 用户输入问题
2. Agent 请求 Qwen
3. Qwen 返回文本，或发起工具调用
4. Tool Dispatcher 执行工具（受安全策略约束）
5. 工具结果回灌给模型
6. 循环直到得到最终回答
7. Session 落盘，支持恢复

---

## 3. 环境准备（第一次只做一次）

1. 安装 Node.js（建议 `>=20`）
2. 在项目根目录安装依赖：`npm install`
3. 配置环境变量（可从 `.env.example` 复制）：
   - `QWEN_API_KEY=...`
   - `QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1`
   - `QWEN_MODEL=qwen-plus`
   - `MAX_AGENT_STEPS=6`
4. 验证工程：
   - `npm run lint`
   - `npm run build`
   - `npm test`

---

## 4. 推荐学习法：按 Tag 闯关

最有效的方式就是你提到的这套：

- 我按 Level 0 -> Level 8 做“分阶段 commit + tag”
- 你每次 `checkout` 到某个 tag，做同阶段练习
- 练完再切到下个阶段，对照差异学习

这套方法是对的，而且非常适合“从 0 到 1”。

---

## 5. 每一关你该怎么练（可直接照做）

### Level 0: bootstrap

目标：会搭 TypeScript CLI 基础骨架。

练习建议：

- 自己创建 `package.json` / `tsconfig.json` / `src/cli.ts`
- 增加 `build/lint/test` 脚本
- 运行并确保空 CLI 可执行

验收点：

- `mini-claude --help` 能输出帮助
- lint/build/test 全通过

### Level 1: chat loop

目标：打通 Qwen 的最小聊天闭环。

练习建议：

- 实现 `QwenClient`
- 实现交互式 `chat` 命令
- 处理 API key 缺失、HTTP 错误等基础异常

验收点：

- 能进行多轮聊天（即使暂时无工具）

### Level 2: tool protocol

目标：把“模型调用工具”变成稳定协议。

练习建议：

- 定义 ToolCall / ToolResult / ToolDefinition
- 编写 ToolDispatcher
- 增加 max steps / timeout 防护

验收点：

- 模型可触发工具，并拿到结构化结果

### Level 3: file + search

目标：可读写文件、可搜索代码，并确保不越界。

练习建议：

- 实现 read/write/edit/search
- 加 `PathGuard`，阻止越过 workspace root
- 加 dry-run 选项，避免误写

验收点：

- 能在项目内读写
- `../` 越界路径被拒绝

### Level 4: guarded shell

目标：让 shell 可用但可控。

练习建议：

- 命令 allowlist + deny patterns
- 加 timeout、输出截断、exit code
- 记录命令执行历史（供 session 使用）

验收点：

- 常见安全命令可运行
- 危险命令被拦截

### Level 5: memory + context

目标：让 Agent 有“记忆”和“上下文控制”。

练习建议：

- 实现 SessionStore（本地 JSON）
- 实现 ContextBuilder（系统提示 + 项目快照）
- 历史过长时进行裁剪/压缩

验收点：

- 可恢复历史会话
- 上下文长度可控

### Level 6: git-aware

目标：让助手理解并辅助 Git 流程。

练习建议：

- 加 `git status/diff/log` 工具
- 实现 `commit` 命令（显式确认后执行）

验收点：

- 可以通过命令查看改动并提交（有确认步骤）

### Level 7: reliability

目标：把核心能力变成可验证系统。

练习建议：

- 为 path guard / shell policy / session store 写测试
- 增加至少一条端到端风格测试

验收点：

- `npm test` 稳定通过
- 修改核心逻辑会触发测试反馈

### Level 8: polish

目标：完成教学闭环，并为编辑器集成留扩展点。

练习建议：

- 完成架构说明与 walkthrough
- 增加轻量 `rpcBridge`（为未来 IDE 插件预留）
- 增加 explain mode（可观测，但不暴露隐私推理）

验收点：

- 新人可仅凭 docs 从 0 跑通全链路

---

## 6. 你每天可以怎么推进（建议节奏）

- Day 1: Level 0-1
- Day 2: Level 2-3
- Day 3: Level 4-5
- Day 4: Level 6-7
- Day 5: Level 8 + 回顾 + 重构

每天固定循环：

1. 读当前 Level 目标
2. 自己实现
3. 跑 `lint/build/test`
4. 对照下一 Level 的差异复盘
5. 写下 “What I learned”

---

## 7. 关于你问的关键问题：要不要我来执行分阶段 commits + tags？

结论：**非常建议**，而且是当前最适合你的学习方式。

你提到的流程：

1. 我先按学习路线拆成 `level-0` 到 `level-8` 的提交和标签
2. 你再逐个 `checkout` 到对应 tag 练习

这会带来三个优势：

- 学习颗粒度清晰（每关只有一个主题）
- 可以随时回退到任意稳定点
- 你能通过 `git diff` 精准看到“这一关到底新增了什么”

---

## 8. 你练习时常用 Git 命令（速查）

- 查看标签：`git tag`
- 切到某关：`git checkout level-3`
- 新建练习分支：`git checkout -b practice/level-3`
- 对比当前关与下一关：
  - `git diff level-3..level-4`
- 回主线：
  - `git checkout main`

---

## 9. 一句话学习策略

不要追求“一次写完”，而是追求“每一关都能解释清楚为什么这样设计”。

当你能清楚解释：

- 为什么需要 tool protocol
- 为什么 shell 必须有策略控制
- 为什么 session/context 要做长度治理

你就真正具备了从零构建 Claude Code 类产品的核心能力。
