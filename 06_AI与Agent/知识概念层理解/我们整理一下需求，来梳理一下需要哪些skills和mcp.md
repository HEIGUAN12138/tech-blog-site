# 我们整理一下需求，来梳理一下需要哪些skills和mcp

> 来源：https://blog.csdn.net/safsdfooo/article/details/163569232  
> 发布：2026-08-07 17:12:35  
> 标签：java  
> 阅读：200

我们整理一下需求，来梳理一下需要哪些skills和mcp

需求整理

**一.it项目开发流程**

1.开发系统设计阶段，涉及的软件

2.编码阶段涉及的软件

3.项目管理，开发节奏涉及的软件

4.服务器管理，部署，涉及到的软件

### 二.智能体辅助层面

1.增加智能体智能的skill

2.增加智能体获取信息渠道的skill

3.增加智能体机制的，比方说记忆系统相关的skill

**三.学习新的领域需要的技术栈**

1.学习内容，视频相关的插件 软件

2.对于工程类学习，大的学习内容，技巧相关的插件，软件

我来帮你系统梳理需求，并对应到Skills和MCP（Model Context Protocol）的配置建议。

---

### 一、IT项目开发流程

#### 1. 系统设计阶段

| 涉及软件/工具 | 需要的Skill | 需要的MCP |
|---|---|---|
| 需求文档（Word/飞书/Notion） | 文档阅读、摘要生成 | `fetch`（获取在线文档） |
| 架构图（Draw.io/Visual Paradigm/Figma） | 图表解读、架构建议 | 暂无直接MCP |
| 数据库设计（MySQL Workbench/ERD工具） | SQL生成、ER图理解 | `sqlite`/`postgres`（数据库探索） |
| API设计（Swagger/Postman/YApi） | API文档生成、接口规范建议 | `fetch`（读取Swagger JSON） |
| 原型设计（Axure/Figma/Sketch） | UI/UX建议 | 暂无 |

**建议Skill：** `architecture-advisor`、`api-designer`、`db-schema-helper`

---

#### 2. 编码阶段

| 涉及软件/工具 | 需要的Skill | 需要的MCP |
|---|---|---|
| IDE（VS Code/IntelliJ/Goland） | 代码生成、代码审查、重构建议 | `filesystem`（读写本地代码） |
| 版本控制（Git/GitHub/GitLab） | Commit信息生成、PR描述、Code Review | `github`/`gitlab` MCP |
| 包管理器（npm/go mod/pip/maven） | 依赖建议、版本升级 | `fetch`（查文档） |
| 单元测试（Jest/pytest/JUnit） | 测试用例生成、Mock建议 | `filesystem` |
| 调试工具（Chrome DevTools/Postman） | Bug分析、日志解读 | `fetch`/`http` |

**建议Skill：** `code-generator`、`code-reviewer`、`test-writer`、`git-commit-helper`

---

#### 3. 项目管理与开发节奏

| 涉及软件/工具 | 需要的Skill | 需要的MCP |
|---|---|---|
| 项目管理（Jira/Trello/飞书/钉钉） | 任务拆解、优先级排序、会议纪要 | `fetch`（读取API）或自定义MCP |
| 文档协作（Notion/Confluence/飞书文档） | 周报/技术文档生成 | `fetch`/`filesystem` |
| 沟通工具（Slack/飞书/微信） | 消息摘要、提醒 | 需自定义（各平台API） |
| 敏捷管理（Scrum/Kanban） | 燃尽图分析、迭代规划建议 | 暂无 |

**建议Skill：** `project-planner`、`meeting-summarizer`、`retrospective-helper`

---

#### 4. 服务器管理与部署

| 涉及软件/工具 | 需要的Skill | 需要的MCP |
|---|---|---|
| 服务器（Linux/Windows Server） | Shell脚本生成、运维命令建议 | `terminal`（执行命令） |
| 容器化（Docker/Kubernetes） | Dockerfile生成、K8s YAML编写 | `filesystem` |
| CI/CD（Jenkins/GitHub Actions/GitLab CI） | Pipeline配置、部署脚本 | `github`/`gitlab` MCP |
| 监控（Prometheus/Grafana/Zabbix） | 监控配置、告警规则建议 | `fetch`（API查询） |
| 日志（ELK/Loki） | 日志查询语句、问题定位 | `fetch`（ES查询） |
| 云服务（AWS/阿里云/腾讯云） | 架构成本优化、资源配置建议 | 需自定义（云API MCP） |

**建议Skill：** `devops-helper`、`docker-expert`、`k8s-helper`、`cloud-architect`

---

### 二、学习新领域所需的技术栈

#### 1. 学习内容与视频相关

| 涉及软件/工具 | 需要的Skill | 需要的MCP |
|---|---|---|
| 视频平台（B站/YouTube/慕课网） | 视频内容总结、知识点提取 | `fetch` + 自定义爬虫MCP |
| 笔记工具（Notion/飞书/Obsidian/语雀） | 知识整理、思维导图生成 | `filesystem`/`fetch` |
| PDF/电子书（微信读书/Adobe Acrobat） | PDF摘要、关键信息提取 | `filesystem`（读取PDF） |
| 代码示例（GitHub/GitLab/Gitee） | 代码理解、示例提取 | `github` MCP |
| 在线文档（MDN/官方Docs/Stack Overflow） | 技术要点总结、速查表生成 | `fetch` |

**建议Skill：** `video-summarizer`、`knowledge-organizer`、`flashcard-generator`

---

#### 2. 工程类学习（大型项目/复杂技术栈）

| 涉及软件/工具 | 需要的Skill | 需要的MCP |
|---|---|---|
| 源码阅读（GitHub/本地仓库） | 代码结构分析、调用链路追踪 | `github` + `filesystem` |
| 架构图/流程图（Draw.io/ProcessOn） | 架构解读、技术选型分析 | 暂无 |
| 技术博客/论文（arXiv/Medium/知乎） | 论文摘要、技术趋势分析 | `fetch` |
| 实战项目（本地IDE/在线IDE） | 项目脚手架生成、错误调试 | `filesystem` + `terminal` |
| 学习规划（Notion/Excel/思维导图） | 学习路径规划、里程碑设定 | `filesystem` |

**建议Skill：** `code-explorer`、`learning-path-planner`、`tech-stack-advisor`、`project-scaffolder`

---

### 三、整体Skill与MCP规划建议

#### Skill（可自定义的AI能力）

| Skill名称 | 用途 |
|---|---|
| `code-generator` | 多语言代码生成 |
| `code-reviewer` | 代码审查与优化建议 |
| `test-writer` | 单元测试/集成测试生成 |
| `doc-generator` | 技术文档/API文档生成 |
| `devops-helper` | Docker/K8s/CI-CD脚本生成 |
| `git-commit-helper` | 规范的Commit消息生成 |
| `architecture-advisor` | 系统架构设计建议 |
| `learning-path-planner` | 学习路线规划 |
| `knowledge-summarizer` | 内容摘要与知识整理 |
| `sql-expert` | 复杂SQL生成与优化 |
| `debug-helper` | 错误日志分析与调试建议 |

---

#### MCP（需要配置的服务器）

| MCP名称 | 用途 | 优先级 |
|---|---|---|
| `filesystem` | 读写本地文件/代码 | ⭐⭐⭐⭐⭐ |
| `github` / `gitlab` | 仓库操作、PR/MR管理 | ⭐⭐⭐⭐⭐ |
| `terminal` | 执行Shell/命令 | ⭐⭐⭐⭐ |
| `fetch` | HTTP请求，读取在线文档 | ⭐⭐⭐⭐ |
| `sqlite` / `postgres` | 数据库查询与Schema分析 | ⭐⭐⭐ |
| `puppeteer` | 网页抓取（视频标题/文档） | ⭐⭐⭐ |
| `slack` / `notion` | 团队协作（可选） | ⭐⭐ |
| 云服务MCP（AWS/Azure/阿里云） | 云资源管理（可选） | ⭐⭐ |

---

### 四、推荐的优先级实施顺序

1. Phase 1

   ：配置 filesystem

   、fetch

   、terminal

    三个基础MCP
2. Phase 2

   ：开发 code-generator

   、code-reviewer

    等编码Skill
3. Phase 3

   ：接入 github

    MCP，开发项目管理类Skill
4. Phase 4

   ：按需开发学习辅助类Skill

---

### 二、智能体辅助层面 - 完整Skill与机制设计

好的，我来帮你系统梳理智能体（Agent）辅助层面的能力建设，包括**智能增强**、**信息获取**、**记忆机制**三大维度。

---

### 1. 智能体智能增强（Agent Intelligence）

让AI更"聪明"的Skill，提升推理、决策、自我优化能力。

| Skill名称 | 核心能力 | 使用场景 | 输入 | 输出 |
|---|---|---|---|---|
| `chain-of-thought` | 思维链推理 | 复杂问题拆解、架构设计、Bug根因分析 | 复杂问题描述 | 分步推理过程+结论 |
| `tree-of-thought` | 多路径探索 | 技术选型、方案对比、多解问题 | 问题+约束条件 | 多个方案路径+评估+最优推荐 |
| `self-reflection` | 自我反思/纠错 | 代码审查后自查、方案自检 | 初版输出 | 自我发现的缺陷+修正版 |
| `self-consistency` | 多路径一致性校验 | 关键决策、安全敏感场景 | 同一问题的多次推理结果 | 共识结论+分歧点分析 |
| `plan-and-solve` | 先规划后执行 | 大型重构、项目初始化、复杂迁移 | 目标+约束 | 分步执行计划+每步产出 |
| `reasoning-verifier` | 推理过程验证 | 逻辑推导、数学/算法问题 | 推理链条 | 逻辑漏洞标注+修正建议 |
| `abstraction-helper` | 抽象能力增强 | 识别模式、抽取公共逻辑、设计模式应用 | 具体实现代码 | 抽象后的通用方案 |
| `analogical-reasoning` | 类比推理 | 借鉴其他领域方案、迁移学习 | 当前问题+参照领域 | 迁移方案+适配建议 |
| `counterfactual-thinking` | 反事实推理 | 风险评估、故障预案 | 当前方案 | "如果…会怎样"的分析+预案 |
| `constraint-solver` | 约束求解优化 | 资源分配、调度优化、配置调优 | 约束条件集合 | 满足约束的最优解 |
| `quality-self-evaluator` | 输出质量自评 | Skill输出前的质量控制 | 任何输出 | 质量评分+改进建议 |
| `skill-composer` | 多Skill组合编排 | 复杂任务需要多个Skill串联 | 任务描述 | 子任务分解+Skill调用序列 |

#### 核心Skill详细设计示例

📌 chain-of-thought Skill 详细设计

```markdown
# Chain-of-Thought Skill

## 触发条件
- 用户问题包含"分析"、"推理"、"为什么"、"根因"等关键词
- 问题复杂度高（多步骤、多变量）
- 用户明确要求"一步步思考"

## 执行流程
1. 问题重述 - 用自己的话重新表述问题
2. 已知条件提取 - 列出所有已知信息和约束
3. 分步推理 - 每步给出推理依据和中间结论
4. 假设标注 - 明确标注假设（⚠️假设：...）
5. 结论推导 - 基于推理得出结论
6. 置信度声明 - 标注对结论的信心程度

## 输出格式
"""
## 推理过程
### Step 1: [推理步骤名称]
- 依据：[事实/知识]
- 推理：[逻辑推导]
- 中间结论：[...]

### Step 2: ...
...
## 最终结论
[结论]
## 置信度：[高/中/低]
## 待验证项
[需要进一步确认的点]
"""
```

📌 self-reflection Skill 详细设计

```markdown
# Self-Reflection Skill

## 核心机制
在输出正式结果前，强制进行三轮自我质询：

### 第一轮：完整性检查
- 是否覆盖了所有需求点？
- 是否有遗漏的边界条件？
- 是否有未考虑的异常场景？

### 第二轮：质量检查
- 方案是否最优？有无更优替代？
- 代码是否有性能问题？
- 是否存在安全/合规风险？

### 第三轮：可执行性检查
- 方案在实际环境中是否可行？
- 是否需要前置准备？
- 是否有依赖未声明？

## 输出格式
"""
## 初版方案
[原始输出]

## 自我反思
### 完整性反思
- ✅ 已覆盖：...
- ⚠️ 遗漏：... → 补充

### 质量反思
- ✅ 优点：...
- ⚠️ 待改进：... → 优化

### 可执行性反思
- ✅ 可行
- ⚠️ 需要注意：...

## 修正版方案
[最终输出]
"""
```

---

### 2. 信息获取渠道增强（Information Acquisition）

让AI能触达更多信息源，提升知识覆盖和实时性。

| Skill名称 | 核心能力 | 信息来源 | 使用场景 | 输入 | 输出 |
|---|---|---|---|---|---|
| `web-searcher` | 全网搜索整合 | 搜索引擎（Google/Bing/DuckDuckGo） | 未知问题调研、最新技术查证 | 搜索词 | 搜索结果摘要+来源链接 |
| `doc-fetcher` | 官方文档精准检索 | 技术官方Docs（MDN/Spring/React/Go等） | API用法确认、配置参数查证 | 技术名+关键词 | 官方文档摘要+示例代码 |
| `stackoverflow-query` | 技术问答检索 | Stack Overflow | 错误排查、常见问题方案 | 错误信息/问题 | 高赞回答摘要+多方案对比 |
| `arxiv-reader` | 学术论文检索与解读 | arXiv/Google Scholar | 新技术调研、算法研究 | 论文标题/关键词 | 论文摘要+核心方法+创新点 |
| `news-reader` | 技术资讯获取 | Hacker News/Dev.to/技术博客 | 技术趋势、生态动态 | 兴趣领域 | 最新资讯摘要+趋势分析 |
| `github-trending` | GitHub热门项目追踪 | GitHub Trending | 技术选型参考、学习资源发现 | 语言/周期 | Trending项目列表+描述+Star趋势 |
| `cn-community-query` | 中文技术社区检索 | 知乎/掘金/CSDN/博客园 | 中文场景问题、国内技术实践 | 中文关键词 | 精选中文文章摘要 |
| `internal-knowledge-query` | 内部知识库检索 | 公司Wiki/飞书/Notion/Confluence | 内部规范、历史决策、经验沉淀 | 查询条件 | 内部文档摘要 |
| `multi-source-merge` | 多源信息融合 | 多个信息来源 | 综合调研、技术选型 | 查询主题 | 多源交叉验证后的综合结论 |
| `rss-reader` | RSS订阅源读取 | 配置的RSS源 | 订阅技术博客、个人知识流 | 源列表 | 最新文章列表+摘要 |
| `pdf-extractor` | PDF内容提取 | PDF文档/电子书 | 技术书籍检索、论文精读 | PDF文件 | 结构化文本+章节摘要 |
| `youtube-transcript` | 视频内容提取 | YouTube（字幕） | 技术演讲/教程内容检索 | 视频URL | 字幕文本+关键点摘要 |
| `wechat-public-query` | 微信公众号检索 | 微信公开文章 | 中文深度技术文章 | 关键词 | 公众号文章列表+摘要 |
| `api-doc-generator` | API文档转结构化知识 | Swagger/OpenAPI/Postman | API集成开发 | API文档URL | 结构化API知识（参数/示例/错误码） |

#### 核心Skill详细设计示例

📌 web-searcher Skill 详细设计

```markdown
# Web-Searcher Skill

## 执行流程
1. 查询意图分析 - 识别是技术问题、概念解释、还是事实查询
2. 搜索词优化 - 生成3-5个不同角度的搜索词
3. 并发搜索 - 使用fetch MCP同时查询多个搜索引擎
4. 结果筛选 - 按权威性/时效性/相关性过滤
5. 信息融合 - 提取每个结果的核心信息，避免重复
6. 来源标注 - 每条信息标注来源URL和可信度

## 搜索策略
| 问题类型 | 搜索策略 |
|---|---|
| 技术错误 | "[错误信息] solution" + "[技术栈] [错误码]" |
| 概念理解 | "[概念名] explained" + "[概念名] 深入理解" |
| 技术选型 | "[技术A] vs [技术B] comparison" |
| 最新动态 | "[主题] 2026" + "[主题] latest" |

## 输出格式
"""
## 搜索查询
[实际使用的搜索词]

## 搜索结果摘要
### 来源1：[标题] 🔗[URL]
- 核心信息：[...]
- 可信度：[高/中/低]

### 来源2：[标题] 🔗[URL]
- 核心信息：[...]
- 可信度：[高/中/低]

## 综合结论
[多源整合后的答案]

## 待验证项
[需要进一步确认的信息]
"""
```

📌 multi-source-merge Skill 详细设计

```markdown
# Multi-Source-Merge Skill

## 核心机制
当同一问题存在多个信息源时，执行以下融合流程：

### Step 1: 信息分拣
- 共识信息（所有来源一致） → ✅ 高置信度采纳
- 分歧信息（来源说法不同） → ⚠️ 标记争议，分析原因
- 独有信息（仅一个来源提及） → ℹ️ 标注低置信度

### Step 2: 权威性加权
- 官方文档 > 权威社区 > 个人博客 > 论坛问答
- 2026年信息 > 2025年 > 更早

### Step 3: 综合生成
- 优先展示高置信度共识信息
- 对分歧点说明不同观点及理由
- 给出综合建议和决策参考

## 使用场景
- 技术选型调研（多篇评测交叉验证）
- 解决方案决策（多方案对比）
- 知识学习（多个教程互补）
```

---

### 3. 智能体记忆机制（Memory System）

让AI具备跨会话的记忆能力，持续积累用户上下文和经验。

| Skill名称 | 核心能力 | 存储内容 | 使用场景 | 生命周期 |
|---|---|---|---|---|
| `user-profile-memory` | 用户画像记忆 | 技术栈偏好、项目背景、角色定位 | 个性化推荐、上下文感知 | 长期永久 |
| `project-context-memory` | 项目上下文记忆 | 当前项目结构、技术选型、代码风格 | 代码生成一致性、上下文理解 | 项目周期 |
| `decision-memory` | 决策历史记忆 | 过往技术决策+理由+结果 | 避免重复决策、追溯决策原因 | 长期永久 |
| `preference-memory` | 用户偏好记忆 | 代码风格（缩进/命名）、输出格式偏好 | 个性化输出风格 | 长期永久 |
| `conversation-memory` | 对话历史记忆 | 当前会话的完整上下文 | 长对话中的指代理解 | 会话周期 |
| `lesson-learned-memory` | 经验教训记忆 | 踩坑记录、有效方案、无效尝试 | 避免重复错误、复用成功经验 | 长期永久 |
| `skill-usage-memory` | Skill使用统计 | 各Skill调用频率、成功率 | Skill推荐排序、自动优化 | 长期永久 |
| `feedback-memory` | 用户反馈记忆 | 用户对输出的评分/修正 | 持续优化输出质量 | 长期永久 |
| `task-progress-memory` | 任务进度记忆 | 大型任务的完成进度 | 跨会话任务续接 | 任务周期 |
| `knowledge-graph-memory` | 知识图谱记忆 | 实体关系网络（概念/技术/人/项目） | 知识关联推荐、智能问答 | 长期永久 |
| `context-window-manager` | 上下文窗口管理 | 当前会话token使用、关键信息优先级 | 长对话中的上下文截断优化 | 会话周期 |
| `episodic-memory` | 情节记忆 | 重要交互完整记录 | 复盘、知识提取 | 长期永久 |

#### 记忆系统架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                      记忆系统架构                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │   短期记忆    │    │   工作记忆    │    │   长期记忆    │ │
│  │ (会话上下文)  │───▶│ (当前任务)    │───▶│ (持久存储)   │ │
│  │   TTL:会话结束 │    │  TTL:任务完成 │    │   TTL:永久    │ │
│  └──────────────┘    └──────────────┘    └──────────────┘ │
│         │                    │                    │         │
│         ▼                    ▼                    ▼         │
│  ┌─────────────────────────────────────────────────────┐  │
│  │              Memory MCP (存储层)                    │  │
│  │  ┌───────┐  ┌───────┐  ┌───────┐  ┌───────────┐  │  │
│  │  │ SQLite │  │  JSON  │  │ Vector │  │ Redis     │  │  │
│  │  │(结构化)│  │(文档)  │  │(语义)  │  │(缓存/过期)│  │  │
│  │  └───────┘  └───────┘  └───────┘  └───────────┘  │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### 核心Skill详细设计示例

📌 user-profile-memory Skill 详细设计

````markdown
# User-Profile-Memory Skill

## 存储结构
```json
{
  "user_id": "unique_id",
  "tech_stack": {
    "languages": ["Go", "TypeScript", "Python"],
    "frameworks": ["React", "Gin", "Django"],
    "databases": ["PostgreSQL", "Redis"],
    "devops": ["Docker", "Kubernetes", "AWS"]
  },
  "role": "后端开发工程师",
  "experience_level": "中级",
  "industry": "互联网金融",
  "preferences": {
    "code_style": {
      "indent": 4,
      "use_semicolon": false,
      "naming": "camelCase"
    },
    "output_style": "简洁直接，带代码示例",
    "language": "中文"
  },
  "current_projects": [
    {
      "name": "支付系统重构",
      "tech_stack": ["Go", "gRPC", "PostgreSQL"],
      "start_date": "2026-01"
    }
  ],
  "learning_goals": ["系统设计", "分布式事务"],
  "frequent_topics": ["微服务", "数据库优化", "代码规范"]
}
````

### 触发更新时机

- 用户明确告知技术栈变化
- 用户对某领域持续提问（自动推断）
- 项目启动/结束
- 用户修改偏好设置

### 使用方式

每次对话开始时自动加载，用于：

1. 个性化代码风格（生成代码时）
2. 推荐相关技术方案（优先使用用户熟悉的）
3. 调整解释深度（基于经验水平）
4. 连接当前问题与过往项目（历史经验复用）

````
📌 lesson-learned-memory Skill 详细设计

```markdown
# Lesson-Learned-Memory Skill

## 存储结构
```json
{
  "lessons": [
    {
      "id": "lesson_001",
      "topic": "Go并发死锁",
      "context": "使用channel+waitgroup处理批量任务",
      "problem": "死锁导致任务永久阻塞",
      "root_cause": "先写channel后close导致消费者提前退出",
      "solution": "先close channel再执行wg.Wait()",
      "tags": ["Go", "并发", "死锁"],
      "created_at": "2026-01-15",
      "project": "支付系统",
      "severity": "高"
    }
  ]
}
````

### 核心机制

#### 自动记录

当对话中出现"踩坑"、“报错”、"解决了"等关键词时，主动询问是否记录

#### 主动查询

当遇到相似问题时：

1. 提取当前问题的关键词/标签
2. 在lesson存储器中检索相似案例
3. 提示用户：“根据历史经验，类似问题曾出现过…”

#### 经验复用

在技术决策时，自动关联历史经验：

- “根据你之前的经验，[技术A]在[场景]中曾出现过[问题]”
- “上次你采用[方案B]解决了类似问题”

### 使用场景

- 错误排查时快速检索历史解决方案
- 技术决策时参考历史决策后果
- 新人Onboarding时知识传承

````
📌 knowledge-graph-memory Skill 详细设计

```markdown
# Knowledge-Graph-Memory Skill

## 图结构设计
````

实体类型：

- 技术概念 (Concept)
- 技术栈 (Tech)
- 项目 (Project)
- 问题模式 (ProblemPattern)
- 解决方案 (Solution)
- 人员 (Person)

关系类型：

- [Concept] -依赖→ [Concept]
- [Tech] -应用于→ [Project]
- [ProblemPattern] -发生于→ [Tech]
- [Solution] -解决→ [ProblemPattern]
- [Solution] -使用→ [Tech]
- [Concept] -类似→ [Concept] (类比关系)

```
## 示例图谱
```

[分布式事务] ─依赖→ [两阶段提交]

[分布式事务] ─依赖→ [TCC]

[分布式事务] ─依赖→ [Saga]

[支付系统] ─使用了→ [分布式事务]

[分布式事务] ─曾出现→ [空回滚问题] ←── [解决方案: 防悬挂]

[空回滚问题] ─类似→ [幂等性问题]

[幂等性问题] ─解决→ [乐观锁]

```
## 核心能力
### 1. 智能联想
用户提到"分布式事务"时，自动关联：
- 相关技术：TCC、Saga、2PC
- 常见问题：空回滚、幂等
- 历史项目：支付系统

### 2. 类比推荐
识别当前问题与知识图谱中已有问题的相似度
- "这个问题你之前在处理[项目A]时遇到过类似的..."

### 3. 知识缺口识别
发现用户的提问频繁涉及某概念，但图谱中相关信息稀疏
- 主动推荐学习材料
```

---

### 完整MCP配置（智能体辅助层）

| MCP名称 | 用途 | 优先级 | 配置说明 |
|---|---|---|---|
| `filesystem` | 记忆数据持久化存储 | ⭐⭐⭐⭐⭐ | 用于存储JSON/SQLite记忆文件 |
| `sqlite` | 结构化记忆存储（用户画像/决策历史） | ⭐⭐⭐⭐⭐ | 记忆检索、查询效率高 |
| `fetch` | 信息获取渠道（Web搜索/文档/API） | ⭐⭐⭐⭐⭐ | 连接所有外部信息来源 |
| `puppeteer` | 网页抓取（动态页面/视频字幕） | ⭐⭐⭐⭐ | 获取需要JS渲染的内容 |
| `github` | GitHub信息获取（Trending/代码搜索） | ⭐⭐⭐⭐ | 获取开源生态信息 |
| `memory`（自定义） | 记忆系统的统一读写接口 | ⭐⭐⭐⭐⭐ | 封装所有记忆操作 |
| `vector-db`（如Chroma/Pinecone） | 语义向量检索 | ⭐⭐⭐⭐ | 用于knowledge-graph的语义搜索 |
| `redis` | 缓存/短期记忆 | ⭐⭐⭐ | 会话状态、高频访问数据 |
| `search-api`（自定义） | 统一搜索接口（多搜索引擎聚合） | ⭐⭐⭐⭐ | 封装web-searcher的底层 |

---

### 智能体辅助层的Skill总览

```
智能体辅助层
├── 智能增强 (Intelligence)
│   ├── chain-of-thought       - 思维链推理
│   ├── tree-of-thought        - 多路径探索
│   ├── self-reflection        - 自我反思
│   ├── self-consistency       - 一致性校验
│   ├── plan-and-solve         - 规划执行
│   ├── reasoning-verifier     - 推理验证
│   ├── abstraction-helper     - 抽象能力
│   ├── analogical-reasoning   - 类比推理
│   ├── counterfactual-thinking - 反事实推理
│   ├── constraint-solver      - 约束求解
│   ├── quality-self-evaluator - 质量自评
│   └── skill-composer         - 多Skill编排
│
├── 信息获取 (Information)
│   ├── web-searcher           - 全网搜索
│   ├── doc-fetcher            - 官方文档
│   ├── stackoverflow-query    - 技术问答
│   ├── arxiv-reader           - 学术论文
│   ├── news-reader            - 技术资讯
│   ├── github-trending        - 热门项目
│   ├── cn-community-query     - 中文社区
│   ├── internal-knowledge-query - 内部知识
│   ├── multi-source-merge     - 多源融合
│   ├── rss-reader             - RSS订阅
│   ├── pdf-extractor          - PDF提取
│   ├── youtube-transcript     - 视频内容
│   ├── wechat-public-query    - 公众号
│   └── api-doc-generator      - API文档
│
└── 记忆系统 (Memory)
    ├── user-profile-memory    - 用户画像
    ├── project-context-memory - 项目上下文
    ├── decision-memory        - 决策历史
    ├── preference-memory      - 用户偏好
    ├── conversation-memory    - 对话历史
    ├── lesson-learned-memory  - 经验教训
    ├── skill-usage-memory     - Skill使用统计
    ├── feedback-memory        - 用户反馈
    ├── task-progress-memory   - 任务进度
    ├── knowledge-graph-memory - 知识图谱
    ├── context-window-manager - 上下文管理
    └── episodic-memory        - 情节记忆
```

---

### 三层的协同工作流示例

```
场景：用户说 "我们系统最近总是出现死锁，帮我看看"

1. 【记忆层】user-profile-memory
   → 识别用户技术栈：Go + PostgreSQL
   → 识别项目：支付系统

2. 【记忆层】lesson-learned-memory
   → 检索历史死锁相关经验
   → 发现：2026-01曾记录过Go并发死锁

3. 【信息层】multi-source-merge + web-searcher
   → 搜索"Go PostgreSQL死锁 解决方案"
   → 融合官方文档 + Stack Overflow + 中文社区

4. 【智能层】chain-of-thought
   → 分步推理可能的原因：
      Step 1: 检查锁顺序
      Step 2: 检查事务隔离级别
      Step 3: 检查连接池配置
   → 结合历史经验优先验证Step 1

5. 【智能层】counterfactual-thinking
   → 分析"如果增加超时机制会怎样"
   → 给出预案方案

6. 【输出】综合方案 + 历史相关经验 + 代码示例

7. 【记忆层】更新
   → 记录本次问题与解决方案到lesson-learned-memory
   → 更新knowledge-graph中的关联关系
```

---
