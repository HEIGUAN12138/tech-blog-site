# 打通使用dsh来把握线上体验

> 来源：https://blog.csdn.net/safsdfooo/article/details/168551530  
> 发布：2026-10-20 14:59:08  
> 标签：dsh、dash  
> 阅读：189

让ai来接管，我们使用电脑里的软件

我们要有系统的整理

我们使用电脑，都会使用什么软件，在干什么

这边列举一下，常见的

1.win-mcp

接管Windows电脑

2.接管浏览器搜索网页

agent-search

3.接管使用wps的插件

dsh-wps-plugings

除此之外，作为ai全栈开发，我们还要把握两个东西

1.deepseek harness的机制，全面深刻理解一下

2.热门的插件有哪些

暂时对系统打我dsh的完整想法就这些

如果把“让 AI 接管电脑”拆成可落地的层次，你列的三个方向——**Windows 桌面、浏览器、办公套件**——恰好覆盖了最核心的“操作入口”，而 **DeepSeek Harness 和 MCP 插件生态**则是让这些入口被 AI 可靠调用的“工程底座”。下面按这个逻辑系统整理。

---

### 一、Windows 桌面接管：Windows-MCP 是当前事实入口

“win-mcp”在 2026 年已经演化出多个实现，但核心定位一致：**作为一个 MCP Server，把 Windows 的 UI 暴露成 AI Agent 可调用的工具**，让模型能“看得见按钮、点得动菜单”。

#### 1.1 主流实现与选型

| 项目 | 维护方/来源 | 核心特点 | 适合场景 |
|---|---|---|---|
| **Windows-MCP**（CursorTouch） | 社区，PyPI/GitHub | 轻量、MIT、支持 Win7–11，**不依赖视觉模型**，纯 UI 自动化，延迟约 0.2–0.5s | 快速接入 Claude Desktop / Cursor，常规桌面自动化 |
| **sbroenne/mcp-windows** | 社区，VS Code 扩展 + CLI | 基于 **Windows UI Automation API**，按“名称”定位控件，不受 DPI/分辨率/主题影响；同时提供 MCP 和 CLI 两种接入方式 | 需要稳定控件级操作（填表单、读表格、勾选框），或 Agent 已有终端工具、不想额外配 MCP |
| **WinControl MCP Driver** | 社区 | 面向 Claude/Cursor/Roo Code/Cline，强调“看得懂屏幕、会点鼠标” | 偏“屏幕理解”路线的 Agent |

**选型直觉**：如果你用的 Agent 宿主（Claude Desktop、Cursor、VS Code Copilot）已经支持 MCP，**Windows-MCP 或 mcp-windows 都可以直接接入**；如果 Agent 本身能跑终端命令，**mcp-windows 的 CLI 模式**是更轻的选择——不需要额外维持一个 MCP 连接。

#### 1.2 一个关键区分：控件优先，视觉兜底

Windows 桌面接管的技术路线正在从“截图 → 视觉理解 → 点击坐标”转向 **UI Automation 控件树**。mcp-windows 的设计很典型：找“保存”按钮时，它直接定位名为“保存”的控件并操作，而不是在截图里找像素位置；读字段值时直接读取控件值，而不是 OCR 图片。截图和视觉仍然保留，但只用于**画图、游戏、无障碍信息缺失**等兜底场景。这对全栈开发者的启示是：**桌面 Agent 的可靠性上限，取决于你给模型暴露的是“语义化的控件”还是“像素化的截图”**。

---

### 二、浏览器接管：AgentSearch 是一类，不是单一工具

“agent-search”在搜索结果中指向多个不同层次的工具，需要分层理解。

#### 2.1 三类浏览器接管工具

**① 搜索原语型（AgentSearch 本身）**

`openai-agents-agentsearch`、`langchain-agentsearch` 这类包把**实时网页搜索**封装成 Agent SDK 的函数工具，提供 `agentsearch_search`、`agentsearch_extract`、`agentsearch_render` 等原语，按次计费（extract/render 约 $0.005/call）。适合你在自己的 Agent 代码里直接调用，**不接管完整浏览器**，只接管“搜索和抓取”这一动作。

**② 本地无头浏览器驱动型（worbrow）**

worbrow 通过自己实现的 CDP（Chrome/Edge）和 Marionette（Firefox）协议，驱动**本地无头浏览器**执行搜索，输出稳定的 JSON 契约，同时提供 `web_search` / `fetch_page` 原生 MCP 工具。它适合需要**完全本地化、可控抓取**的场景，不依赖第三方搜索 API。

**③ 云端浏览器 Agent 型（Browserbase + Stagehand）**

Browserbase 走的是“描述目标 → 云端浏览器 Agent 执行”的路线，内置搜索、抓取、文件操作等工具组，也提供 n8n 集成。适合不想自己维护浏览器进程、愿意走云端执行的任务型场景。

**选型直觉**：**搜索原语（AgentSearch）** 适合嵌入代码；**本地无头（worbrow）** 适合可控抓取和 MCP 接入；**云端 Agent（Browserbase）** 适合“扔一个目标进去、等结果”的长任务。

#### 2.2 与桌面 MCP 的交叉点

Windows-MCP 本身也包含 **DOM Mode**，专门过滤浏览器 UI 元素、只暴露网页内容，支持 Chrome/Edge/Firefox，用于更干净的网页自动化。这意味着**桌面接管和浏览器接管的边界正在模糊**：同一个 MCP Server 可以同时处理“点开 Chrome”和“操作网页内容”。

---

### 三、WPS 插件：两条路线，开源可控 vs 官方深度

#### 3.1 开源路线：WPS-AI（灵犀AI）

`lewis-hui1202/WPS-AI` 是一个 **WPS 文字 / 表格 / 演示 / PDF 四端共用的 TaskPane 插件**，通过工具调用让 AI **直接读写文档**，支持 OpenAI 兼容 / Anthropic / Codex / Gemini / Azure / 本地 Ollama 多家模型。架构上，它在 WPS 宿主内运行 JSAPI TaskPane，通过本地 Node 代理服务器转发到各家 AI Provider，同时内置 **MCP Server/Client 端点**，可以挂外部 MCP 服务。安全上有**预览确认 / AI 直接写入**两档，避免模型误改文档。

这意味着：**你可以让 AI 通过 MCP 调用 WPS 的能力，也可以让 WPS 插件反过来连接你已有的 MCP 生态**，不是封闭的单向集成。

#### 3.2 官方路线：灵犀专业版 / WPS AI 企业版

金山办公的灵犀专业版是官方 AI 办公智能体，深度联动 WPS 文档内核，能将指令转化为**可编辑、可追溯、支持多人协作的实体办公成果**。企业版通过 **AI Hub 智能基座**实现多模型统一接入和智能路由调度，简单任务用轻量模型、复杂任务动态升级，官方称可降低 70%+ API 调用成本。灵犀专业版也已经接入 DeepSeek-V4 系列模型。

**选型直觉**：如果你要**深度定制、接入自选模型、或把 WPS 作为 MCP 生态的一部分**，开源 WPS-AI 更灵活；如果你要**企业级治理、成本管控、官方文档内核级操作**，灵犀专业版 / WPS AI 企业版是现成答案。

---

### 四、DeepSeek Harness：你需要理解的不是“功能”，而是“装配哲学”

DeepSeek Harness（DSH）于 2026 年 8 月开源（MIT），官方定位是“Agent = 模型 + Harness”的**可组装 Agent 运行时底座**，而不是一个开箱即用的 Coding Agent。全栈开发者需要吃透的是它的**装配机制**和**长任务可靠性设计**。

#### 4.1 核心机制：“一切皆插件”到底“皆”到什么程度

多数 Agent 框架的插件只到“工具扩展”层——核心循环、模型调用、会话管理由框架写死。DSH 把插件边界**下沉到了整个运行时**：模型适配器、工具注册表、技能系统、会话日志、Agent Loop、沙箱、存储、调度、UI，全部由插件提供。官方架构文档列出的最核心 7 个包——Session、System Prompt、Tools、Agent、Agent Loop、Scope、LLM——**没有哪一个拥有“不可动的特权地位”**。

支撑这套机制的是 **Cordis 微内核**。Cordis 本身只提供六种基础操作：`use`（装组件）、`effect`（记录可撤销修改）、`set`/`get`（提供/读取能力）、`isolate`（隔离能力）、`intercept`（加使用规则）。剩下的由运行时自动处理：**插件缺依赖就先不启动，依赖齐了再加载；插件被替换会自动重载；插件退出时，它留下的作用按记录撤销，下游依赖先退出再真正拿掉**。这让 DSH 的插件不仅是“可插拔”，而且是**可干净拆卸、可溯源影响**的。

#### 4.2 四层装配结构

DSH 的运行实例从**空的 Cordis entry 列表**开始，逐层合成：

| 层 | 组成 | 作用 |
|---|---|---|
| **装配层** | Profile → Bundle → Patch → Loader | 决定本次部署加载什么插件、用什么配置 |
| **Cordis 运行时层** | Context、Service、Typed Event、Effect、Scope | 管理依赖、生命周期、隔离与可逆修改 |
| **Agent 控制层** | Session、System Prompt、Tools、Agent Loop | 定义单个 Agent 如何运行 |
| **能力插件层** | Model、Sandbox、Storage、Scheduler、UI、Skill、Sub-agent、Workflow… | 具体能力的实现，全部可替换 |

**Patch 机制是关键**：你不需要 fork 源码，就可以按 id 替换一整行配置、关闭某项能力、改变插件参数，或者插入自定义插件。同一进程内的多个 Agent 可以通过各自的 `agent.ctx` 挂载不同人格、提示词和工具集，实现**进程级隔离但运行时共享**。

#### 4.3 长任务可靠性：六个设计面

DSH 的设计文档从 **Loop、工具暴露、上下文组装、状态恢复、权限、验收**六个面来回应长任务痛点：

- Loop

   ：区分轮次与步骤；提供 Goal Round

   （沿用当前会话、保留上下文）和 Ralph Run

   （每轮启动新子 Agent、不继承对话历史，通过共享工作区和受限交接报告传递信息）两种长任务机制。
- 工具暴露

   ：避免全量前置加载，工具描述按需读取，只把当前任务需要的能力注入上下文，防止多个 MCP Server 挂载后的 Token 膨胀。
- 上下文

   ：动态管理，配合 Compaction 插件处理长会话。
- 状态

   ：日志即状态

   ，事件驱动的持久化，支持跨崩溃恢复。
- 权限

   ：分层权限控制 + 审批流水线；工具调用（包括 PTC 程序化调用）都要经过 Hook、审批、沙箱、超时控制，执行后还有结果改写、记录和 UI 渲染。
- 验收

   ：多维验证体系，不依赖“Agent 声明自己做完了”作为完成信号。

#### 4.4 四种模式 = 四套插件组合

DSH 当前的标准、PTC、极简、创造四种模式，**不是四套独立系统，而是默认加载的插件集合不同**。其中**创造模式**最值得关注：它允许 Agent 检查当前运行时、在内存中试验 Cordis 插件、组合新的运行模式——**Harness 的配置本身开始成为 Agent 可以操作的对象**。

#### 4.5 对你的意义

如果你做 AI 全栈开发，DSH 的价值不在于“又一个 Agent 框架”，而在于它把 **Agent 运行时的每一层都变成了可替换的配置面**。你可以只替换 Agent Loop 而不动工具，可以给某个 Agent 单独挂一套沙箱和审批策略，可以在不重启进程的情况下安全卸载一个插件并让依赖它的下游先退出。**如果你的产品需要“长任务不中断、约束不丢失、上下文不污染、验收不失真”，DSH 的这六个设计面就是一份现成的工程检查清单**。

---

### 五、热门插件：MCP 生态的“必知清单”

MCP 在 2026 年已经是 AI 工具集成的事实标准，官方 servers 仓库超过 87,500 stars，awesome 列表超过 89,000。插件数量很大，但真正值得全栈开发者优先掌握的集中在少数几个方向。

#### 5.1 浏览器 / 网页自动化（最高频）

| 插件 | 维护方 | 关键数据 | 用途 |
|---|---|---|---|
| **Playwright MCP** | 微软 | 34K+ stars，浏览器自动化类第一 | 多浏览器导航、点击、截图、生成测试代码 |
| **Chrome DevTools MCP** | Google | 44K+ stars | 直接控制 Chrome DevTools，做自动化测试、故障排查、性能分析 |
| **Puppeteer MCP** | 官方 | — | 真实浏览器交互、截屏、执行 JS |

#### 5.2 代码 / 仓库 / 文档

| 插件 | 维护方 | 关键数据 | 用途 |
|---|---|---|---|
| **GitHub MCP Server** | GitHub 官方 | 30K+ stars | 仓库、Issue、PR 的直接管理 |
| **Context7 MCP** | Upstash | 57K stars | 实时拉取官方文档和指定版本代码示例，**直接压制 API 幻觉** |
| **Filesystem MCP** | Anthropic 官方 | 参考实现 | 安全的文件读写 |

#### 5.3 数据 / 数据库 / SaaS

| 插件 | 类别 | 说明 |
|---|---|---|
| **Postgres MCP Pro** | 数据库 | 直连 Postgres schema 和查询 |
| **Supabase MCP** | 数据库/BaaS | stdio / HTTP 双传输 |
| **Notion / Slack / Linear / Sentry MCP** | SaaS | 各自官方出品，覆盖知识库、协作、错误追踪 |
| **Figma AI Bridge** | 设计→代码 | 提取 Figma 设计数据，辅助精确还原设计稿 |

#### 5.4 生态入口与“元工具”

- awesome-mcp-servers

   （88.7K+ stars）：最大的 MCP 精选目录。
- Smithery

   ：最大的 MCP 市场。
- FastMCP

   （25.5K stars）：Pythonic 的 MCP Server 开发框架，如果你要自己写 MCP Server，这是首选起点

   。

**一个值得注意的趋势**：MCP 生态的竞争重点正在从“支持多少个工具”转向**渐进式工具发现、Agent 身份、异步任务、事件订阅**等治理能力。对企业环境而言，主流形态正在从“Host 直连大量 Server”转向 **Host → MCP Gateway → Server**，在 Gateway 层做鉴权、路由、工具过滤、限流和审计。

---

### 六、把上面串起来：你的“AI 接管电脑”技术栈全景

| 层次 | 你的选择 | 被 AI 接管的具体动作 |
|---|---|---|
| **桌面入口** | Windows-MCP / mcp-windows | 打开应用、点击按钮、填表单、读表格 |
| **浏览器入口** | AgentSearch（原语）/ worbrow（本地无头）/ Browserbase（云端 Agent） | 搜索、抓取、渲染 JS 页面、执行网页任务 |
| **办公套件入口** | WPS-AI（开源）/ 灵犀专业版（官方） | 读写 Word/Excel/PPT/PDF，生成可编辑成果 |
| **Agent 运行时** | DeepSeek Harness | 装配上述能力，管理长任务 Loop、上下文、沙箱、审批、状态恢复 |
| **能力插件层** | MCP 生态（Playwright / GitHub / Context7 / Figma / Postgres …） | 把外部世界标准化为模型可调用的工具 |

**一句话收束**：**Windows-MCP 给 AI 手，AgentSearch 给 AI 眼睛，WPS 插件给 AI 办公桌，DeepSeek Harness 给 AI 一套可替换、可拆卸、可长跑的“操作系统”，而 MCP 插件生态是这套操作系统上真正的应用市场。** 你需要深度理解的是 DSH 的装配机制和 MCP 的治理边界——因为当工具数量不再是瓶颈时，**“怎么安全地装、怎么干净地换、怎么在长任务里不失控”才是全栈开发者的核心竞争力**。
