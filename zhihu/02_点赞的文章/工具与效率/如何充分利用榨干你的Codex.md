# 如何充分利用榨干你的Codex

- 原文: https://zhuanlan.zhihu.com/p/2040840696542847512
- 作者: 白羊武士弗拉明戈 (https://www.zhihu.com/people/87-5-38-88)
- 我点赞: 2026-08-10 17:55
- 原文发布: 2026-05-21 17:06
- 赞同/评论: 155/4

---

这篇文章是我最近在 Twitter 上刷到的，作者是 **jason**（@jxnlco），OpenAI 技术团队成员，主要负责 Codex 相关的技术布道和产品推广。

文章系统性地讲解了 OpenAI Codex 的进阶用法——不只是一个编程助手，而是面向电脑工作的 Agent 系统。涵盖了持久 Thread、语音输入、Steering/Queuing、工具扩展、自动化、Goals、侧边栏、共享记忆等多个维度，干货很足。

下边是全文完整译文。

### 如何充分利用榨干你的Codex
大多数开发者最初使用编程 Agent 的场景都是代码相关的工作：检查代码仓库、做 diff、运行测试、打开 Pull Request。

这只是 Codex 的核心重心。但电脑上大量工作其实已经通过代码来完成了：执行 shell 命令、浏览网页、调用 API、导出文档、响应事件、触发自动化。当这些能力逐渐开放给 Codex 时，它开始不再像一个狭义上的"编程助手"，更像是一个完成电脑工作的系统。Codex 应用让这个转变变得具体。一个 Thread 可以保持上下文、使用工具、生成制品、在多次提示中持续运行，而不会在每次交换后重置。

想要更多地利用 Codex，意味着把这些能力组合起来使用：

- 持久的 Thread，保持上下文
- 语音、掌控（Steering）和队列（Queuing），让用户在关键环节保持参与
- 浏览器、电脑使用、MCP 服务器和连接器，让 Codex 在代码仓库之外行动
- Thread 自动化和 Goals，让用户在离开时也能继续工作
- 侧边栏，用户可以在那里审查代码、文档、幻灯片和其他制品

### 持久的 Thread

>  持久的 Thread：长期运行的 Codex Thread，在多次会话中保持工作上下文。

置顶 Thread 是保持持久 Thread 的一种方式。它们对重复性工作流很有用，例如：

- 首席助理 Thread
- 发布 Thread
- 文档审查 Thread
- 专用于外部监控的 Thread
这些是持久的工作空间，而不是短对话。Codex 可以随时间推移重新访问它们，保留先前的决策、偏好和工作上下文——否则这些每次都要从头重建。

置顶 Thread 快捷方式让这变得实用。Command-1 到 Command-9 可以直接跳转到已保存的 Thread。

### 语音输入
语音输入之所以有价值，是因为它能在想法被压缩成精心润色的文字之前捕捉到粗糙版本。

Codex 内置语音输入。它特别适合那些说起来很自然但打字却很别扭的模糊起点：

>  我觉得有人在 Slack 里提过一个叫 Ben 的人。
我不记得细节了。
请帮我查一下。

对于可以搜索、收集上下文并报告结果的 Agent 来说，这通常就够了。

对于一个两三分钟的思想倾诉也很好——在任务完全成型之前。

文字记录也是如此。原始的会议记录或口述的计划笔记往往比简短的摘要提供更好的素材，因为它保留了不确定性、重点和未完成的思路。

### 掌控（Steering）和队列（Queuing）
语音与对活动的明确控制结合使用时更有价值。

>  掌控（Steering）：在当前步骤完成之前，用新的方向打断进行中的 Codex 任务。

掌控（Steering）适用于 Agent 走向错误、需要立即纠正的情况。例如在网站审查期间，用户可以在侧边栏标注页面的同时打断工作：

- 把这个弄小一点
- 这两个元素之间的间距感觉不对
- 这段文字错了

>  队列（Queuing）：在工作完成后为 Codex 添加任务。

队列（Queuing）则不同。它不会打断正在进行的任务，而是把下一个任务加入队列。用户可能会说：

>  工作完成后，把预览链接发到 Slack 给审查人。

掌控（Steering）改变 Codex 现在正在做的事。队列（Queuing）改变接下来应该发生什么。两者都让用户在工作时保持密切参与。

### 工具和扩展范围
一旦 Thread 有了连续性，下一个问题就是它能作用于什么。Codex 可以向外扩展：

- [$browser](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/app/browser)：侧边栏应用内浏览器，Codex 可以在那里检查和标注网页
- [@chrome](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/app/chrome-extension)：登录状态浏览器和基于 Chrome 的工作流
- [@computer](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/app/computer-use)：只能通过桌面 GUI 访问的工作
$browser 适合侧边栏浏览器审查。@chrome 适合依赖于用户 Chrome 环境的登录浏览器工作。@computer 适合只能通过桌面 GUI 访问的任务。

MCP 服务器和连接器把同样的思路延伸到工作流的其余部分。[Slack](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/integrations/slack)、[Gmail](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/api/docs/guides/tools-connectors-mcp) 和 [日历](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/api/docs/guides/tools-connectors-mcp) 很关键，因为许多重要任务首先以消息、收件箱或日程问题的形式出现，然后才变成代码。

技能（Skills）让重复性工作流可复用。一旦工作流被证明有用，就[把它打包成 Skill](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/skills)，这样 Codex 就不必每次从头学习流程了。

### 随时随地工作
[Codex 移动应用](https://link.zhihu.com/?target=https%3A//openai.com/index/work-with-codex-from-anywhere/) 改变了用户必须待在桌前的场景。任务可以在一台 Mac 上开始——那里有文件、权限和本地设置——然后用户在手机上继续跟进。本地环境保持不变；用户不必切换。

这在碎片时间很重要。用户可以在 Codex 运行较长任务时离开桌子，在外面时回答问题，批准下一步，或者在回来之前引导 Thread。

### 自动化
[自动化（Automations）](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/app/automations) 按计划运行 Codex 工作。定期任务应该从工作区全新开始时使用计划的自动化，例如每日报告或常规代码仓库检查。当计划应该回到有运行上下文的活跃对话时使用 Thread 自动化。

>  Thread 自动化：心跳式定期唤醒，返回到同一个 Codex Thread 按计划运行。

置顶 Thread 有用，但它们仍然等待用户回来。Thread 自动化可以每隔几分钟或几小时检查一次，持续到满足某个条件，并随着时间调整节奏。

首席助理 Thread 可以每 30 分钟运行一次：

>  每 30 分钟检查 Slack 和 Gmail 中需要我注意的未回复消息。
帮我优先处理最重要的事项。
如果有人问我一个问题，深入研究答案并起草回复，但不发送。

当用户回来时，收集上下文最昂贵的部分往往已经完成。人类仍然决定什么会被发送。

Thread 自动化也适合反馈循环。Thread 自动化可以监视 Pull Request 评论、Google Docs 评论或 Slack 回复，并在用户离开时保持周围的工作进行。

想象一个动画工作流：审查人在 Slack 中分享视频。Thread 自动化可以按计划检查 Thread，在评论到达时渲染新版本，并在同一 Thread 中回复并标注审查人。如果一个集成无法完成最终上传，桌面自动化可以通过 GUI 完成最后一步。

循环跨越 Slack 收集反馈、代码仓库进行渲染，以及桌面自动化完成最终上传。

### Goals
当任务有真实的终点线、Agent 可以持续推进时，Goals 最强大。弱目标的例子：

>  在这个 Markdown 文件中实现这个计划。

更强的目标有可衡量的成功标准。

例如，工程师可能通过设置新目录、定义目标、明确终点线将内部工具从 Python 迁移到 Rust：新实现直到单元测试通过才算完成。

Goal 结合了持续执行和验证器。用户定义结果、停止条件，以及判断 Codex 是否正在接近目标的信号。

有用的验证器包括：

- 测试套件
- 基准测试
- Bug 复现
- 验证矩阵
- 必须持续通过的端到端工作流
雄心很重要，但没有验证就只是愿望。

### 侧边栏
[侧边栏](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/app/features) 让工作在产生它的对话旁边进行。不必导出制品和切换上下文，用户可以直接在原地审查。输出可能是代码，但也可能是幻灯片、PDF、网页、表格或其他沿途创建的制品。

它在四种工作中特别有用：

- 检查制品
- 标注需要更改的地方
- 操作网页表面
- 审查变更
侧边栏让用户直接在原地审查 Markdown、电子表格、数据表格、文档和幻灯片。他们可以在不中断循环的情况下检查、标注和修改制品。

幻灯片或 PDF 可以保持打开在生成它的 Thread 旁边，准备好直接审查和修复。

[应用内浏览器](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/app/browser) 让 Codex 检查渲染后的页面、控制它，并直接在审查中的表面响应标注。页面或制品上的评论留在工作循环内，而不是成为单独的交接。

网页既是输出也是控制表面。Codex 可以构建制品、在侧边栏打开它、检查它、调试它，并在原地持续改进同一个对象。

这些表面特别好：

- index.html 用于轻量级静态制品
- Storybook 用于 UI 审查
- Remotion Studio 用于程序化动画
- 基于浏览器的幻灯片演示
- 数据应用用于分析工作流
单个 index.html 文件可以成为不需要服务器的持久交互制品。Thread 自动化也可以随时间刷新静态制品，这样 Thread 在用户回来时有新东西等待。

### 共享记忆
长期运行的 Thread 在任何单一对话之外共享记忆时变得更有用。

>  共享记忆：持久化的上下文，存储在任何单个 Thread 之外，以便未来的工作可以从明确可审查的内容恢复。

一个持久的模式是将持久 Thread 锚定在 Obsidian 保险库中。实际上，这意味着一个纯文本文件夹，保持简单易检查、编辑、移动和长期保存。团队可以将该文件夹存储在云存储、Git、Dropbox、Google Drive 或其他适合工作流的同步层中。

一个保险库可能长这样：

``vault/
├── TODO.md
├── people/
├── projects/
├── agent/
└── notes/
``
在顶层，AGENTS.md 可以定义 Codex 应该如何随着对人员、项目、决策和开放循环的了解来更新该工作区。

不要复制一个完全相同的保险库结构。教 Agent 持久的上下文应该放在哪里，应该保留什么上下文，以及何时不应该产生折腾。

一个实用的 AGENTS.md 可能会说：

- 将 ~/vault 视为持久工作记忆。
- 优先使用规范笔记而不是笔记扩散。
- 明确路由 TODO、人员、项目、日常摘要和草稿笔记。
- 保留决策、阻碍因素、负责人、日期和有用的链接。
- 如果没有有意义的变化，不要折腾保险库。
代码仓库存放代码。保险库存放滚动上下文：涉及的人员、发生了什么变化、什么被阻碍了、什么需要跟进，以及在其他会话之间会消失的什么。

重要上下文不应该只存在于对话记录中。把它写在一个未来的 Thread 可以重新接上的地方。

Codex 在设置 > 个性化 > 记忆中还有第一方[记忆功能](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/memories)。它们为偏好、重复工作流和已知陷阱提供本地召回层。它们补充了明确的书面上下文，而不是取代它。[Chronicle](https://link.zhihu.com/?target=https%3A//developers.openai.com/codex/memories/chronicle) 以同样的方向推动，帮助 Codex 从最近的屏幕上下文构建记忆。

### 从代码向外扩展
Codex 仍然从代码开始。但围绕代码的更多工作现在可以通过同一个系统触达：MCP 服务器、浏览器表面、桌面控制、Thread 自动化和可审查的制品。

这改变了控制模型。掌控（Steering）打断进行中的工作。队列（Queuing）排列下一个任务。Thread 自动化在用户离开时保持 Thread 活跃。Goals 添加了 Codex 可以持续努力的明确终点线。

Codex 现在可以将工作流从指令带到执行再到制品审查，即使工作离开了代码仓库。

翻译自 jason (@jxnlco) 的 Twitter/X 文章 "Getting the Most out of Codex"
原文发布于 2026-05-20
