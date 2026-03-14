# mini-claude-code 分阶段学习详细解析（中文）

本文是 `level-0` 到 `level-8` 的学习答案解析版。目标不是只告诉你“做什么”，而是解释“为什么这样设计、常见坑是什么、如何自检是否真的学会”。

---

## Level 0：项目启动（Bootstrap）

### 学习目标

- 从零搭起 TypeScript CLI 工程骨架。
- 建立 `lint/build/test` 的最小工程纪律。

### 这一关的核心原理

在 AI 功能之前，先保证工程可持续演进。  
如果没有稳定的编译和测试闭环，后续每一关都会“越改越乱”。

### 关键实现点

- `package.json`：脚本（`build/dev/lint/test`）
- `tsconfig.json` / `tsconfig.test.json`
- `src/cli.ts`：基础命令入口
- `.gitignore`、`README.md`

### 为什么这样设计

- Agent 项目会频繁改动，TypeScript 的静态检查可以提前暴露集成问题。
- 先做 CLI 再做编辑器集成，复杂度最低，反馈最快。

### 常见错误

- 一开始就把逻辑写死在 `cli.ts`，没有分层。
- 没有严格 TS 配置，后续类型债务爆炸。
- 还没写功能就忽略测试框架搭建。

### 自检标准

- `npm run lint` 通过
- `npm run build` 通过
- `npm test` 通过
- 帮助命令可运行

---

## Level 1：最小 Qwen 聊天闭环

### 学习目标

- 跑通“用户输入 -> Qwen -> 助手输出”的最小链路。
- 建立模型适配层（Provider Adapter）思维。

### 这一关的核心原理

LLM 本质是结构化消息交互。  
把 HTTP 请求封装在 `QwenClient`，业务层只关心消息，不关心 API 细节。

### 关键实现点

- `src/llm/qwenClient.ts`
- `src/agent/chatLoop.ts`
- `src/commands/chat.ts`

### 为什么这样设计

- 后续若切换模型，只改 client 层，不改 agent 主循环。
- 聊天循环是所有高级能力（tool/memory/git）的基础。

### 常见错误

- API key 写死在代码里。
- HTTP 错误不透出，调试困难。
- 一上来就做复杂 prompt 管理，造成学习负担。

### 自检标准

- 多轮对话可用。
- 缺失 `QWEN_API_KEY` 时报错清晰。

---

## Level 2：工具调用协议（Tool Protocol）

### 学习目标

- 把“聊天助手”升级成“可执行助手”。
- 掌握 tool schema、dispatcher、result contract 的分层。

### 这一关的核心原理

工具调用必须“协议化”。  
没有统一的输入输出契约，模型与工具之间会不稳定，行为不可预测。

### 关键实现点

- `src/agent/toolTypes.ts`：Tool 定义/调用/结果结构
- `src/agent/toolDispatcher.ts`：统一执行入口
- chat loop 支持“工具调用回灌”

### 为什么这样设计

- 为后续新增工具（file/search/shell/git）提供统一接入点。
- dispatcher 便于统一做超时、异常处理、审计。

### 常见错误

- 不校验工具名，任意调用。
- 没有最大步骤限制，可能无限循环。
- 工具异常被吞掉，模型无法恢复。

### 自检标准

- 能触发工具调用并拿到结构化结果。
- 未实现工具有明确报错。
- 达到 max steps 时能停止并提示。

---

## Level 3：文件与搜索工具（安全版本）

### 学习目标

- 实现代码助手最核心的“读写改查”能力。
- 建立路径安全边界（workspace sandbox）。

### 这一关的核心原理

读写能力是核心生产力，也是第一安全风险。  
必须保证助手不能越过工作区目录。

### 关键实现点

- `src/security/pathGuard.ts`
- `src/tools/fileTools.ts`：`read/write/edit`
- `src/tools/searchTools.ts`：基于 `rg`

### 为什么这样设计

- `pathGuard` 是系统级防线，不依赖模型“自觉”。
- `dryRun` 有助于教学和安全演练。

### 常见错误

- 未处理 `../` 越界路径。
- `editFile` 无定位约束导致误改。
- 搜索结果无上限，输出爆炸。

### 自检标准

- 工作区内读写正常。
- 越界访问被拒绝。
- `dryRun` 可用且不会落盘。

---

## Level 4：带护栏的 Shell 工具

### 学习目标

- 在可控前提下提供命令执行能力。
- 掌握“策略 + 资源限制 + 可观测输出”的基础安全模型。

### 这一关的核心原理

Shell 能力极强，必须限制。  
采用 allowlist + deny pattern + timeout + output truncation。

### 关键实现点

- `src/security/shellPolicy.ts`
- `src/tools/shellTool.ts`

### 为什么这样设计

- allowlist 防“广泛误用”，denylist 防“已知高危模式”。
- 超时/缓冲区限制防止进程卡死和输出过大。

### 常见错误

- `exec` 无超时。
- 不返回 exit code，工具结果不可判定。
- 只做 denylist，不做 allowlist。

### 自检标准

- 安全命令可执行（例如 `git status`）。
- 高危命令被阻止。
- 超长输出被截断但不崩溃。

---

## Level 5：会话记忆与上下文策略

### 学习目标

- 实现可恢复会话（session persistence）。
- 理解上下文窗口治理（不是“全量塞给模型”）。

### 这一关的核心原理

记忆不是无限保存，而是“可恢复 + 可压缩 + 成本可控”。  
上下文管理是 Agent 工程中的核心能力之一。

### 关键实现点

- `src/agent/sessionStore.ts`
- `src/agent/contextBuilder.ts`
- `chat` 支持 `--session`

### 为什么这样设计

- 通过 session 落盘实现跨进程恢复。
- 通过 history compression 控制 token 成本和响应时延。

### 常见错误

- 历史无限增长。
- session 格式不稳定，未来不可迁移。
- 每轮都注入过量上下文。

### 自检标准

- 会话中断后可恢复。
- 历史有裁剪策略。
- 上下文构建逻辑清晰且可解释。

---

## Level 6：Git 感知工作流

### 学习目标

- 让助手理解仓库状态（不仅是文件内容）。
- 建立“显式确认后提交”的安全交互。

### 这一关的核心原理

编码助手要协作 Git 才能进入真实开发流程。  
但涉及提交时必须保留用户主导权。

### 关键实现点

- `src/tools/gitTools.ts`：`status/diff/log`
- `src/commands/commit.ts`：确认式提交
- 工具层接入 git 相关调用

### 为什么这样设计

- 让模型生成建议时有“变更上下文”。
- 用户确认可避免误提交。

### 常见错误

- 自动提交、无确认。
- 提交前不展示状态和 diff。
- 错误处理不完整导致 commit 黑箱。

### 自检标准

- 能查看 git 状态和 diff。
- commit 命令具备明确确认步骤。
- 失败时输出可定位问题。

---

## Level 7：可靠性与测试

### 学习目标

- 把核心能力转成“可验证系统”。
- 学会优先测试安全与边界行为。

### 这一关的核心原理

没有测试，Agent 只是在“看起来能跑”。  
有测试，Agent 才能在迭代中保持稳定。

### 关键实现点

- `test/tools.test.ts`
- `test/agentLoop.test.ts`

### 为什么这样设计

- path guard / shell policy / session 等都是高风险模块，必须优先覆盖。
- 测试可作为教学材料，帮助理解系统边界。

### 常见错误

- 只测 happy path。
- 测试依赖真实环境，导致不稳定。
- 缺少临时目录隔离，测试互相污染。

### 自检标准

- 测试可重复稳定通过。
- 破坏安全逻辑时测试会失败。

---

## Level 8：文档打磨与扩展桥接

### 学习目标

- 完成教学闭环：让别人能从 0 到 1 学会。
- 给未来编辑器集成留出可扩展入口。

### 这一关的核心原理

一个“可学习系统”必须有可运行代码 + 可解释文档 + 可扩展接口。

### 关键实现点

- `docs/architecture.md`
- `docs/walkthrough.md`
- `docs/zero-to-contributor-zh.md`
- `src/server/rpcBridge.ts`
- `chat --explain`（可观测执行过程）

### 为什么这样设计

- 文档将代码抽象成模型，帮助你“迁移到新项目”。
- RPC bridge 为后续 VS Code/Cursor 侧集成预留协议入口。

### 常见错误

- 文档只写“怎么做”，不写“为什么”。
- explain mode 泄露不该暴露的信息（应保持工程可观测，不暴露隐私推理）。
- 过早投入复杂编辑器集成，稀释核心学习目标。

### 自检标准

- 新同学可按 docs 跑通项目。
- explain mode 提供足够调试信息。
- RPC bridge 能最小可用响应。

---

## 推荐学习方法：按 Tag 闯关

建议循环（每一关都做）：

1. `git checkout level-N`
2. `git checkout -b practice/level-N`
3. 运行 `npm run lint && npm run build && npm test`
4. 自己实现这一关目标
5. 用 `git diff level-N..level-(N+1)` 对照答案
6. 记录三件事：
   - 这关解决了什么问题
   - 为什么采用当前设计
   - 如果你重做会如何优化

---

## 最终学习成果判断标准

当你可以清楚解释下面三个“为什么”，你就真正掌握了 Claude Code 类 MVP 的核心：

- 为什么工具调用必须协议化（而不是随意字符串交互）
- 为什么 shell/file 必须有硬性安全边界
- 为什么 session/context 需要压缩与治理

如果这三点你都能讲明白，并能独立重建一个最小版本，你已经完成“从 0 构建 Claude Code 风格系统”的关键跨越。
