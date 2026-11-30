---
title: CSDN 文章迁移经验沉淀
date: 2026-11-24
tags: [经验沉淀, CSDN, 工具链]
---

# CSDN 文章迁移经验沉淀

> 场景：把 CSDN（safsdfooo，419 篇）的存量文章一次性搬进 Obsidian 库，按主题归档、按标题去重。
> 结论先写：**要拿自己的存量文章 → 只要一条路，登录 Cookie + 抓文章页 HTML → 转 Markdown；单流跑，别并发。**

## 一、该走的路线（已验证可行）

```
① 取 419 篇清单   → 公开列表接口（无需登录）
② 生成待拉清单     → 与本地库按标题归一化比对，已有的跳过
③ 带登录 Cookie 抓正文 → 200 稳定、0.85s/篇、零 521
④ HTML → Markdown  → 标准库转换，代码块/表格/公式都保住
⑤ 按标题归目录     → 强关键词命中既有目录，命中不了才进「CSDN拉取」兜底
⑥ 交付报告         → 数量、分布、同名冲突、空壳清单
```

关键参数（可直接复用）：

- 清单接口：`https://blog.csdn.net/community/home-api/v1/get-business-list?page=1&size=100&businessType=blog&orderby=&noMore=false&year=&month=&username=<用户名>`
  - 返回 `data.total` 与 `list[]`（`articleId/title/url/postTime/tags/viewCount/editUrl`），**不需要登录**。
- 正文页：`https://blog.csdn.net/<用户名>/article/details/<articleId>`，正文在 `<div id="content_views">`，**服务端渲染**，登录后 200/290KB。
- 请求头必备：`Cookie`（登录态）、`User-Agent` 用主流 Chrome、`Accept-Encoding: gzip`、`Referer: https://blog.csdn.net/`。
- Cookie 来源：`editor.csdn.net/md/` → F12 → Network → 任一 `bizapi` 请求 → 复制整条 Cookie。关键字段 `UserName / UserInfo / UserToken / SESSION`。

## 二、失败过程与原因（按踩坑顺序）

| # | 我试的路子 | 结果 | 真正原因 |
|---|---|---|---|
| 1 | 未登录直接抓文章页 | 间歇 `HTTP Error 521`，实测只有 5 篇/分钟 | CSDN WAF 对匿名高频访问限流，退避 4/8/12/16 秒把时间全吃掉 |
| 2 | 开 5 线程抢速度 | **全站 521**，连单线程也抓不动 | 并发是硬红线，这个出口 IP 上并发 >1 就会触发全站封禁，只能单流 |
| 3 | 走 RSS `/<用户名>/rss/list` | 只有 20 条摘要（10KB） | RSS 只给摘要，不给全文 |
| 4 | 走 `article/list/1` 列表页 | 只给链接 | 列表页只有元数据 |
| 5 | 查有没有官方导出 / 插件 | 没有 | CSDN 只公开「发布」接口，没有「导出全部文章」接口；社区工具（csdn2md 等）本质也是逐篇抓页面 |
| 6 | 调内部接口 `bizapi.csdn.net/blog-console-api/v3/editor/getArticle`（能直接拿 Markdown 原文） | `401` + `{"message":"HMAC signature does not match"}` | 需要 `x-ca-key/x-ca-*` HMAC-SHA256 签名，而公开的 `appKey=203803574` 已被作废；试了「路径带不带 query」「换 referer」三种变体全部 401 |
| 7 | 带着 Cookie 抓普通文章页 | **一次成功：200、290KB、0.85 秒** | 登录态直接绕开 WAF，这条路才是对的 |

一句话教训：**不要在没有登录态的情况下和 CSDN 的 WAF 硬碰**——没有 Cookie 时无论怎么调并发/退避都是 5 篇/分钟；有了 Cookie，同样的代码 4 分钟跑完 298 篇。

## 三、归目录规则（可复用）

- 原则：**能强命中既有目录才移动，命中不了就留在「CSDN拉取」兜底**。宁可堆在一起待整理，也不瞎猜污染已分好类的目录。
- 判断依据只用标题里的强关键词（正文关键词噪声太大），并按「先具体、后泛化」排序匹配：
  `agent/智能体/MCP/skill/qoder/codex → 产品/原型/竞品/界面 → 金融/黑马/报表/业务 → java 系列 → spring/bean/AOP → 微服务 → 中间件 → 服务器/tomcat/http → 工具链(maven/git/idea/apifox) → 学习/思维/源码 → 习惯/职业观 → 全栈/落地 → 系统/平台`。
- 命中不了的极少数（如 `【无标题】`）保持不动，交给人判断。
- 本次结果：`CSDN拉取` 194 篇 → 193 篇归入既有目录，新建 2 个目录：
  - `产品与设计层面`（22 篇）：产品思考、原型、竞品、B/C 端设计、数据展示
  - `业务与领域层面`（7 篇）：金融 IT、黑马点评/头条、报表、全链路交易
- 其余分布：学习领域优化 67、agent软件层面 47、开发节奏和习惯层面 47、系统级设计 48（含原有）、后端层面 458（含原有）、前端层面 69、服务器层面 43。

## 四、下次同类任务的最小脚本集

工作区 `csdn\tools\` 下六个脚本，按序执行即可：

1. `csdn_md.py` —— 抓取 + HTML→Markdown 转换（自动读 `csdn\cookie.txt`）
2. `pull_missing.py` —— 按 `missing.json` 增量拉取，已存在就跳过（断点续传）
3. `copy_to_vault.py` —— 搬进目标库，同名加后缀、空文件回填（默认 DRY-RUN，加 `--write` 才写）
4. `fill_empty.py` —— 用已有文章按标题回填 0 字节空文件
5. `classify.py` —— 按标题关键词归目录（先 DRY 预演，再 `--write`）
6. `report.py` —— 生成交付报告

## 五、遗留

- 389 个 0 字节空文件是「有题目没内容」的空壳（CSDN 上没有同标题文章），没有自动填充，清单在 `csdn\空文件-未匹配.json`。
- 2 组标题重名（vue-cli「第二层」系列）实际只保留一篇。
- 发布方向（往 CSDN 发新文章）尚未做：插件 `dsh-article-publish` 把 `status:0`（直接公开）和 `tags:'后端'` 写死了，要改成本地版支持「存草稿 + 自定义标签」才能放心用。
