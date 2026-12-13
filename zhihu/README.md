# 知乎笔记库

把我在**知乎**上发布和收藏的内容，搬成可以离线阅读、可以全文搜索的单页站点。

不是按发布时间排，而是按「这篇东西在讲什么领域」归档：心理与自我、人际博弈、商业战略、学习认知、工具与 AI、生活记录……分三个来源层：

- **我的文章**：我自己发布的长文（专栏 + 回答改写的长文本）
- **点赞的文章**：我赞过的他人专栏文章，偏工具、编程、AI 与实用方法论
- **点赞的回答**：我赞过的回答，实战经验与行业观察

## 在线站点

GitHub Pages 托管仓库根目录：<https://heiguan12138.github.io/zhihu-blog-site/>

## 目录结构

## 怎么来的

1. 用 `pyzhihu-cli`（`zhihu` 命令）+ 一个 Node 登录脚本拿到 Cookie，落在 `~/.zhihu-cli/cookies.json`
2. `pull.py` 走知乎 web API 拉全量：`/api/v4/members/{token}/articles`（我的文章）、
   `/api/v3/moments/{token}/activities`（点赞流，文章与回答混在一起）、`/api/v4/members/{token}/followees`
3. 每篇存成一个 Markdown：H1 标题 + 元信息（链接 / 发布 / 赞同）+ 正文
4. `classify.py` 按 14 个领域关键词打分归类（jieba 分词 + 少量人工校正）
5. `build.py` 把 Markdown 按「来源 / 领域」放进目录，`tools/build-manifest.js` 生成 `site-manifest.json`

正文缺失率 0，正文按需 `fetch` 原 `.md` 渲染，站点本身只是一个 `index.html` + 一份清单。

## 本地预览

需要一个静态服务器（`fetch` 读本地 `.md` 受 file:// 限制）：

```bash
make serve        # node tools/serve.js，默认 http://localhost:8000
```

## 更新内容

新增文章后重新生成清单：

```bash
make build        # node tools/build-manifest.js -> site-manifest.json
```

## 技术说明

- 渲染：`marked` + `highlight.js`（jsDelivr CDN），无打包步骤
- 深色/浅色、搜索（标题 + 摘要 + 全文）、分类折叠、文章内目录全部由原生 JS 完成
- `.nojekyll` 让 GitHub Pages 跳过 Jekyll

## 许可

我自己发布的文章采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)；
点赞收录的文章与回答，版权归原作者所有，这里仅作个人阅读快照，不再分发。
页面代码（`index.html`、`tools/`）采用 MIT。
