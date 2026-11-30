# TS 到 Python：前端视角下的项目开发流程迁移指南

> 来源：https://blog.csdn.net/safsdfooo/article/details/167889116  
> 发布：2026-10-14 09:34:51  
> 标签：python、前端、开发语言  
> 阅读：296

作为一名全栈开发者，当我们习惯了 Vue/React 的生态后，初次接触 Python 往往会感到迷茫。它看起来语法像 TS，但工程化落地却似乎完全不同。

我经常思考：**前端开发一个项目，就是以 Vue 为例，用 npm 作为包管理，搭建 vue-cli 脚手架，利用 Vue 封装的操作 DOM 的能力，然后去进行业务开发。**

本质上，Vue-cli 没什么了不起，就是 TS 可以操作 HTML/CSS，Vue 把 DOM 操作封装了，底层还是 TS 相关的。

那么，Python 开发一个项目（以 PPT 中的“网络机器人/爬虫”为例）是怎么样的？主体流程类似吗？

如果沿用我们前端的高度抽象思维模型，我们可以这样概括 Python 项目的开发：

> **语言基础 (Python) + 包管理 (pip) + 环境隔离 (venv) + 领域工具库 (Requests/lxml) -> 业务开发**

虽然模型高度对标，但在具体落地时，Python 走的是另一条路。下面我们分步拆解。

---

#### 一、 语言基础：Python 与 TS 的分野

- TS (前端)

   ：强类型，需要编译打包成 JS 才能运行。
- Python (爬虫)

   ：动态解释型语言，无需编译，写一行跑一行。它不操作 DOM，操作的是网络流、文本字符串和文件

   。

#### 二、 包管理：npm 与 pip 的对标

- 前端

   ：npm

    管理依赖，写在 package.json

    里，存在 node_modules

    中。
- Python

   ：使用 pip

    安装依赖（如 pip install requests

   ），依赖通常记录在 requirements.txt

    中（相当于 package.json

   ），安装在全局或虚拟环境中。

#### 三、 工程化脚手架：vue-cli 与 venv/目录结构

- 前端

   ：vue-cli

    极其了不起，它帮你配好了 Webpack/Vite、路由、状态管理，你进去直接写 .vue

    文件就行。
- Python

   ：没有这么重型的脚手架

   。Python 项目的起步非常轻量：
   1. 建一个文件夹。
   2. 建一个虚拟环境

      （python -m venv venv

      ，类似前端的 node_modules

       隔离）。
   3. 直接新建 .py

       文件写代码。本质上，爬虫项目通常是一个“脚本”或“小工具集”，直接 python xxx.py

       运行即可。

#### 四、 能力封装与框架：Vue 与 Requests/lxml

这是前端视角最容易产生差异感的地方：

- 前端 Vue

   ：是一个大一统的框架

   。把 HTML、CSS、JS 全部封装在一个 .vue

    组件里，屏蔽了底层的 DOM 操作。
- Python 爬虫

   ：是乐高积木式的拼装

   。PPT 里的流程图（第 6 页）把它拆成了几个独立的过程：
   - Requests

       = 相当于前端的 axios

       或 fetch

      ，专门用来发 HTTP 请求拿数据。
   - lxml

       + Xpath

       (PPT 第 22-25 页) = 相当于前端的 DOM操作

       或 cheerio

      ，专门用来解析 HTML 字符串，提取你需要的数据。
   - re

       (正则表达式, PPT 第 35-38 页) = 相当于一个极强的字符串清洗器，用来清洗数据。
   - csv

       (PPT 第 31 页) = 相当于前端的 file-saver

      ，用来把数据存成表格。

*Python 没有 Vue 这样把 UI 和状态绑定的概念，你是在“操纵数据流”。*

---

#### 五、 Python 爬虫项目的主体流程实战（结合 PPT 案例抽象）

以前端视角来看，如果以 PPT 中爬取电影 Top100 为例，Python 的项目流程是这样的：

##### 1. 明确需求与规矩（查看 robots.txt）

就像前端开发前要确认 API 文档和跨域限制，爬虫首先要查看 `robots.txt`（PPT 第 7 页）。这是网站的“君子协议”，告诉你哪些能抓，哪些不能抓，以及爬取频率。

##### 2. 搭架子（初始化工程）

建项目文件夹 -> 建虚拟环境 -> `pip install requests lxml`。相当于在终端执行 `npm init` 和 `npm i axios cheerio`。

##### 3. 编写业务逻辑（写脚本）

与 Vue 的组件化开发不同，Python 爬虫的业务逻辑是一个典型的**线性流水线**：

- **第一步：发送 HTTP 请求（获取数据）**

   用 `Requests` 发送请求，拿到网页源码（一长串 HTML 字符串）。前端的 `axios` 处理的是 JSON，而爬虫经常要处理 HTML。

   *就像 PPT 里的：`response = requests.get(url)`*
- **第二步：解析提取数据（Xpath 的妙用）**

   用 `lxml` 的 Xpath 语法，在 HTML 源码里找节点、拿数据。

   比如 PPT 第 25 页的 Xpath 语法表：

   - //div/a/text()

       提取所有 div 下 a 标签的文字。
   - //p[@color='red']

       提取特定属性的元素。
   - 这就好比你在前端用 document.querySelectorAll

       或者使用 jQuery 选择器，只不过 Xpath 更专注且强大。
- **第三步：数据清洗（正则表达式）**

   遇到像“2h 22m”（PPT 第 35 页）这种不好直接拿的，用 `re` 正则表达式截取。

   *Python 代码*：`re.findall(r"1[3-9]\d{9}", s)`

   *前端 TS 思维*：这相当于你在前端用 `String.prototype.match()` 处理格式化数据。
- **第四步：数据落盘（CSV 存储）**

   Python 使用自带的 `csv` 模块（PPT 第 31 页），通过 `writer.writerow(...)` 一行行写入数据。

   *前端 TS 思维*：相当于前端的 `Blob` 导出 Excel。

---

#### 六、 底层思维的切换：从“UI 状态驱动”到“数据流驱动”

迁移到 Python 开发，最大的挑战不是语法（Python 语法极简，甚至比 TS 还容易上手），而是**思维模式的切换**。

- 前端 Vue 开发

    = 造精装房

   。脚手架（vue-cli）给你砌好了承重墙（工程化），Vue 给你提供了水电和家具（组件化），你负责往里摆放业务（写组件），你的核心是**“状态驱动 UI 更新”**。
- Python 爬虫开发

    = 造自动化流水线

   。没有固定的厂房（脚手架），你自己去市场上买机械臂（Requests

   ）、买传送带（lxml

   ）、买打包机（csv

   ），然后用 Python 这门语言（控制器）把它们串联起来，完成从抓取到落盘的全自动流程。你的核心是**“数据流驱动处理”**。

**总结一下：**

从 TS 迁移到 Python，你不需要重新学习编程思想（毕竟 TypeScript 已经是图灵完备的），你只需要把 `npm` 换成 `pip`，把 `axios` 换成 `Requests`，把 `DOM操作` 换成 `Xpath`，把 `组件` 换成 `脚本`。

放下对“重型脚手架”的依赖，接受 Python 轻量起步、积木拼装的哲学。只要理清这条**“请求 -> 解析 -> 清洗 -> 存储”**的数据流水线，你就能快速在这个新栈中游刃有余。
