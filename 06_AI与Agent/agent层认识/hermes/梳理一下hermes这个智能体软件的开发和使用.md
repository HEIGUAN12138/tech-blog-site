# 梳理一下hermes这个智能体软件的开发和使用

> 来源：https://blog.csdn.net/safsdfooo/article/details/163211867  
> 发布：2026-07-26 11:38:11  
> 标签：java  
> 阅读：305

首先说一下

智能体这个概念

我们才好去理解hermes

所谓的智能体，就是在数字环境，也就是电脑，服务器，或者手机里

可以理解人类意图指令

在网络，数字环境下，收集整理信息

操作软件

输出，人类意图的答案，或者结果

我们把握住，智能体

主要把握两个层面

1.智能体，怎么安装配置到电脑上，开发hermes的范式是什么，在哪个位置，修改什么内容

2.智能体逻辑提供了哪些机制供使用

这里就不做大篇幅介绍了，大致介绍一下

hermes的网关系统

hermes的llm

hermes的记忆系统

![在这里插入图片描述](https://i-blog.csdnimg.cn/direct/0e5438bd47f14eff92bb1b09281f03b2.png)

由于智能体的作用是，交互数字环境的信息和软件

我没有那么大的需求，codex就可以满足很多了

这里，可以对hermes是什么

有什么功能

怎么配置，和开发

有需要的可以去做一个好的工程

你对智能体的理解很准确。基于你提供的框架，我们来看看 **Hermes Agent** 这个项目具体是什么，以及如何上手。

#### 🤖 什么是 Hermes Agent？

Hermes Agent 是一个由 AI 实验室 Nous Research 开发的开源、**“自进化”AI 智能体框架**。它与你提到的 Codex 类似，但更强调**持久化记忆**和**自主学习能力**。

- 核心特点

   ：它内置了一个 “学习循环”

    。这意味着它会从每一次与你的交互和任务执行中学习，将成功经验沉淀为可复用的“技能”，并随着时间的推移，越来越了解你和你的工作方式。
- 开源与流行度

   ：Hermes Agent 采用 MIT 开源许可，在 GitHub 上非常受欢迎，Star 数已超 10 万。

---

#### ⚙️ 核心机制：你提到的三个系统

你提到的网关、LLM和记忆系统，正是Hermes Agent的核心支柱：

1. **消息网关 (Gateway)**：这是 Hermes 的“耳朵和嘴巴”。它是一个**统一的消息接入层**，让你能通过多种平台与它交互，而智能体本身只需运行在服务器上。

   - 支持平台

      ：包括 Telegram、Discord、Slack、WhatsApp、Signal 等。
   - 工作方式

      ：无论你在哪个平台发消息，网关都会接收并传递给核心引擎，处理完后再将结果通过同一平台返回。
2. **大语言模型 (LLM)**：这是 Hermes 的“大脑”，负责理解指令和生成回复。它的设计非常灵活，**不绑定任何特定模型**。

   - 模型支持

      ：支持超过 200 种模型，包括 OpenRouter、OpenAI、Anthropic、Google、DeepSeek 等，甚至支持本地部署的模型。
   - 切换方式

      ：更换模型非常简单，只需一条 hermes model

       命令即可。
3. **记忆系统 (Memory System)**：这是 Hermes 实现“自进化”和“越用越懂你”的关键。它采用**三层架构**：

   - 短期工作记忆

      ：维持当前对话的连贯性。
   - 长期情景记忆

      ：跨会话记住你的偏好、项目背景等信息，存储在本地 SQLite 数据库中，并支持全文检索。
   - 程序化技能记忆

      ：将反复执行的复杂操作固化为可复用的“技能”。技能是结构化的 Markdown 文档，并能被渐进式加载以优化上下文窗口。

---

#### 🛠️ 如何安装、配置与开发

##### 1. 安装配置

Hermes Agent 的安装和配置非常简便：

- 一键安装

   ：在 Linux、macOS 或 WSL2 环境下，执行以下命令即可：```bash
   curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash
   ```
- 验证安装

   ：安装完成后，运行 hermes --version

    验证。
- 配置文件

   ：核心配置文件位于 ~/.hermes/config.yaml

   。你可以直接编辑它，或使用 hermes config set

    命令进行配置。
- 配置模型密钥

   ：你需要配置 LLM 的 API Key 才能使用。例如，配置一个 OpenAI 兼容的接口：```yaml
   model:
     default: gpt-4
     provider: custom
     base_url: https://api.openai.com/v1
     api_key: YOUR_API_KEY
   ```

   具体参数根据你选择的模型提供商而定。

##### 2. 开发与扩展

你可以通过多种方式扩展 Hermes Agent 的能力：

- 工具集 (Toolsets)

   ：这是扩展 Hermes 能力的主要机制

   。每个工具都属于一个工具集，启用后即可被智能体调用。Hermes 内置了 70 多种工具。
- 技能 (Skills)

   ：你可以手动编写或让 Hermes 自动生成技能。一个技能本质上是一个 Markdown 文档，描述了完成特定任务的步骤。
- 子代理 (Subagents)

   ：Hermes 支持生成隔离的子代理来并行处理任务

   ，提高效率。
- MCP 集成

   ：支持连接 MCP (Model Context Protocol) 服务器，进一步扩展其功能。
- API 模式

   ：对于开发者，核心逻辑在 run_agent.py

    的 AIAgent

    类中。Hermes 使用 OpenAI Python SDK 作为 API 客户端，通过配置 base_url

    来对接不同提供商。

---

#### 💎 总结

总的来说，Hermes Agent 是一个功能强大、设计超前的开源智能体框架。它的核心优势在于**持久化的记忆**和**自我进化的能力**。

- 如果你需要一个能长期陪伴、不断学习、越用越聪明

   的AI助手，Hermes Agent 是一个非常值得探索的选择。
- 它的安装和基本配置非常简单，可以快速上手体验。
- 它的架构设计也为开发者提供了丰富的扩展接口，方便进行深度定制。

其官方文档提供了非常详尽的指南，是深入学习的绝佳起点。
